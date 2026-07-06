const app = require('./app');
const connectDB = require('./config/db');
const { port, nodeEnv } = require('./config/env');

connectDB();

const server = app.listen(port, () => {
  console.log(`ResQFeed API running in ${nodeEnv} mode on port ${port}`);
});

process.on('unhandledRejection', (err) => {
  console.error('Unhandled rejection:', err.message);
  server.close(() => process.exit(1));
});

process.on('SIGTERM', () => {
  console.log('SIGTERM received. Shutting down gracefully...');
  server.close(() => process.exit(0));
});
