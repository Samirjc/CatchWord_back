import express from 'express';
import escolaRouter from './src/routes/escolaRouter.js';
import authRouter from './src/routes/authRouter.js';
import turmaRouter from './src/routes/turmaRouter.js';
import usuarioRouter from './src/routes/usuarioRouter.js';
import jogoRouter from './src/routes/jogoRouter.js';
import partidaRouter from './src/routes/partidaRouter.js';
import { autenticar } from './src/middlewares/authMiddleware.js';
import cors from 'cors';

const app = express();
const PORT = 3001;

// CORS deve vir antes de tudo
app.use(cors({
  origin: ['http://localhost:3002', 'http://localhost:3000'],
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true
}));

app.use(express.json());

// Middleware para logar requisições
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.url}`);
  console.log('Body:', req.body);
  next();
});


app.use('/auth', authRouter);
app.use('/usuario', usuarioRouter);
app.use('/escola', escolaRouter);
app.use('/turma', autenticar, turmaRouter);
app.use('/jogo', jogoRouter);
app.use('/partida', partidaRouter);

app.listen(PORT, () => {
  console.log(`Servidor rodando na porta ${PORT}`);
});