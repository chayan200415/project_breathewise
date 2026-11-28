import React from 'react';
import { describe, it, expect } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import App from '../App';

describe('App full render', () => {
  it('renders without throwing error and shows header', async () => {
    const { container } = render(<App />);
    expect(container).toBeDefined();
    await waitFor(() => {
      const brandElements = screen.getAllByText(/BreatheWise/i);
      expect(brandElements.length).toBeGreaterThan(0);
    });
  });
});
