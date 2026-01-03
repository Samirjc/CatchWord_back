import { Router } from 'express';
import { autenticar, autorizarRoles } from '../middlewares/authMiddleware.js';
import {
  criarJogo,
  listarJogos,
  buscarJogo,
  atualizarJogo,
  deletarJogo,
  buscarTabuleiro
} from '../controllers/jogoController.js';

const jogoRouter = Router();

jogoRouter.use(autenticar);

jogoRouter.post(
  '/',
  autorizarRoles('PROFESSOR'),
  criarJogo
);

jogoRouter.get(
  '/',
  autorizarRoles('PROFESSOR'),
  listarJogos
);

jogoRouter.get(
  '/:id',
  autorizarRoles('PROFESSOR'),
  buscarJogo
);

jogoRouter.put(
  '/:id',
  autorizarRoles('PROFESSOR'),
  atualizarJogo
);

jogoRouter.delete(
  '/:id',
  autorizarRoles('PROFESSOR'),
  deletarJogo
);

jogoRouter.get(
  '/:id/tabuleiro',
  autorizarRoles('PROFESSOR', 'ALUNO'),
  buscarTabuleiro
);

export default jogoRouter;
