import express from 'express';
import cors from 'cors';
import morgan from 'morgan';

import errorMiddleware from './middlewares/error.middleware.js';

import authRoutes from './routes/auth.routes.js';
import quizRoutes from './routes/quiz.routes.js';
import questionRoutes from './routes/question.routes.js';
import attemptRoutes from './routes/attempt.routes.js';

const app = express();

// Built-in middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Third-party middleware
app.use(cors());
app.use(morgan('dev'));

// Health check
app.get('/ping', (_req, res) => {
  res.send('Pong');
});

// Routes
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/quizzes', quizRoutes);
app.use('/api/v1/questions', questionRoutes);
app.use('/api/v1/attempts', attemptRoutes);

// 404 handler
app.use((req, res) => {
  res.status(404).json({ success: false, message: '404 - Route not found' });
});

// Global error handler
app.use(errorMiddleware);

export default app;