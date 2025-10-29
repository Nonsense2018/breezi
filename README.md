# Breezi - Air Quality & Asthma Tracker

A Progressive Web App (PWA) for students to manage asthma using real-time air quality monitoring, symptom logging, and personalized alerts.

## Features

- 🌬️ **Real-time AQI Monitoring** - Get current air quality data from AirNow API with EPA color standards
- 📝 **Symptom Logging** - Track asthma symptoms, inhaler usage, and triggers
- 📊 **Insights & Analytics** - Visualize symptom patterns with interactive charts
- 🔔 **Smart Alerts** - Set custom AQI thresholds and receive notifications
- 🗺️ **Interactive Map** - View AQI stations and search locations
- ⚙️ **Accessibility** - Dark mode, adjustable text size, and screen reader support
- 📱 **PWA Support** - Install on mobile devices for native-like experience
- 🔒 **Privacy-First** - Your health data is secure with Firebase authentication

## Tech Stack

- **Frontend**: React, TypeScript, Tailwind CSS, Shadcn UI
- **Backend**: Express.js, Node.js
- **Database**: Firebase Firestore
- **Authentication**: Firebase Auth (Email/Password)
- **APIs**: AirNow API, OpenStreetMap Nominatim
- **Charts**: Recharts
- **PWA**: Service Worker, Web App Manifest

## Setup Instructions

### Prerequisites

- Node.js 20+
- Firebase project with Firestore and Authentication enabled
- AirNow API key (free from https://docs.airnowapi.org/account/request/)

### Environment Variables

Create the following secrets in your Replit project:

```
VITE_FIREBASE_PROJECT_ID=your-firebase-project-id
VITE_FIREBASE_APP_ID=your-firebase-app-id
VITE_FIREBASE_API_KEY=your-firebase-api-key
VITE_AIRNOW_API_KEY=your-airnow-api-key
```

### Firebase Configuration

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Create a new project
3. Enable Email/Password authentication
4. Create a Firestore database
5. Deploy Firestore security rules:
   ```bash
   firebase deploy --only firestore:rules
   ```

### Install Dependencies

```bash
npm install
```

### Run Development Server

```bash
npm run dev
```

The app will be available at http://localhost:5000

## Firestore Data Structure

### Collections

```
users/{uid}
  - displayName: string
  - email: string
  - defaultLocation: { city, zip, lat, lng }
  - thresholdAqi: number (default: 100)
  - units: "F" | "C"
  - darkMode: boolean
  - a11yTextScale: number

logs/{uid}/entries/{entryId}
  - timestamp: Timestamp
  - severity: "none" | "mild" | "moderate" | "severe"
  - symptoms: string[]
  - inhalerUsed: boolean
  - puffs: number
  - triggers: string[]
  - note: string
  - aqi: number
  - pollutant: string
  - city: string

alerts/{uid}/rules/{ruleId}
  - threshold: number
  - categories: string[]
  - locations: { city, zip }[]
  - schedule: "morning" | "evening" | "both"
  - enabled: boolean
  - forecastLeadDays: number
```

## API Endpoints

### AQI Data

- `GET /api/aqi/current?lat={lat}&lng={lng}` - Get current AQI
- `GET /api/aqi/forecast?lat={lat}&lng={lng}` - Get AQI forecast

### Location

- `GET /api/location/geocode?query={city}` - Geocode city/ZIP to coordinates

### Alerts

- `GET /api/alerts` - Get user alert rules
- `POST /api/alerts` - Create alert rule
- `PATCH /api/alerts/:id` - Update alert rule
- `POST /api/alerts/test` - Send test notification

## PWA Installation

### iOS (Safari)

1. Open the app in Safari
2. Tap the Share button
3. Select "Add to Home Screen"

### Android (Chrome)

1. Open the app in Chrome
2. Tap the menu (three dots)
3. Select "Add to Home screen"

## Firebase Cloud Functions (Optional)

For automated AQI monitoring and push notifications, deploy Cloud Functions:

```bash
cd functions
npm install
firebase deploy --only functions
```

Set API keys:
```bash
firebase functions:config:set airnow.key="YOUR_API_KEY"
```

## Security Rules

The Firestore security rules ensure:
- Users can only access their own data
- All operations require authentication
- Cross-user access is blocked

## Accessibility Features

- High contrast EPA AQI colors (WCAG AA compliant)
- Adjustable text size (80%-150%)
- Dark mode support
- Screen reader labels on all interactive elements
- Keyboard navigation support
- Touch targets minimum 48x48px

## Browser Support

- Chrome 90+
- Safari 14+
- Firefox 88+
- Edge 90+

## License

MIT License - See LICENSE file for details

## Contributing

Contributions are welcome! Please open an issue or submit a pull request.

## Support

For questions or issues, please contact support or open an issue on GitHub.
