import { Router } from 'express';
import { autenticar, autorizarRoles } from '../middlewares/authMiddleware.js';
import {
  criarPartida,
  listarPartidasPorTurma,
  buscarPartidaPorId,
  atualizarPartida,
  excluirPartida,
  registrarEstatistica,
  buscarEstatisticasPartida,
  buscarMinhaEstatistica
} from '../controllers/partidaController.js';

const partidaRouter = Router();

// Rotas protegidas por autenticação
partidaRouter.use(autenticar);

// CRUD de partidas
partidaRouter.post('/', autorizarRoles('PROFESSOR'), criarPartida);
partidaRouter.get('/turma/:turmaId', listarPartidasPorTurma);
partidaRouter.get('/:id', buscarPartidaPorId);
partidaRouter.put('/:id', autorizarRoles('PROFESSOR'), atualizarPartida);
partidaRouter.delete('/:id', autorizarRoles('PROFESSOR'), excluirPartida);

// Estatísticas
partidaRouter.post('/:partidaId/estatistica', registrarEstatistica);
partidaRouter.get('/:partidaId/estatisticas', buscarEstatisticasPartida);
partidaRouter.get('/:partidaId/minha-estatistica', buscarMinhaEstatistica);

export default partidaRouter;
