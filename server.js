const express = require('express');
require('dotenv').config();

const { sequelize } = require('./models');
const loggerMiddleware = require('./middlewares/logger.middleware');
const errorMiddleware = require('./middlewares/error.middleware');

// Route imports
const arbitreRoutes = require('./routes/arbitre.routes');
const matchRoutes = require('./routes/match.routes');
const affectationRoutes = require('./routes/affectation.routes');

// Controller import for stats endpoint (to keep exact route structure)
const affectationController = require('./controllers/affectation.controller');

const app = express();
const PORT = process.env.PORT || 3000;

// Body Parsers
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Custom Logger Middleware
app.use(loggerMiddleware);

// Health Check Route
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'UP', timestamp: new Date() });
});

// Mounting Resource Routes
app.use('/arbitres', arbitreRoutes);
app.use('/matchs', matchRoutes);
app.use('/affectations', affectationRoutes);

// Bonus: Stats Endpoint
app.get('/stats/total', affectationController.getGlobalStats);

// Centralized Error Middleware (must be registered last)
app.use(errorMiddleware);

// Database Sync and Server Startup
sequelize.authenticate()
  .then(() => {
    console.log('PostgreSQL connection established successfully via Sequelize.');
    // sync({ alter: true }) ensures that the unique composite index and other index updates are applied
    return sequelize.sync({ alter: true });
  })
  .then(() => {
    console.log('Database tables, relationships, and indexes synchronized.');
    app.listen(PORT, () => {
      console.log(`Server is running on port ${PORT} in ${process.env.NODE_ENV || 'development'} mode.`);
    });
  })
  .catch(err => {
    console.error('Database connection / synchronization failed:', err);
    process.exit(1);
  });
