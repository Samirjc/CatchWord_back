import express from 'express';
import escolaRouter from './routes/escolaRouter.js';
import authRouter from './routes/authRouter.js';
import turmaRouter from './routes/turmaRouter.js';
import usuarioRouter from './routes/usuarioRouter.js';
import jogoRouter from './routes/jogoRouter.js';
import partidaRouter from './routes/partidaRouter.js';
import { autenticar } from './middlewares/authMiddleware.js';
import cors from 'cors';

const app = express();

app.use(cors({
  origin: ['http://localhost:3002', 'http://localhost:3000'],
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true
}));

app.use(express.json());

// Log middleware
if (process.env.NODE_ENV !== 'test') {
  app.use((req, res, next) => {
    console.log(`${new Date().toISOString()} - ${req.method} ${req.url}`);
    console.log('Body:', req.body);
    next();
  });
}

app.use('/auth', authRouter);
app.use('/usuario', usuarioRouter);
app.use('/escola', escolaRouter);
app.use('/turma', autenticar, turmaRouter);
app.use('/jogo', jogoRouter);
app.use('/partida', partidaRouter);

export default app;
