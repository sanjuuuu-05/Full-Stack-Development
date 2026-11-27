require('dotenv').config({ quiet: true });
const app = require('./app');
const connectDatabase = require('./database/connect');

const PORT = process.env.PORT || 5000;

async function start() {
  await connectDatabase();
  app.listen(PORT, (error) => {
    if (error) throw error;
    console.log(`TrackGuard API running at http://localhost:${PORT}/api/items`);
  });
}

start().catch((error) => {
  console.error('Could not start the server:', error.message);
  console.error('Check that MongoDB is running and MONGODB_URI is correct (see .env.example).');
  process.exit(1);
});
