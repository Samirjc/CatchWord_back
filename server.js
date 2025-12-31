import express from 'express';
import escolaRouter from './src/routes/escolaRouter.js';
import cors from 'cors';

const app = express();
const PORT = 3001;

app.use(express.json());

app.use(cors());

app.use('/escola', escolaRouter);

app.listen(PORT, () => {
  console.log(`Servidor rodando na porta ${PORT}`);
});