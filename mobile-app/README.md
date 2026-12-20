# Hyper Campus mobile

React Native app built with Expo and Expo Router. It uses the same Express API and PostgreSQL data as the web app.

## Start developing

1. Install Node.js LTS and Expo Go on your Android or iOS device.
2. Copy `.env.example` to `.env` and set `EXPO_PUBLIC_API_URL` to the API base URL ending in `/api/v1`.
3. Run `npm ci`, then `npx expo start` and scan the QR code with Expo Go.

For a physical device talking to a local API, replace the public URL with the computer's LAN IP, for example `http://192.168.1.20:8010/api/v1`. `localhost` on a phone points to the phone itself. Android emulator and iOS simulator networking can use their respective host-machine addresses.

The current app includes email/password sign in and registration, secure session restoration, profile editing and photo upload, a repository with unit and study file upload, AI chat with file attachments, cohort discussion rooms with read receipts and Google Meet links, study time analysis, campus notifications, and basic admin account and announcement tools. All signed-in screens use the shared Express API.

For native Google sign-in, the mobile app opens the Vercel-proxied API URL and returns through the `hypercampus://auth` scheme after the API exchanges Google's code. Set `EXPO_PUBLIC_OAUTH_URL=https://hyper-campus.vercel.app/api/v1` if overriding the default. Set the API's `GOOGLE_WEB_REDIRECT_URI` to `https://hyper-campus.vercel.app/api/v1/auth/google/callback` and register it in Google Console. The API accepts `MOBILE_OAUTH_REDIRECT_URI=hypercampus://auth`; that is the default if the variable is omitted. Use an Expo development build or store build for Google sign-in, since Expo Go does not register the app's custom scheme.

## App updates

The production build uses EAS Update on the `production` channel with an app-version runtime. JavaScript and bundled asset changes can be published with `npx eas-cli update --channel production --message "Describe the update"`; users receive the update on a later app launch. Native changes, including adding or changing native dependencies, still need a new APK. The first APK that includes `expo-updates` is version `1.0.1`; APKs installed before that cannot receive EAS Updates and must be replaced once.

## API

The production API is `https://hyper-campus-service.onrender.com/api/v1`. Mobile requests use bearer-token authentication and are not subject to browser CORS rules. Never put API secrets in `EXPO_PUBLIC_*` variables; those values are included in the client bundle.
