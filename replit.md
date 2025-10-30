# Breezi - Air Quality & Asthma Tracker

## Overview

Breezi is a Progressive Web App (PWA) designed to help students manage asthma through real-time air quality monitoring, symptom tracking, and personalized alerts. The application provides EPA-standard AQI data, interactive visualizations, pollen tracking, educational content, achievement badges, AI-powered risk analysis, and a privacy-first approach to health data management.

**Core Purpose:** Enable users to proactively manage asthma by correlating air quality data with symptom patterns, receiving timely alerts when conditions are unfavorable, and gaining personalized insights through advanced analytics.

## Recent Updates (October 2025)

**Latest Changes (Location Permission System - October 30, 2025):**
1. **GPS Permission Flow with Fallback** - Complete location handling:
   - **Primary**: Request GPS permission → Reverse geocode to city/ZIP
   - **Fallback**: On any GPS error (denied/timeout/unavailable) → Show ZIP prompt dialog
   - **Privacy-First**: No PII stored (only city, lat/lng, optional ZIP to Firestore)
2. **LocationService Implementation** (`client/src/lib/locationService.ts`):
   - Native fetch API (no axios dependency) for browser compatibility
   - No forbidden headers (removed User-Agent/referer for browser compliance)
   - OpenStreetMap Nominatim for reverse geocoding and ZIP geocoding
   - Proper error handling with user-friendly messages
   - 10 passing unit tests covering validation and error scenarios
3. **LocationPrompt Dialog Component** (`client/src/components/home/LocationPrompt.tsx`):
   - Material Design dialog for ZIP code entry
   - 5-digit US ZIP validation with real-time error feedback
   - Loading states during geocoding
   - Cancellable with full state reset
4. **Home.tsx Integration**:
   - Automatic GPS request on mount (if no default location)
   - ZIP prompt shown for all geolocation failures
   - Firestore save errors handled gracefully (local fallback)
   - Toast notifications for all states (success/error/fallback)
   - Dialog state properly reset on cancel/success
5. **Error Handling Strategy**:
   - GPS_DENIED → "Location permission denied" toast + ZIP prompt
   - POSITION_UNAVAILABLE/TIMEOUT → "Unable to get location" toast + ZIP prompt
   - Geolocation not supported → "Location not available" toast + ZIP prompt
   - Firestore save failure → "Location saved locally" (app continues working)

**Previous Changes (AQI Service Enhancement - October 30, 2025):**
1. AQI Service with IndexedDB/localStorage caching (30-min TTL)
2. Exponential backoff retry logic (1s/2s/4s delays)
3. EPA-standard category mapping (6 levels: Good to Hazardous)
4. Offline detection with stale cache serving
5. 14 passing unit tests for category mapping

**Previous Changes (Debug Session):**
1. **Configuration Validation System** - Added comprehensive config validation:
   - Client-side: `client/src/lib/config.ts` validates all environment variables
   - Server-side: `server/config.ts` validates server configuration
   - Redacted config logging on startup (shows first/last 4 chars of secrets)
   - Non-blocking banner (`ConfigBanner.tsx`) warns about missing config (dismissable)
   - Runtime guards prevent crashes when config is missing
2. **Firebase Double-Init Prevention** - Uses `getApps()` to prevent re-initialization
3. **Error Handling Improvements** - Added try-catch blocks to all Firestore operations
4. **UI Fixes** - Fixed nested anchor tag warning in `BottomNav.tsx`

## Recent Updates (October 2025)

**New Features Implemented:**
1. **AQI Forecast Visualization** - Multi-day air quality forecasts from AirNow API displayed on home dashboard
2. **Pollen Data Integration** - Seasonal pollen index tracking (0-12 scale) with top allergen identification
3. **Educational Content Hub** - Comprehensive learning page (/learn) with:
   - EPA AQI color guide (all 6 severity levels)
   - Asthma management tips (triggers, medications, action plans, environment control)
   - Breathing exercises (pursed-lip, diaphragmatic, box breathing)
   - Emergency care guidelines and external resources
