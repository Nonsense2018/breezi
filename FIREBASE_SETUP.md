# Firebase Setup Instructions

The Breezi app uses Firebase for authentication and data storage. Follow these steps to configure Firebase:

## 1. Create Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click "Add project" or select existing project
3. Name your project (e.g., "Breezi PWA")

## 2. Enable Email/Password Authentication

**IMPORTANT:** The app uses email/password authentication (not Google sign-in).

1. In Firebase Console, go to **Authentication** → **Sign-in method**
2. Click on **Email/Password**
3. **Enable** the Email/Password provider
4. Click **Save**

## 3. Create Web App

1. In Project Overview, click **Add app** and select **Web** (</>)
2. Register app with nickname (e.g., "Breezi Web")
3. Firebase will show your app configuration

## 4. Get Configuration Values

From the Firebase config object, copy these three values:

```javascript
const firebaseConfig = {
  apiKey: "...",           // → VITE_FIREBASE_API_KEY
  projectId: "...",        // → VITE_FIREBASE_PROJECT_ID
  appId: "..."             // → VITE_FIREBASE_APP_ID
};
```

## 5. Set Secrets in Replit

Add these three secrets to your Repl with the values from step 4:
- `VITE_FIREBASE_API_KEY`
- `VITE_FIREBASE_PROJECT_ID`
- `VITE_FIREBASE_APP_ID`

## 6. Configure Firestore Database

1. Go to **Firestore Database** in Firebase Console
2. Click **Create database**
3. Start in **Production mode** (we'll add security rules)
4. Choose your preferred location

## 7. Deploy Security Rules

Copy the firestore.rules file to Firebase:

1. In Firebase Console, go to **Firestore Database** → **Rules**
2. Paste the contents of `firestore.rules` from this project
3. Click **Publish**

## 8. Add Authorized Domain

1. Go to **Authentication** → **Settings** → **Authorized domains**
2. Add your Repl's URL (e.g., `your-repl-name.replit.app`)
3. After deployment, add your production domain

## Troubleshooting

**Error: "auth/configuration-not-found"**
- Make sure Email/Password authentication is enabled (Step 2)
- Verify all three secrets are set correctly
- Check that the Firebase project ID matches

**Error: "Missing or insufficient permissions"**
- Deploy the Firestore security rules (Step 7)
- Make sure the user is authenticated

**Authentication not working**
- Clear browser cache and cookies
- Check browser console for detailed error messages
- Verify the secrets don't have extra spaces or quotes
