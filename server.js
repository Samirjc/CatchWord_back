import express from 'express';
import escolaRouter from './src/routes/escolaRouter.js';

const app = express();
const PORT = 3000;

app.use(express.json());

app.use('/escola', escolaRouter);

app.listen(PORT, () => {
  console.log(`Servidor rodando na porta ${PORT}`);
});
