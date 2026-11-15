# TrackGuard AI - MERN version (MongoDB)

```
TrackGuardMERN
├── client   React 18 + Vite (port 5173)
└── server   Express + Mongoose (port 3001) -> MongoDB (trackguardDB.defects)
```

## Run (4 terminals, as in the lab handout)

1. MongoDB: `mongod --dbpath ~/data/db` (macOS) - on Windows the MongoDB service is already running
2. Backend: `cd server && npm install && npm run seed && node server.js`
3. Frontend: `cd client && npm install && npm run dev` then open http://localhost:5173
4. Shell: `mongosh` -> `use trackguardDB` -> `db.defects.find().pretty()`

Or from this folder: `npm run install:all`, then `npm start` (starts server and client together).

`npm run seed` copies the four sample defects from the old db.json into MongoDB (only when the collection is empty).
Set `MONGO_URI` to use another database (for example MongoDB Atlas) and `VITE_API_URL` if the API is not on localhost:3001.
