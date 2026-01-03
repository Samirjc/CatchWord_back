import express from 'express';
import escolaRouter from './src/routes/escolaRouter.js';
import authRouter from './src/routes/authRouter.js';
import turmaRouter from './src/routes/turmaRouter.js';
import usuarioRouter from './src/routes/usuarioRouter.js';
import jogoRouter from './src/routes/jogoRouter.js';
import { autenticar } from './src/middlewares/authMiddleware.js';
import cors from 'cors';

const app = express();
const PORT = 3001;

app.use(express.json());

app.use(cors());


app.use('/auth', authRouter);
app.use('/usuario', usuarioRouter);
app.use('/escola', escolaRouter);
app.use('/turma', autenticar, turmaRouter);
app.use('/jogo', jogoRouter);

app.listen(PORT, () => {
  console.log(`Servidor rodando na porta ${PORT}`);
});