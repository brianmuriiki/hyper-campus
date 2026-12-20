# Hyper Campus mobile

React Native app built with Expo and Expo Router. It uses the same Express API and PostgreSQL data as the web app.

## Start developing

1. Install Node.js LTS and Expo Go on your Android or iOS device.
2. Copy `.env.example` to `.env` and set `EXPO_PUBLIC_API_URL` to the API base URL ending in `/api/v1`.
3. Run `npm ci`, then `npx expo start` and scan the QR code with Expo Go.

For a physical device talking to a local API, replace the public URL with the computer's LAN IP, for example `http://192.168.1.20:8010/api/v1`. `localhost` on a phone points to the phone itself. Android emulator and iOS simulator networking can use their respective host-machine addresses.

The current app includes email/password sign in and registration, secure session restoration, profile editing and photo upload, a repository with unit and study file upload, AI chat with file attachments, cohort discussion rooms with read receipts and Google Meet links, study time analysis, campus notifications, and basic admin account and announcement tools. All signed-in screens use the shared Express API.

For native Google sign-in, set `MOBILE_OAUTH_REDIRECT_URI=hypercampus://auth` on the API service and redeploy it. Keep Google Console's authorized redirect URI pointed at the API's existing `/api/v1/auth/google/callback`; the mobile app returns through the custom scheme after the API exchanges Google's code. Use an Expo development build or store build for Google sign-in, since Expo Go does not register the app's custom scheme. The current Android package and iOS bundle identifiers (`com.hypercampus.mobile`) are provisional and should be confirmed before store builds. The app icon still uses Expo's starter artwork; the splash has a separate Hyper Campus design.

## API

The production API is `https://hyper-campus-service.onrender.com/api/v1`. Mobile requests use bearer-token authentication and are not subject to browser CORS rules. Never put API secrets in `EXPO_PUBLIC_*` variables; those values are included in the client bundle.
