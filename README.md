# Kootu – Shared room life, sorted.

React + Firebase app for shared rooms (Dubai partition / bachelor rooms):
room expenses, who paid how much each month, who owes whom, and room jobs that rotate automatically every week.

Built with Vite + Tailwind v3 (no native files, so Windows Smart App Control does not block it).

## Run it

```bash
npm install
npm run dev
```

Open http://localhost:5173

## How it works

1. **Sign up / Log in** with email + password or Google.
2. **Create room** (place + room number, e.g. "Discovery Gardens 410") → you get a room code.
   Or **Join room** with a code from your room admin.
3. Everyone in the room sees the same data live on their own phone.

## Firebase (project: kootu-7204b)

- Config is in `src/firebase.js` (these keys are public by design).
- Security rules are in `firestore.rules` → paste into Firebase → Firestore → Rules → Publish.
- Add your Vercel domain in Firebase → Authentication → Settings → Authorized domains.

Database layout:

```
users/{uid}                    name, email, roomId
rooms/{roomId}                 name, place, roomNo, code, currency, adminId,
                               members, memberIds, categories, jobs
rooms/{roomId}/expenses/{id}   one expense each
roomCodes/{CODE}               roomId  (used to join with a code)
```

## Files

```
src/
  firebase.js       Firebase setup
  roomApi.js        all database reads/writes (create, join, live listen, save)
  App.jsx           login state, live room data, page switching
  data.js           currencies, money + job rotation calculations
  components/       Header, BottomNav, SureButton
  pages/            AuthPage, RoomSetup, Dashboard, Expenses, AddExpense, Jobs, Room
firestore.rules     database security rules
```
