require('dotenv').config();

const express = require('express');
const cors = require('cors');
const { sequelize } = require('./models');
const authRoutes = require('./routes/authRoutes');
const categoryRoutes = require('./routes/categoryRoutes');
const reportRoutes = require('./routes/reportRoutes');
const statusLogRoutes = require('./routes/statusLogRoutes');
const reportImageRoutes = require('./routes/reportImageRoutes');
const swaggerRouter = require('./docs/swagger');
const {
  securityHeaders,
  createRateLimiter,
} = require('./middleware/securityMiddleware');
const notFound = require('./middleware/notFound');
const errorHandler = require('./middleware/errorHandler');

const app = express();
const PORT = process.env.PORT || 3000;

app.disable('x-powered-by');
app.use(securityHeaders);
app.use(createRateLimiter());
app.use(cors());
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));

app.get('/', (req, res) => {
  res.status(200).json({
    status: 'ok',
    service: 'EcoTrack REST API',
    message: 'EcoTrack API is running',
    timestamp: new Date().toISOString(),
  });
});

app.use('/api-docs', swaggerRouter);

app.use('/api/auth', authRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/reports', statusLogRoutes);
app.use('/api/reports', reportImageRoutes);
app.use('/api/reports', reportRoutes);

app.use(notFound);
app.use(errorHandler);

async function initDatabase() {
  if (!process.env.POSTGRES_URL) {
    return false;
  }

  await sequelize.authenticate();
  return true;
}

app.initDatabase = initDatabase;

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`EcoTrack REST API listening on port ${PORT}`);
  });

  if (process.env.POSTGRES_URL) {
    initDatabase()
      .then(() => {
        console.log('Database connection established successfully.');
      })
      .catch((error) => {
        console.error('Unable to connect to the database:', error.message);
      });
  }
}

module.exports = app;
