import * as service from '../services/turmaService.js';

const requestData = (req) => ({
  body: req.body,
  params: req.params,
  query: req.query,
  usuario: req.usuario
});

export const getAll = async (req, res) => {
  try {
    return res.status(200).json(await service.getAll(requestData(req)));
  } catch (error) {
    return res.status(error.statusCode || 500).json(
      error.body || { error: 'Erro ao buscar turmas' }
    );
  }
};

export const getById = async (req, res) => {
  try {
    return res.status(200).json(await service.getById(requestData(req)));
  } catch (error) {
    return res.status(error.statusCode || 500).json(
      error.body || { error: 'Erro ao buscar turma' }
    );
  }
};

export const getByEscolaId = async (req, res) => {
  try {
    return res.status(200).json(await service.getByEscolaId(requestData(req)));
  } catch (error) {
    return res.status(error.statusCode || 500).json(
      error.body || { error: 'Erro ao buscar turmas da escola' }
    );
  }
};

export const create = async (req, res) => {
  try {
    return res.status(201).json(await service.create(requestData(req)));
  } catch (error) {
    return res.status(error.statusCode || 500).json(
      error.body || { error: 'Erro ao criar turma' }
    );
  }
};

export const update = async (req, res) => {
  try {
    return res.status(200).json(await service.update(requestData(req)));
  } catch (error) {
    return res.status(error.statusCode || 500).json(
      error.body || { error: 'Erro ao atualizar turma' }
    );
  }
};

export const remove = async (req, res) => {
  try {
    return res.status(200).json(await service.remove(requestData(req)));
  } catch (error) {
    return res.status(error.statusCode || 500).json(
      error.body || { error: 'Erro ao excluir turma' }
    );
  }
};

export const atualizarProfessor = async (req, res) => {
  try {
    return res.status(200).json(
      await service.atualizarProfessor(requestData(req))
    );
  } catch (error) {
    return res.status(error.statusCode || 500).json(
      error.body || { error: 'Erro ao atualizar professor' }
    );
  }
};

export const removerProfessor = async (req, res) => {
  try {
    return res.status(200).json(
      await service.removerProfessor(requestData(req))
    );
  } catch (error) {
    return res.status(error.statusCode || 500).json(
      error.body || { error: 'Erro ao remover professor' }
    );
  }
};

export const adicionarAluno = async (req, res) => {
  try {
    return res.status(201).json(
      await service.adicionarAluno(requestData(req))
    );
  } catch (error) {
    return res.status(error.statusCode || 500).json(
      error.body || { error: 'Erro ao adicionar aluno' }
    );
  }
};

export const removerAluno = async (req, res) => {
  try {
    return res.status(200).json(
      await service.removerAluno(requestData(req))
    );
  } catch (error) {
    return res.status(error.statusCode || 500).json(
      error.body || { error: 'Erro ao remover aluno' }
    );
  }
};

export const getByProfessorId = async (req, res) => {
  try {
    return res.status(200).json(
      await service.getByProfessorId(requestData(req))
    );
  } catch (error) {
    return res.status(error.statusCode || 500).json(
      error.body || { error: 'Erro ao buscar turmas do professor' }
    );
  }
};

export const getByAlunoId = async (req, res) => {
  try {
    return res.status(200).json(
      await service.getByAlunoId(requestData(req))
    );
  } catch (error) {
    return res.status(error.statusCode || 500).json(
      error.body || { error: 'Erro ao buscar turmas do aluno' }
    );
  }
};
