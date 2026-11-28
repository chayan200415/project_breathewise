/**
 * Request validation middleware
 * Sanitizes inputs and validates request structure
 */
import type { Request, Response, NextFunction } from 'express';
import validator from 'validator';

export function requestValidator(req: Request, _res: Response, next: NextFunction): void {
  // Sanitize query parameters
  if (req.query) {
    for (const key of Object.keys(req.query)) {
      const val = req.query[key];
      if (typeof val === 'string') {
        req.query[key] = validator.escape(validator.trim(val));
      }
    }
  }

  // Sanitize string fields in body (shallow)
  if (req.body && typeof req.body === 'object') {
    for (const key of Object.keys(req.body)) {
      if (typeof req.body[key] === 'string') {
        req.body[key] = validator.trim(req.body[key]);
      }
    }
  }

  next();
}

/** Validate city/location input */
export function validateLocation(location: unknown): string | null {
  if (typeof location !== 'string') return null;
  const trimmed = validator.trim(location);
  if (trimmed.length < 2 || trimmed.length > 100) return null;
  if (!validator.matches(trimmed, /^[a-zA-Z\s\-,.']+$/)) return null;
  return trimmed;
}

/** Validate latitude/longitude */
export function validateCoordinates(lat: unknown, lon: unknown): { lat: number; lon: number } | null {
  const latNum = Number(lat);
  const lonNum = Number(lon);
  if (isNaN(latNum) || isNaN(lonNum)) return null;
  if (latNum < -90 || latNum > 90 || lonNum < -180 || lonNum > 180) return null;
  return { lat: latNum, lon: lonNum };
}

