# HelpHub AI

Premium community support workspace built with React, Vite, Tailwind, Framer Motion, and Firebase.

## Features

- Firebase email/password auth
- Firestore-backed requests, leaderboard, messages, and optional notification records
- Built-in hints for urgency detection, smart tags, and summaries on Create
- Premium multi-page UI with dashboard, Explore, Create, onboarding, profile, and messaging

## Local setup

1. Install dependencies:

```bash
npm install
```

2. Copy environment variables:

```bash
cp .env.example .env.local
```

3. Fill `.env.local` using the Firebase Console web app config:

- `VITE_FIREBASE_API_KEY`
- `VITE_FIREBASE_AUTH_DOMAIN`
- `VITE_FIREBASE_PROJECT_ID`
- `VITE_FIREBASE_STORAGE_BUCKET`
- `VITE_FIREBASE_MESSAGING_SENDER_ID`
- `VITE_FIREBASE_APP_ID`

4. Start the app:

```bash
npm run dev
```

## Firestore deploy

Deploy rules and indexes after creating your Firebase project:

```bash
firebase deploy --only firestore
```

Or deploy separately:

```bash
firebase deploy --only firestore:rules
firebase deploy --only firestore:indexes
```

## Production note

`users` is currently public-read to support the leaderboard and directory flows quickly. For a stricter production model, move public-facing fields into a separate `publicProfiles` collection and keep email/private metadata readable only by the owner or server-side code.
# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.
