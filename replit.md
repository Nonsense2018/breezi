# Breezi - Air Quality & Asthma Tracker

## Overview

Breezi is a Progressive Web App (PWA) designed to help students manage asthma through real-time air quality monitoring, symptom tracking, and personalized alerts. The application provides EPA-standard AQI data, interactive visualizations, and a privacy-first approach to health data management.

**Core Purpose:** Enable users to proactively manage asthma by correlating air quality data with symptom patterns and receiving timely alerts when conditions are unfavorable.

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
- Local component state with React hooks
- Firebase real-time listeners for live data updates

**Key Design Decisions:**
- **Mobile-first PWA:** Optimized for mobile devices with native-like experience through service workers and web app manifest
- **Accessibility:** Adjustable text sizing (0.8x-1.5x), dark mode, screen reader support
- **Information hierarchy:** Data readability prioritized over visual flourish, using Material Design patterns for health monitoring clarity

### Backend Architecture

**Server Framework:**
- Express.js with TypeScript
- RESTful API design pattern
- Middleware for JSON parsing and request logging

**API Structure:**
- `/api/aqi/current` - Fetch current AQI data for coordinates
- `/api/aqi/forecast` - Get AQI forecasts (planned)
- `/api/location/geocode` - Convert location queries to coordinates
- `/api/alerts/test` - Send test notifications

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
- Associated AQI, pollutant, pollen index
- Optional notes (500 char limit)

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