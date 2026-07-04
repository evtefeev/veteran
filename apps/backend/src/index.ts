import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import benefitsRouter from './routes/benefits';
import feedbackRouter from './routes/feedback';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 4000;

// Configure CORS
app.use(cors({
  origin: process.env.CORS_ORIGIN || '*',
}));

// Body parsing middlewares
app.use(express.json());

// Apply routes
app.use('/api/v1', benefitsRouter);
app.use('/api/v1', feedbackRouter);

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date() });
});

// Global error handler middleware
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('Unhandled Server Error:', err);
  res.status(500).json({
    success: false,
    error: {
      message: 'An unexpected error occurred on the server.',
      code: 'INTERNAL_SERVER_ERROR'
    }
  });
});

app.listen(PORT, () => {
  console.log(`Express API server listening on port ${PORT}`);
});
