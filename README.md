# Builder Diary

Construction project ledger app with a standalone mobile app, API backend, and marketing landing page.

## Project structure

```
builder-diary/
├── backend/       # Express API server (Node.js)
├── mobile/        # Expo / React Native app
└── landing-page/  # Static marketing website
```

## Backend

```bash
cd backend
cp .env.example .env   # set PORT and DATABASE_URL
npm install
npm run db:push        # sync Prisma schema to database
npm run dev            # development (port 8080)
npm run build && npm start
```

Prisma commands: `db:generate`, `db:push`, `db:migrate`, `db:studio`

API health check: `GET http://localhost:8080/api/healthz`

## Mobile app

```bash
cd mobile
npm install
npm start              # Expo dev server
npm run android        # run on Android
npm run ios            # run on iOS
```

The mobile app works offline-first with local storage. License validation uses the external Hajri API.

## Landing page

Open `landing-page/index.html` in a browser, or deploy the `landing-page/` folder to any static host.


curl -X POST http://localhost:8080/api/app/update \
  -H "Content-Type: application/json" \
  -d '{
    "minVersion": "1.0.0",
    "latestVersion": "1.1.0",
    "forceUpdate": false,
    "cancellable": true,
    "releaseNotes": "Bug fixes and improvements",
    "androidStoreUrl": "https://play.google.com/...",
    "iosStoreUrl": "https://apps.apple.com/..."
  }'