import { Router } from 'express';
import { getAll } from '../controllers/escolaController.js';
const router = Router();

router.get('/', getAll);

export default router;