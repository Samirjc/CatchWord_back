import { Router } from 'express';
import { create, getAll, getById } from '../controllers/escolaController.js';
import { autenticar } from '../middlewares/authMiddleware.js';

const router = Router();

// Rota pública para criar escola
router.post('/', create);

// Rotas protegidas
router.get('/', autenticar, getAll);
router.get('/:id', autenticar, getById);

export default router;