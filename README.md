# Music Hub (Expo SDK 57)

Music Hub is a React Native music app built with Expo Router.  
It includes trending discovery, search, artist and album views, playlist playback, and local download support.

## Stack

- Expo SDK 57 + Expo Router
- React Native 0.86
- TypeScript (strict mode)
- Zustand + AsyncStorage
- expo-audio for playback

## Prerequisites

- Node.js 20+
- npm 10+
- Expo CLI (`npx expo`)

## Setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Configure environment variables:

   Create a `.env` file in the project root:

   ```bash
   EXPO_PUBLIC_BACKEND_URL=https://your-backend-url
   ```

3. Start development server:

   ```bash
   npm run start
   ```

## Useful Scripts

- `npm run start` - start Expo dev server
- `npm run android` - run native Android build
- `npm run ios` - run native iOS build
- `npm run web` - run web target
- `npm run lint` - run Expo lint checks

## Project Structure

- `/app` - Expo Router screens/routes
- `/src/components` - reusable UI blocks
- `/src/services` - API client and typed data contracts
- `/src/store` - global state (player queue and controls)
- `/src/utils` - downloads and helper utilities

## Notes

- Backend API base URL is read from `EXPO_PUBLIC_BACKEND_URL`.
- Android download/save features require media-library permissions at runtime.
