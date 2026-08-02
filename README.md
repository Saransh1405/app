# Nivas Mobile App

Cross-platform mobile client for Nivas (iOS & Android), built with **Expo SDK 54** and React Native. Connects to the Nivas Go backend at `/api/v1`.

> **Note:** Targets **Expo SDK 54** for compatibility with the current **Expo Go** app from the App Store / Play Store.

## Features

- Staff login with JWT (same backend as `updated-client`)
- Home dashboard with live KPIs, room status, quick actions
- Rooms, Tenants, Payments with property filters
- More: Expenses, Maintenance, Announcements, Visitors, Kitchen, Staff, Audit Log
- Bottom sheets for create/detail flows backed by the API

## Setup

### 1. Start the backend

```bash
cd server
# ensure PostgreSQL is running and .env is configured
go run ./cmd/api
```

Server listens on `http://localhost:8080`.

### 2. Configure API URL

```bash
cd app
cp .env.example .env
```

Edit `.env`:

| Device | `EXPO_PUBLIC_API_URL` |
|--------|------------------------|
| Physical phone (Expo Go) | `http://<your-lan-ip>:8080/api/v1` |
| iOS Simulator | `http://localhost:8080/api/v1` |
| Android emulator | `http://10.0.2.2:8080/api/v1` |

Use the same LAN IP shown in the Expo QR code (e.g. `172.20.10.3`).

### 3. Run the app

```bash
npm install
npm start
```

Scan the QR code with Expo Go, then sign in with your staff credentials.

**Sign out:** long-press the avatar button on the Home screen.

## Build a free Android APK (EAS)

Shareable install file without Play Store. Requires a free [Expo](https://expo.dev) account.

```bash
cd app
npm install -g eas-cli   # once
eas login                # browser / email login
eas build:configure      # links project; fills app.json projectId
npm run build:android:apk
```

When the cloud build finishes, open the Expo build URL, download the `.apk`, and install on Android (allow unknown sources).

**API URL:** `EXPO_PUBLIC_API_URL` from `.env` is baked into the APK at build time. For phones on your Wi‑Fi, use your LAN IP. For users off your network, point it at a publicly reachable backend first.

Profiles in `eas.json`:

| Profile | Output | Command |
|---------|--------|---------|
| `preview` | APK (sideload) | `npm run build:android:apk` |
| `production` | AAB (Play Store later) | `npm run build:android:aab` |

## Project structure

```
app/
├── App.tsx
├── src/
│   ├── lib/api.ts          # API client (JWT + all endpoints)
│   ├── context/
│   │   ├── AuthContext.tsx # Staff login/session
│   │   └── AppStateContext.tsx  # App data + actions
│   ├── screens/            # Tab screens + LoginScreen
│   └── components/         # UI shell, sheets, etc.
```
