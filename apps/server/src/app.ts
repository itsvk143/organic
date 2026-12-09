import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import { publicRouter } from './routes/publicRoutes';
import { userRouter } from './routes/userRoutes';
import { adminRouter } from './routes/adminRoutes';

export const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json({ limit: '2mb' }));

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', service: '@organic/server' });
});

app.use('/api', publicRouter);
app.use('/api', userRouter);
app.use('/api', adminRouter);

app.use((_req, res) => {
  res.status(404).json({ error: 'API route not found' });
});
