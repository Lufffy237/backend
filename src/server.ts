import express, { Application } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';
import { rateLimit } from 'express-rate-limit';
import { errorHandler } from './middlewares/errorHandler';
import { logger } from './utils/logger';
import path from 'path';
import fs from 'fs';

import authRoutes from './routes/auth.routes';
import agencyRoutes from './routes/agency.routes';
import userRoutes from './routes/user.routes';
import dashboardRoutes from './routes/dashboard.routes';
import articleRoutes from './routes/article.routes';
import categoryRoutes from './routes/category.routes';
import jobOfferRoutes from './routes/jobOffer.routes';
import galleryRoutes from './routes/gallery.routes';
import uploadRoutes from './routes/upload.routes';
import awardRoutes from './routes/award.routes';
import partnerRoutes from './routes/partner.routes';

dotenv.config();

const app: Application = express();
const PORT = process.env.PORT || 5000;

// ✅ TRUST PROXY (important pour cPanel/production)
app.set('trust proxy', 1);

// ✅ CORS : AVANT helmet, avec origines explicites
const ALLOWED_ORIGINS = [
  'https://frontend-xmzv.vercel.app',      // ✅ Ton Vercel actuel
  'https://elegance-pressing.vercel.app',  // ✅ Ancien Vercel
  'https://elegance-pressing.com',         // ✅ cPanel
  'http://localhost:3000',                 // ✅ Dev local frontend
  'http://localhost:5000',                 // ✅ Dev local backend
];

app.use(cors({
  origin: function (origin, callback) {
    // ✅ Autoriser les requêtes sans origin (Postman, curl, mobile)
    if (!origin) return callback(null, true);
    
    if (ALLOWED_ORIGINS.indexOf(origin) !== -1) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
  exposedHeaders: ['Content-Range', 'X-Content-Range'],
}));

// ✅ Gérer les requêtes OPTIONS (preflight CORS)
app.options('*', cors());

// ✅ HELMET APRÈS CORS (pour ne pas écraser les headers)
app.use(helmet({
  crossOriginResourcePolicy: { policy: 'cross-origin' },
  crossOriginEmbedderPolicy: false,
}));

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// ✅ Rate limiter
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: 'Trop de requêtes depuis cette IP, veuillez réessayer après 15 minutes',
});
app.use('/api/', limiter);

// ✅ Servir les uploads
const uploadsPath = path.join(__dirname, '../uploads');
if (!fs.existsSync(uploadsPath)) {
  fs.mkdirSync(uploadsPath, { recursive: true });
}
app.use('/uploads', express.static(uploadsPath));

// ✅ Routes API
app.use('/api/auth', authRoutes);
app.use('/api/agencies', agencyRoutes);
app.use('/api/users', userRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/articles', articleRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/job-offers', jobOfferRoutes);
app.use('/api/gallery', galleryRoutes);
app.use('/api/upload', uploadRoutes);
app.use('/api/partners', partnerRoutes);
app.use('/api/awards', awardRoutes);

// ✅ Health check
app.get('/api/health', (_req, res) => {
  res.json({ 
    status: 'OK', 
    message: 'Backend opérationnel', 
    timestamp: new Date().toISOString(),
    cors: 'OK',
    origins: ALLOWED_ORIGINS
  });
});

app.use(errorHandler);

app.listen(PORT, () => {
  logger.info(`🚀 Serveur backend démarré sur le port ${PORT}`);
  logger.info(`🌐 CORS activé pour : ${ALLOWED_ORIGINS.join(', ')}`);
});

export default app;