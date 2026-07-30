# AGENTS Guide

## Core requirement
- Use Expo SDK 57 docs only: https://docs.expo.dev/versions/v57.0.0/

## Repository summary
- Expo Router app (entry: `expo-router/entry`)
- Main code areas:
  - `app/` route files and screens
  - `src/components/` shared UI
  - `src/services/` app services
  - `src/store/` Zustand state

## Development commands
- Install: `npm install`
- Start dev server: `npm run start`
- Run Android: `npm run android`
- Run iOS: `npm run ios`
- Run web: `npm run web`
- Lint: `npm run lint`

## Agent working rules
- Prefer small, focused changes.
- Reuse existing patterns and dependencies.
- Run lint/tests relevant to touched code before finishing.
- Do not commit secrets or environment credentials.
