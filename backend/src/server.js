import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { getDatabase, closeDatabase } from './config/database.js';
import leadsRouter from './routes/leads.js';
import dashboardRouter from './routes/dashboard.js';
import { notFoundHandler, errorHandler } from './middleware/errorHandler.js';

const PORT = Number(process.env.PORT) || 5000;
const FRONTEND_ORIGIN = process.env.FRONTEND_ORIGIN || 'http://localhost:5173';

// Allow configured origin plus local Vite preview/fallback origins
const allowedOrigins = FRONTEND_ORIGIN.split(',')
  .map((o) => o.trim())
  .filter(Boolean);

// Initialize SQLite database & schema on startup
getDatabase();

const app = express();

app.use(
  cors({
    origin(origin, callback) {
      const isLocalViteOrigin =
        /^http:\/\/(localhost|127\.0\.0\.1):517\d+$/.test(origin || '');
      if (!origin || allowedOrigins.includes(origin) || isLocalViteOrigin) {
        return callback(null, true);
      }
      return callback(null, false);
    },
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type'],
  })
);

app.use(express.json({ limit: '1mb' }));

// Root status route (helpful when opening http://localhost:5000 in a browser)
app.get('/', (_req, res) => {
  return res.json({
    status: 'ok',
    message: 'LeadFlow API is running.',
    endpoints: {
      health: '/api/health',
      leads: '/api/leads',
      dashboardStats: '/api/dashboard/stats',
    },
  });
});

app.get('/favicon.ico', (_req, res) => res.status(204).end());

// Health check
app.get('/api/health', (_req, res) => {
  return res.json({
    status: 'ok',
    message: 'LeadFlow API is running.',
  });
});

// REST API Routes
app.use('/api/leads', leadsRouter);
app.use('/api/dashboard', dashboardRouter);

// 404 & Error Handlers
app.use(notFoundHandler);
app.use(errorHandler);

const server = app.listen(PORT, () => {
  console.log(`LeadFlow API running on http://localhost:${PORT}`);
});

function handleShutdown() {
  server.close(() => {
    closeDatabase();
    process.exit(0);
  });
}

process.on('SIGINT', handleShutdown);
process.on('SIGTERM', handleShutdown);