4. **Achievement System** - Gamification with 6 achievement badges and streak tracking:
   - Getting Started, Week Warrior, Monthly Champion
   - Dedicated Tracker, Health Champion, Consistency Pro
   - Visual progress indicators and current streak display
5. **AI-Powered Risk Analysis** - Intelligent risk scoring (0-100) based on:
   - Symptom severity trends and patterns
   - AQI correlation analysis
   - Trigger frequency identification
   - Inhaler usage patterns
   - Personalized insights and actionable recommendations

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework & Language:**
- React 18+ with TypeScript for type safety
- Vite as the build tool and development server
- Client-side rendering with React Router (wouter)

**UI System:**
- Material Design 3 principles (as specified in design_guidelines.md)
- Shadcn UI component library built on Radix UI primitives
- Tailwind CSS for styling with custom design tokens
- Roboto font family (Regular, Medium, Bold) and Roboto Mono for data display
- Custom color system with EPA-standard AQI colors
- Dark mode support via ThemeContext

**State Management:**
- React Context API for global state (Auth, Theme)
- TanStack Query (React Query) for server state and data fetching
  - Custom hooks: useAqi, useLogs, useAlerts, usePollen, useAqiForecast
  - Automatic cache management and background refetching
  - Loading/error state handling
- Local component state with React hooks
- Firebase real-time listeners for live data updates

**Key Pages:**
- `/` - Home dashboard with current AQI, forecasts, pollen data, quick actions
- `/log` - Symptom logging form with severity, symptoms, triggers, inhaler tracking
- `/history` - Analytics hub with 5 tabs: Risk Analysis, Severity Trends, AQI Distribution, Inhaler Usage, Achievement Badges
- `/alerts` - Custom alert rule management with threshold configuration
- `/map` - Nearby AQI monitoring stations map view
- `/learn` - Educational content with AQI guides, asthma tips, breathing exercises
- `/settings` - User profile, preferences, location management

**Key Design Decisions:**
- **Mobile-first PWA:** Optimized for mobile devices with native-like experience through service workers and web app manifest
- **Accessibility:** Adjustable text sizing (0.8x-1.5x), dark mode, screen reader support
- **Information hierarchy:** Data readability prioritized over visual flourish, using Material Design patterns for health monitoring clarity
- **Gamification:** Achievement badges and streak tracking to encourage consistent symptom logging
- **Data-driven insights:** AI-powered risk analysis correlates symptoms with environmental conditions

### Backend Architecture

**Server Framework:**
- Express.js with TypeScript
- RESTful API design pattern
- Middleware for JSON parsing and request logging

**API Structure:**
- `/api/aqi/current` - Fetch current AQI data for coordinates from AirNow API
- `/api/aqi/forecast` - Get multi-day AQI forecasts from AirNow API
- `/api/pollen/current` - Get seasonal pollen estimates (0-12 index with top allergens)
- `/api/location/geocode` - Convert location queries to coordinates via OpenStreetMap
- `/api/alerts/test` - Send test push notifications

**Authentication & Authorization:**
- Firebase Authentication (Email/Password)
- Session-based auth using Firebase Auth tokens
- User profile management in Firestore

**Data Layer:**
- Firebase Firestore for real-time NoSQL data storage
- Collections structure:
  - `users/{uid}` - User profiles and preferences
  - `logs/{uid}/entries/{entryId}` - Symptom log entries
  - `alerts/{uid}/rules/{ruleId}` - Custom alert rules
- No traditional SQL database; Drizzle configuration exists but is intended for future PostgreSQL integration if needed

**Rationale for Firebase:**
- Real-time data synchronization for live AQI updates
- Built-in authentication with minimal backend code
- Offline support through Firestore caching
- Scalable serverless architecture
- No server-side session management needed

### Data Models

