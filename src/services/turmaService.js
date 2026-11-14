import { ServiceError } from "./ServiceError.js";
import escolaRepository from "../repositories/escolaRepository.js";
import usuarioRepository from "../repositories/usuarioRepository.js";
import turmaRepository from "../repositories/turmaRepository.js";

const id = (value) => Number.parseInt(value);
const fail = (error, message) => {
  if (error instanceof ServiceError) throw error;
  console.error(message, error);
  throw new ServiceError(500, { error: message });
};

export async function getAll(input) {
  try {
    return await turmaRepository.listarTodas(input.usuario?.escolaId);
  } catch (error) {
    fail(error, "Erro ao buscar turmas");
  }
}

export async function getById(input) {
  try {
    const turma = await turmaRepository.buscarPorId(id(input.params.id));
    if (!turma) throw new ServiceError(404, { error: "Turma não encontrada" });
    return turma;
  } catch (error) {
    fail(error, "Erro ao buscar turma");
  }
}

export async function getByEscolaId(input) {
  const escolaId = id(input.params.escolaId);
  try {
    if (!(await escolaRepository.buscarPorId(escolaId))) {
      throw new ServiceError(404, { error: "Escola não encontrada" });
    }
    return await turmaRepository.listarPorEscola(escolaId);
  } catch (error) {
    fail(error, "Erro ao buscar turmas da escola");
  }
}

export async function create(input) {
  const { codigo, disciplina, escolaId } = input.body;
  if (!codigo || !disciplina || !escolaId) {
    throw new ServiceError(400, {
      error: "Campos obrigatórios: codigo, disciplina, escolaId",
    });
  }
  try {
    if (!(await escolaRepository.buscarPorId(escolaId))) {
      throw new ServiceError(404, { error: "Escola não encontrada" });
    }
    return await turmaRepository.criar(codigo, disciplina, escolaId);
  } catch (error) {
    if (error instanceof ServiceError) throw error;
    if (error.code === "P2002")
      throw new ServiceError(400, {
        error: "Já existe uma turma com este código",
      });
    if (error.code === "P2003")
      throw new ServiceError(400, { error: "Escola não encontrada" });
    fail(error, "Erro ao criar turma");
  }
}

export async function update(input) {
  const turmaId = id(input.params.id);
  const { codigo, disciplina } = input.body;
  try {
    if (!(await turmaRepository.buscarPorId(turmaId))) {
      throw new ServiceError(404, { error: "Turma não encontrada" });
    }
    return await turmaRepository.atualizar(turmaId, {
      ...(codigo && { codigo }),
      ...(disciplina && { disciplina }),
    });
  } catch (error) {
    if (error instanceof ServiceError) throw error;
    if (error.code === "P2002")
      throw new ServiceError(400, {
        error: "Já existe uma turma com este código",
      });
    fail(error, "Erro ao atualizar turma");
  }
}

export async function remove(input) {
  const turmaId = id(input.params.id);
  try {
    if (!(await turmaRepository.buscarPorId(turmaId))) {
      throw new ServiceError(404, { error: "Turma não encontrada" });
    }
    await turmaRepository.removerAlunos(turmaId);
    await turmaRepository.deletar(turmaId);
    return { message: "Turma excluída com sucesso" };
  } catch (error) {
    fail(error, "Erro ao excluir turma");
  }
}

export async function atualizarProfessor(input) {
  const turmaId = id(input.params.id);
  const { professorId } = input.body;
  if (!professorId)
    throw new ServiceError(400, { error: "Campo obrigatório: professorId" });
  try {
    if (!(await turmaRepository.buscarPorId(turmaId)))
      throw new ServiceError(404, { error: "Turma não encontrada" });
    const professor = await usuarioRepository.buscarUsuarioPorId(professorId);
    if (!professor)
      throw new ServiceError(404, { error: "Professor não encontrado" });
    if (professor.role !== "PROFESSOR")
      throw new ServiceError(400, {
        error: "O usuário informado não é um professor",
      });
    return {
      message: "Professor atualizado com sucesso",
      turma: await turmaRepository.atualizar(turmaId, { professorId }),
    };
  } catch (error) {
    fail(error, "Erro ao atualizar professor");
  }
}

export async function removerProfessor(input) {
  const turmaId = id(input.params.id);
  try {
    const turma = await turmaRepository.buscarPorId(turmaId);
    if (!turma) throw new ServiceError(404, { error: "Turma não encontrada" });
    if (!turma.professorId)
      throw new ServiceError(400, {
        error: "A turma não possui professor vinculado",
      });
    return {
      message: "Professor removido da turma com sucesso",
      turma: await turmaRepository.atualizar(turmaId, { professorId: null }),
    };
  } catch (error) {
    fail(error, "Erro ao remover professor");
  }
}

export async function adicionarAluno(input) {
  const turmaId = id(input.params.id);
  const { alunoId } = input.body;
  if (!alunoId)
    throw new ServiceError(400, { error: "Campo obrigatório: alunoId" });
  try {
    if (!(await turmaRepository.buscarPorId(turmaId)))
      throw new ServiceError(404, { error: "Turma não encontrada" });
    const aluno = await usuarioRepository.buscarUsuarioPorId(alunoId);
    if (!aluno) throw new ServiceError(404, { error: "Aluno não encontrado" });
    if (aluno.role !== "ALUNO")
      throw new ServiceError(400, {
        error: "O usuário informado não é um aluno",
      });
    if (await turmaRepository.buscarAluno(turmaId, alunoId))
      throw new ServiceError(400, {
        error: "Aluno já está matriculado nesta turma",
      });
    return {
      message: "Aluno adicionado com sucesso",
      turmaAluno: await turmaRepository.adicionarAluno(turmaId, alunoId),
    };
  } catch (error) {
    fail(error, "Erro ao adicionar aluno");
  }
}

export async function removerAluno(input) {
  const turmaId = id(input.params.id);
  const alunoId = id(input.params.alunoId);
  try {
    if (!(await turmaRepository.buscarAluno(turmaId, alunoId)))
      throw new ServiceError(404, {
        error: "Aluno não está matriculado nesta turma",
      });
    await turmaRepository.removerAluno(turmaId, alunoId);
    return { message: "Aluno removido da turma com sucesso" };
  } catch (error) {
    fail(error, "Erro ao remover aluno");
  }
}

export async function getByProfessorId(input) {
  const professorId = id(input.params.professorId);
  try {
    if (!(await usuarioRepository.buscarUsuarioPorId(professorId)))
      throw new ServiceError(404, { error: "Professor não encontrado" });
    return await turmaRepository.listarPorProfessor(professorId);
  } catch (error) {
    fail(error, "Erro ao buscar turmas do professor");
  }
}

export async function getByAlunoId(input) {
  const alunoId = id(input.params.alunoId);
  try {
    if (!(await usuarioRepository.buscarUsuarioPorId(alunoId)))
      throw new ServiceError(404, { error: "Aluno não encontrado" });
    return await turmaRepository.listarPorAluno(alunoId);
  } catch (error) {
    fail(error, "Erro ao buscar turmas do aluno");
  }
}
