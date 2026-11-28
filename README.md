# BreatheWise AI 🌿

**Breathe Better. Live Smarter. Build a Cleaner Future.**

An AI-powered web application that helps families and communities navigate severe winter smog and urban air pollution. Built for the **Urban Air Quality Challenge** hackathon.

## 🌟 Features

| Module | Description |
|--------|------------|
| **AQI Dashboard** | Real-time air quality monitoring with PM2.5, PM10, NO₂, SO₂, CO, O₃ display |
| **AI Assistant** | Conversational assistant powered by Google Gemini for personalized air quality advice |
| **Routine Planner** | AI-generated daily routines adapted to current pollution conditions |
| **Indoor Air Advisor** | Room-by-room indoor air quality checklist and AI recommendations |
| **Green Lifestyle Coach** | Sustainable alternatives, weekly challenges, and emissions tracking |
| **Impact Simulator** | What-if emissions comparison tool with transparent methodology |
| **Family Protection** | Age-appropriate protection guidance with emergency protocols |
| **Community Dashboard** | Collective environmental impact tracking and resources |

## 🏗️ Architecture

```
project_Urban Air/
├── client/                    # React frontend (Vite + TypeScript)
│   ├── src/
│   │   ├── components/        # Reusable UI and layout components
│   │   ├── pages/             # 10 lazy-loaded page components
│   │   ├── context/           # React context for AQI state
│   │   ├── services/          # API client (axios)
│   │   ├── types/             # TypeScript interfaces
│   │   └── utils/             # AQI classification, helpers
│   └── dist/                  # Production build output
├── server/                    # Express.js backend (TypeScript)
│   ├── src/
│   │   ├── routes/            # API route handlers
│   │   ├── services/          # AQI, Gemini AI, demo data
│   │   ├── middleware/        # Security, validation, error handling
│   │   ├── types/             # AQI types and categories
│   │   └── utils/             # Emissions calculator
│   └── tests/                 # Server test suite
└── .env.example               # Environment variable template
```

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ (tested with v24.15.0)
- npm 9+

### 1. Clone and Install

```bash
# Install server dependencies
cd server
cp .env.example .env
npm install

# Install client dependencies
cd ../client
npm install
```

### 2. Configure Environment

Edit `server/.env`:
```env
# Required for AI features (optional — demo mode works without it)
GEMINI_API_KEY=your_gemini_api_key_here

# Optional for weather data
OPENWEATHER_API_KEY=your_openweather_api_key_here

# Set to true for hackathon demo without API keys
DEMO_MODE=true
```

### 3. Run Development Servers

```bash
# Terminal 1: Start backend
cd server
npm run dev

# Terminal 2: Start frontend
cd client
npm run dev
```

The app will be available at **http://localhost:5173**

### 4. Demo Mode

Set `DEMO_MODE=true` in `server/.env` to explore all features without external API keys. Demo data includes four scenarios:
- ✅ **Good** air quality (Shimla)
- ⚠️ **Moderate** pollution (Bangalore)
- 🔴 **Severe** winter smog (Delhi)
- 🟠 **Indoor** pollution concern (Lucknow)

All demo data is clearly marked and never presented as live data.

## 🧪 Testing

```bash
# Server tests (26 tests)
cd server
npm test

# Client tests
cd client
npx vitest run --config vitest.config.ts
```

### Test Coverage
- **AQI classification** — boundary values, all 6 categories
- **Emissions calculator** — vehicle types, comparisons, edge cases
- **Demo data integrity** — scenario availability, isDemo flags
- **Input validation** — coordinate ranges, AQI category continuity
- **Utility functions** — formatting, ID generation, debounce

## 🔒 Security

| Measure | Implementation |
|---------|---------------|
| API key protection | Server-side only, never exposed to frontend |
| Rate limiting | 100 req/15min general, 20 req/min for AI endpoints |
| Input validation | Zod schemas, validator.js sanitization |
| Security headers | Helmet.js (CSP, HSTS, XSS protection) |
| CORS | Configured origin whitelist |
| Error handling | Safe error messages, no stack traces in production |
| Body limits | 10KB JSON body limit |

## ♿ Accessibility

- Semantic HTML with proper heading hierarchy
- Keyboard navigation with visible focus indicators
- ARIA labels, roles, and live regions
- Skip-to-content link
- Color + text + icon for AQI severity (never color alone)
- Screen reader descriptions for charts
- Reduced motion support via `prefers-reduced-motion`
- Responsive design for mobile accessibility

## 🛠️ Technology Stack

| Layer | Technologies |
|-------|-------------|
| Frontend | React 19, TypeScript 7, Vite 8, Tailwind CSS 4 |
| UI | Framer Motion, Lucide React, Recharts |
| Backend | Node.js, Express.js, TypeScript |
| AI | Google Gemini API (gemini-3.1-flash-lite with multi-model fallback) |
| Data | Open-Meteo Air Quality & Geocoding API, OpenAQ v3, OpenWeatherMap |
| Testing | Vitest, React Testing Library, Supertest |
| Security | Helmet, express-rate-limit, validator.js, Zod |

## 📡 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/health` | Server health check |
| GET | `/api/aqi?lat=&lon=&city=` | Fetch AQI data |
| GET | `/api/aqi/demo-scenarios` | List demo scenarios |
| GET | `/api/aqi/demo/:id` | Get specific demo scenario |
| POST | `/api/ai/chat` | Chat with AI assistant |
| POST | `/api/ai/indoor-advice` | Get indoor air advice |
| POST | `/api/ai/family-protection` | Get family protection guidance |
| POST | `/api/ai/green-lifestyle` | Get sustainability tips |
| POST | `/api/routine/generate` | Generate daily routine |
| POST | `/api/simulator/calculate` | Calculate emissions |
| POST | `/api/simulator/compare` | Compare transport emissions |

## 📋 Known Limitations

1. **OpenAQ API** — Free tier has rate limits; demo mode provides fallback data
2. **Gemini API** — Requires API key for personalized responses; demo mode provides pre-built recommendations
3. **Historical data** — AQI trend charts use sample data in demo mode
4. **Community stats** — Placeholder values (requires database for real tracking)
5. **Offline mode** — Requires server connection; graceful error states shown when unavailable

## 🏆 Hackathon Judging Criteria

| Criterion | How Addressed |
|-----------|--------------|
| **Code Quality** | Modular components, TypeScript types, clean separation of concerns |
| **Security** | Server-side API keys, rate limiting, input validation, Helmet headers |
| **Efficiency** | Lazy loading, code splitting, debounced search, API caching |
| **Testing** | 40+ unit tests covering AQI, emissions, demo data, utilities |
| **Accessibility** | WCAG 2.2 AA target, semantic HTML, keyboard navigation, screen readers |
| **Problem Alignment** | All 8 modules directly address air pollution navigation |

## 📄 License

Built for the Urban Air Quality Challenge hackathon. All rights reserved.

---

*BreatheWise AI — Making air pollution information understandable and actionable.*
