import express from 'express';
import cors from 'cors';
import { initDatabase } from './db/database.js';
import { seedDatabase } from './db/seeder.js';
import { router as apiRouter } from './routes/api.js';

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health Check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'online',
    system: 'PeakGuard-X Energy Analytics & Peak Optimization Engine',
    timestamp: new Date().toISOString(),
    version: '1.0.0-academic',
    mlServiceStatus: 'Heuristic-Engine-Active (Python FastAPI Adapter Configured)'
  });
});

// Mount Routes
app.use('/api', apiRouter);

// Initialize DB and Seed
try {
  initDatabase();
  seedDatabase();
} catch (err) {
  console.error('Database initialization error:', err);
}

// Start Server
app.listen(PORT, () => {
  console.log(`\n=============================================================`);
  console.log(`⚡ PeakGuard-X Backend API Server running on port ${PORT}`);
  console.log(`🔗 API Base: http://localhost:${PORT}/api`);
  console.log(`🔗 Health Check: http://localhost:${PORT}/api/health`);
  console.log(`=============================================================\n`);
});
