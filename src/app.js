import express from 'express';
import cors from 'cors';
import morgan from 'morgan';

import errorMiddleware from './middlewares/error.middleware.js';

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


// 404 handler
app.use((req, res) => {
  res.status(404).json({ success: false, message: '404 - Route not found' });
});

// Global error handler
app.use(errorMiddleware);

export default app;
