# Paramedic Triage Intake

Mobile triage intake app for field paramedics. Submissions are saved to the device immediately and synced to the server when connectivity is available.

Built with Expo (React Native), TypeScript, SQLite, and Zustand.

## What it does

- Single-screen intake form: patient name, condition, priority (1–5), status (Pending / In-Transit)
- Validates required fields before submit
- Highlights priority 1 and 2 with red/orange styling
- Saves every submission to local SQLite, online or offline
- Uploads pending records automatically when the network comes back
- Retries failed uploads (mock API simulates delay and intermittent failures)

## Stack

| Layer | Library |
|-------|---------|
| UI | React Native (Expo SDK 54) |
| State | Zustand |
| Storage | expo-sqlite |
| Network | @react-native-community/netinfo |
| API | In-app mock (`POST /api/v1/triage`) |
| Tests | Jest |

## Architecture

UI components do not talk to SQLite or the network directly. Flow:

```
TriageForm → triageStore → triageRepository → SQLite
                        → syncQueue → mockApi
                        → networkMonitor (NetInfo)
```

**Submit flow**

1. Validate form input.
2. Insert record into SQLite with `sync_status = 'pending'`.
3. Show confirmation to the user. No error screen if offline.

**Sync flow**

1. `networkMonitor` listens for connectivity changes via NetInfo.
2. When online, `syncQueue.processQueue()` loads pending records (priority 1 first, then oldest).
3. Each record is sent to the mock API sequentially.
4. On success, `sync_status` is set to `synced`.
5. On failure, the record stays `pending` and is retried on the next cycle.
6. Returning to the foreground (`AppState` active) also triggers a sync check.

The mock API in `src/services/mockApi.ts` waits 2 seconds per request and fails roughly 30% of the time. Adjust `API_DELAY_MS` and `API_FAILURE_RATE` to change that behaviour.

## Getting started

**Requirements:** Node.js 18+, npm, [Expo Go](https://expo.dev/go) on your phone.

This project uses Expo SDK 54 to match the Expo Go version on the Play Store and App Store.

```bash
git clone https://github.com/YOUR_USERNAME/paramedic-triage-app.git
cd paramedic-triage-app
npm install
npm start
```

Scan the QR code in Expo Go. Use `npx expo start --tunnel` if your phone and computer are on different networks.

## Tests

```bash
npm test
```

Covers form validation, sync queue success/failure/retry, and the mock API delay.

## Offline demo

1. Open the app in Expo Go.
2. Turn on Airplane Mode.
3. Submit a couple of triage records. Banner shows offline state; recent submissions show **Queued**.
4. Turn off Airplane Mode.
5. Banner moves through syncing to synced. Badges update to **Synced** without any extra taps.

## Project layout

```
src/
  components/     Form, priority/status pickers, sync banner
  hooks/          App lifecycle (foreground sync)
  screens/        TriageScreen
  services/       database, repository, sync queue, network, mock API
  store/          Zustand store
  types/          TriageRecord, enums
  utils/          Validation, ID generation
__tests__/        Unit tests
```
