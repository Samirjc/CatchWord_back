import { Router } from 'express';
import { 
  getAll, 
  getById,
  getByEscolaId,
  getByProfessorId,
  getByAlunoId,
  create, 
  update, 
  remove,
  atualizarProfessor,
  removerProfessor,
  adicionarAluno,
  removerAluno
} from '../controllers/turmaController.js';

const router = Router();

router.get('/', getAll);
router.get('/escola/:escolaId', getByEscolaId);
router.get('/professor/:professorId', getByProfessorId);
router.get('/aluno/:alunoId', getByAlunoId);
router.get('/:id', getById);
router.post('/', create);
router.put('/:id', update);
router.delete('/:id', remove);

router.put('/:id/professor', atualizarProfessor);
router.delete('/:id/professor', removerProfessor);

router.post('/:id/aluno', adicionarAluno);
router.delete('/:id/aluno/:alunoId', removerAluno);

export default router;
