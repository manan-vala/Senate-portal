import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import connectDB from './config/db.js';
import senateMeetingRoutes from './routes/senateMeetingRoutes.js';
import userRoutes from './routes/userRoutes.js';
import authRoutes from './routes/authRoutes.js';
import agendaRoutes from './routes/agendaRoutes.js';
import minutesRoutes from './routes/minutesRoutes.js';
import notificationRoutes from './routes/notificationRoutes.js';
import { notFound, errorHandler } from './middleware/error.js';
import serveUploads from './middleware/serveUploads.js';
import validateRoleEmails from './utils/validateRoleEmails.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, '.env') });

// Validate important Microsoft Graph environment variables early
(() => {
  const requiredForAuth = [
    'MICROSOFT_GRAPH_TENANT_ID',
    'MICROSOFT_GRAPH_CLIENT_ID',
    'MICROSOFT_GRAPH_REDIRECT_URI'
  ];

  const missing = requiredForAuth.filter((k) => !process.env[k]);
  if (missing.length) {
    console.warn('\n[WARN] Microsoft Graph configuration is incomplete. Missing environment variables:', missing.join(', '));
    console.warn('[WARN] Without these the /auth/microsoft flow will return an error.\n');
  }
})();

// Validate role-based email environment variables for conflicts
validateRoleEmails();

// Connect to MongoDB
connectDB();

const app = express();

// Middleware to parse JSON
app.use(express.json());
app.use(cors());
app.use('/static', express.static(path.join(__dirname, 'public')));

// Routes
app.use('/auth', authRoutes);
app.use('/api/senate-meetings', senateMeetingRoutes);
app.use('/api/users', userRoutes);
app.use('/api/agendas', agendaRoutes);
app.use('/api/minutes', minutesRoutes);
app.use('/api/notifications', notificationRoutes);

// Serve uploaded agenda files (validates PDF/DOC/DOCX magic bytes)
app.use('/uploads', serveUploads);

app.get("/health" , (req, res) => {
  res.status(200).json({
    message : "UP"
  })
})

app.get('/', (req, res) => {
  res.send('Senate Portal API is running...');
});

// EJS login page removed; auth endpoints now handled by backend OAuth routes

// Global error handling
app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