**User Profile:**
- Display name, email, UID
- Default location (city, zip, lat/lng)
- AQI threshold for alerts (default: 100)
- Preferences: units (F/C), dark mode, accessibility text scale

**Log Entry:**
- Timestamp, severity level (none/mild/moderate/severe)
- Symptoms array (cough, wheeze, tightness, shortness)
- Inhaler usage (boolean) and puff count
- Triggers (exercise, smoke, pollen, cold, dust, pet)
- Associated AQI, pollutant, pollen index (0-12)
- Location (city, zip)
- Optional notes (500 char limit)

**Risk Analysis (computed client-side):**
- Overall risk level (low/moderate/high/very_high)
- Risk score (0-100) based on multiple factors:
  - Average symptom severity and recent trends
  - Inhaler usage frequency
  - Current AQI conditions
  - Recent severe episodes
- Key insights (symptom trends, AQI correlations, trigger patterns)
- Personalized recommendations
- Top trigger identification with frequency tracking
- AQI threshold correlation analysis

**Alert Rule:**
- AQI threshold trigger
- Enabled/disabled status
- Location (city, lat/lng)
- Alert type and notification preferences

### Progressive Web App (PWA)

**Service Worker (`public/sw.js`):**
- Cache-first strategy for static assets
- Network-first for API calls and external resources
- Selective caching to avoid stale AQI data
- Offline fallback support

**Web App Manifest:**
- Installable on iOS and Android
- Standalone display mode
- Custom theme color (#1da1f2)
- App icons for various sizes

## External Dependencies

### Third-Party APIs

**AirNow API:**
- **Purpose:** Real-time air quality data from EPA monitoring stations
- **Endpoints:** Current observations by lat/lng
- **Data:** AQI values, pollutant types (PM2.5, O3), reporting areas, categories
- **Authentication:** API key required (VITE_AIRNOW_API_KEY)
- **Limitations:** 25-mile search radius, US-only coverage

**OpenStreetMap Nominatim:**
- **Purpose:** Geocoding and reverse geocoding for location search
- **Use case:** Convert city names/addresses to coordinates
- **No authentication required**

### Firebase Services

**Firebase Authentication:**
- Email/password authentication
- User session management
- UID-based user identification

**Firebase Firestore:**
- NoSQL real-time database
- Hierarchical document structure
- Client SDK with real-time listeners
- Offline persistence enabled

**Firebase Cloud Messaging (Optional):**
- Push notifications for AQI alerts
- Only initialized if browser supports it
- Service worker integration for background notifications

### UI Component Libraries

**Radix UI:**
- Unstyled, accessible component primitives
- Used for: dialogs, dropdowns, switches, sliders, tabs, tooltips, etc.
- Provides keyboard navigation and ARIA attributes

**Recharts:**
- Charting library for data visualization
- Used for: line charts (severity trends), bar charts (AQI distribution), pie charts (trigger analysis)
- Responsive container support

### Development Tools

**TypeScript:**
- Type safety across client and server
- Shared schema types via `shared/schema.ts`
- Zod for runtime validation and type inference

**Drizzle ORM:**
- Currently configured but not actively used
- PostgreSQL support available for future migration
- Schema defined in `shared/schema.ts` using Zod

**Build Tools:**
- Vite for fast development and optimized production builds
- esbuild for server-side bundling
- PostCSS with Tailwind and Autoprefixer

### Environment Configuration

**Required Secrets:**
- `VITE_FIREBASE_PROJECT_ID` - Firebase project identifier
- `VITE_FIREBASE_APP_ID` - Firebase app identifier  
- `VITE_FIREBASE_API_KEY` - Firebase web API key
- `VITE_AIRNOW_API_KEY` - AirNow API access key
- `DATABASE_URL` - PostgreSQL connection string (optional, for future use)

**Considerations:**
- All Firebase config uses environment variables for security
- VITE_ prefix exposes variables to client-side code
- AirNow API key has usage limits (check quota)