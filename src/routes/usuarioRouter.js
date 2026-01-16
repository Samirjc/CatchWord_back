import { Router } from 'express';
import {
  criarUsuario,
  listarUsuarios,
  buscarUsuario,
  atualizarUsuario,
  deletarUsuario,
  reenviarConvite,
  completarCadastro,
  verificarToken,
  alterarSenha
} from '../controllers/usuarioController.js';
import { autenticar, autorizarRoles } from '../middlewares/authMiddleware.js';

const usuarioRouter = Router();

// Rotas públicas
usuarioRouter.get('/verificar-token/:token', verificarToken);

usuarioRouter.post('/completar-cadastro', completarCadastro);

// Rota de alterar senha (deve vir ANTES das rotas com :id)
usuarioRouter.put(
  '/alterar-senha',
  autenticar,
  alterarSenha
);

// Rotas protegidas (necessita autenticação)
usuarioRouter.get(
  '/',
  autenticar,
  autorizarRoles('COORDENADOR', 'PROFESSOR'),
  listarUsuarios
);

usuarioRouter.get(
  '/:id',
  autenticar,
  autorizarRoles('COORDENADOR', 'PROFESSOR'),
  buscarUsuario
);

usuarioRouter.post(
  '/',
  autenticar,
  autorizarRoles('COORDENADOR'),
  criarUsuario
);

usuarioRouter.put(
  '/:id',
  autenticar,
  autorizarRoles('COORDENADOR'),
  atualizarUsuario
);

usuarioRouter.delete(
  '/:id',
  autenticar,
  autorizarRoles('COORDENADOR'),
  deletarUsuario
);

usuarioRouter.post(
  '/:id/reenviar-convite',
  autenticar,
  autorizarRoles('COORDENADOR'),
  reenviarConvite
);

export default usuarioRouter;
