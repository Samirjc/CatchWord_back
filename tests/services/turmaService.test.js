import { jest } from "@jest/globals";

const escolaRepository = { buscarPorId: jest.fn() };
const usuarioRepository = { buscarUsuarioPorId: jest.fn() };
const turmaRepository = {
  listarTodas: jest.fn(),
  buscarPorId: jest.fn(),
  listarPorEscola: jest.fn(),
  criar: jest.fn(),
  atualizar: jest.fn(),
  removerAlunos: jest.fn(),
  deletar: jest.fn(),
  buscarAluno: jest.fn(),
  adicionarAluno: jest.fn(),
  removerAluno: jest.fn(),
  listarPorProfessor: jest.fn(),
  listarPorAluno: jest.fn(),
};

jest.unstable_mockModule("../../src/repositories/escolaRepository.js", () => ({
  default: escolaRepository,
}));
jest.unstable_mockModule("../../src/repositories/usuarioRepository.js", () => ({
  default: usuarioRepository,
}));
jest.unstable_mockModule("../../src/repositories/turmaRepository.js", () => ({
  default: turmaRepository,
}));

const turmaService = await import("../../src/services/turmaService.js");

const expectServiceError = async (promise, statusCode, error) => {
  await expect(promise).rejects.toMatchObject({
    statusCode,
    body: { error },
  });
};

describe("turmaService", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test("lista turmas da escola do usuário", async () => {
    turmaRepository.listarTodas.mockResolvedValue([{ id: 1 }]);

    await expect(turmaService.getAll({ usuario: { escolaId: 2 } })).resolves.toEqual([
      { id: 1 },
    ]);
    expect(turmaRepository.listarTodas).toHaveBeenCalledWith(2);
  });

  test("converte falha ao listar turmas em erro 500", async () => {
    turmaRepository.listarTodas.mockRejectedValue(new Error("database"));
    await expectServiceError(
      turmaService.getAll({ usuario: { escolaId: 2 } }),
      500,
      "Erro ao buscar turmas",
    );
  });

  test("busca turma por id", async () => {
    turmaRepository.buscarPorId.mockResolvedValue({ id: 4 });
    await expect(
      turmaService.getById({ params: { id: "4" } }),
    ).resolves.toEqual({ id: 4 });
  });

  test("retorna 404 para turma inexistente", async () => {
    turmaRepository.buscarPorId.mockResolvedValue(null);
    await expectServiceError(
      turmaService.getById({ params: { id: "4" } }),
      404,
      "Turma não encontrada",
    );
  });

  test("busca turmas por escola", async () => {
    escolaRepository.buscarPorId.mockResolvedValue({ id: 2 });
    turmaRepository.listarPorEscola.mockResolvedValue([{ id: 4 }]);

    await expect(
      turmaService.getByEscolaId({ params: { escolaId: "2" } }),
    ).resolves.toEqual([{ id: 4 }]);
  });

  test("retorna 404 para escola inexistente", async () => {
    escolaRepository.buscarPorId.mockResolvedValue(null);
    await expectServiceError(
      turmaService.getByEscolaId({ params: { escolaId: "2" } }),
      404,
      "Escola não encontrada",
    );
  });

  test("valida campos obrigatórios ao criar turma", async () => {
    await expectServiceError(
      turmaService.create({ body: { codigo: "A" } }),
      400,
      "Campos obrigatórios: codigo, disciplina, escolaId",
    );
  });

  test("cria turma", async () => {
    escolaRepository.buscarPorId.mockResolvedValue({ id: 2 });
    turmaRepository.criar.mockResolvedValue({ id: 4 });

    await expect(
      turmaService.create({
        body: { codigo: "A", disciplina: "Português", escolaId: 2 },
      }),
    ).resolves.toEqual({ id: 4 });
  });

  test("converte conflitos ao criar turma", async () => {
    escolaRepository.buscarPorId.mockResolvedValue({ id: 2 });
    turmaRepository.criar.mockRejectedValueOnce({ code: "P2002" });
    await expectServiceError(
      turmaService.create({
        body: { codigo: "A", disciplina: "Português", escolaId: 2 },
      }),
      400,
      "Já existe uma turma com este código",
    );

    turmaRepository.criar.mockRejectedValueOnce({ code: "P2003" });
    await expectServiceError(
      turmaService.create({
        body: { codigo: "A", disciplina: "Português", escolaId: 2 },
      }),
      400,
      "Escola não encontrada",
    );
  });

  test("retorna 404 quando escola não existe ao criar turma", async () => {
    escolaRepository.buscarPorId.mockResolvedValue(null);

    await expectServiceError(
      turmaService.create({
        body: { codigo: "A", disciplina: "Português", escolaId: 2 },
      }),
      404,
      "Escola não encontrada",
    );
  });

  test("converte falha inesperada ao criar turma", async () => {
    escolaRepository.buscarPorId.mockResolvedValue({ id: 2 });
    turmaRepository.criar.mockRejectedValue(new Error("database"));

    await expectServiceError(
      turmaService.create({
        body: { codigo: "A", disciplina: "Português", escolaId: 2 },
      }),
      500,
      "Erro ao criar turma",
    );
  });

  test("atualiza turma", async () => {
    turmaRepository.buscarPorId.mockResolvedValue({ id: 4 });
    turmaRepository.atualizar.mockResolvedValue({ id: 4, codigo: "B" });

    await expect(
      turmaService.update({
        params: { id: "4" },
        body: { codigo: "B", disciplina: "História" },
      }),
    ).resolves.toEqual({ id: 4, codigo: "B" });
  });

  test("retorna 404 e trata conflito ao atualizar turma", async () => {
    turmaRepository.buscarPorId.mockResolvedValueOnce(null);
    await expectServiceError(
      turmaService.update({ params: { id: "4" }, body: {} }),
      404,
      "Turma não encontrada",
    );

    turmaRepository.buscarPorId.mockResolvedValue({ id: 4 });
    turmaRepository.atualizar.mockRejectedValue({ code: "P2002" });
    await expectServiceError(
      turmaService.update({ params: { id: "4" }, body: {} }),
      400,
      "Já existe uma turma com este código",
    );
  });

  test("converte falha inesperada ao atualizar turma", async () => {
    turmaRepository.buscarPorId.mockResolvedValue({ id: 4 });
    turmaRepository.atualizar.mockRejectedValue(new Error("database"));

    await expectServiceError(
      turmaService.update({ params: { id: "4" }, body: {} }),
      500,
      "Erro ao atualizar turma",
    );
  });

  test("remove turma e seus alunos", async () => {
    turmaRepository.buscarPorId.mockResolvedValue({ id: 4 });

    await expect(
      turmaService.remove({ params: { id: "4" } }),
    ).resolves.toEqual({ message: "Turma excluída com sucesso" });
    expect(turmaRepository.removerAlunos).toHaveBeenCalledWith(4);
    expect(turmaRepository.deletar).toHaveBeenCalledWith(4);
  });

  test("retorna erro ao remover turma inexistente ou com falha", async () => {
    turmaRepository.buscarPorId.mockResolvedValue(null);
    await expectServiceError(
      turmaService.remove({ params: { id: "4" } }),
      404,
      "Turma não encontrada",
    );

    turmaRepository.buscarPorId.mockResolvedValue({ id: 4 });
    turmaRepository.removerAlunos.mockRejectedValue(new Error("database"));
    await expectServiceError(
      turmaService.remove({ params: { id: "4" } }),
      500,
      "Erro ao excluir turma",
    );
  });

  test("atualiza professor da turma", async () => {
    turmaRepository.buscarPorId.mockResolvedValue({ id: 4 });
    usuarioRepository.buscarUsuarioPorId.mockResolvedValue({
      id: 8,
      role: "PROFESSOR",
    });
    turmaRepository.atualizar.mockResolvedValue({ id: 4, professorId: 8 });

    await expect(
      turmaService.atualizarProfessor({
        params: { id: "4" },
        body: { professorId: 8 },
      }),
    ).resolves.toEqual({
      message: "Professor atualizado com sucesso",
      turma: { id: 4, professorId: 8 },
    });
  });

  test("valida professor da turma", async () => {
    await expectServiceError(
      turmaService.atualizarProfessor({ params: { id: "4" }, body: {} }),
      400,
      "Campo obrigatório: professorId",
    );

    turmaRepository.buscarPorId.mockResolvedValue(null);
    await expectServiceError(
      turmaService.atualizarProfessor({
        params: { id: "4" },
        body: { professorId: 8 },
      }),
      404,
      "Turma não encontrada",
    );

    turmaRepository.buscarPorId.mockResolvedValue({ id: 4 });
    usuarioRepository.buscarUsuarioPorId.mockResolvedValue(null);
    await expectServiceError(
      turmaService.atualizarProfessor({
        params: { id: "4" },
        body: { professorId: 8 },
      }),
      404,
      "Professor não encontrado",
    );

    usuarioRepository.buscarUsuarioPorId.mockResolvedValue({ role: "ALUNO" });
    await expectServiceError(
      turmaService.atualizarProfessor({
        params: { id: "4" },
        body: { professorId: 8 },
      }),
      400,
      "O usuário informado não é um professor",
    );
  });

  test("remove professor da turma", async () => {
    turmaRepository.buscarPorId.mockResolvedValue({ id: 4, professorId: 8 });
    turmaRepository.atualizar.mockResolvedValue({ id: 4, professorId: null });

    await expect(
      turmaService.removerProfessor({ params: { id: "4" } }),
    ).resolves.toEqual({
      message: "Professor removido da turma com sucesso",
      turma: { id: 4, professorId: null },
    });
  });

  test("valida remoção de professor", async () => {
    turmaRepository.buscarPorId.mockResolvedValue(null);
    await expectServiceError(
      turmaService.removerProfessor({ params: { id: "4" } }),
      404,
      "Turma não encontrada",
    );

    turmaRepository.buscarPorId.mockResolvedValue({ id: 4, professorId: null });
    await expectServiceError(
      turmaService.removerProfessor({ params: { id: "4" } }),
      400,
      "A turma não possui professor vinculado",
    );
  });

  test("adiciona aluno à turma", async () => {
    turmaRepository.buscarPorId.mockResolvedValue({ id: 4 });
    usuarioRepository.buscarUsuarioPorId.mockResolvedValue({
      id: 9,
      role: "ALUNO",
    });
    turmaRepository.buscarAluno.mockResolvedValue(null);
    turmaRepository.adicionarAluno.mockResolvedValue({ alunoId: 9 });

    await expect(
      turmaService.adicionarAluno({
        params: { id: "4" },
        body: { alunoId: 9 },
      }),
    ).resolves.toEqual({
      message: "Aluno adicionado com sucesso",
      turmaAluno: { alunoId: 9 },
    });
  });

  test("valida adição de aluno", async () => {
    await expectServiceError(
      turmaService.adicionarAluno({ params: { id: "4" }, body: {} }),
      400,
      "Campo obrigatório: alunoId",
    );

    turmaRepository.buscarPorId.mockResolvedValue(null);
    await expectServiceError(
      turmaService.adicionarAluno({
        params: { id: "4" },
        body: { alunoId: 9 },
      }),
      404,
      "Turma não encontrada",
    );

    turmaRepository.buscarPorId.mockResolvedValue({ id: 4 });
    usuarioRepository.buscarUsuarioPorId.mockResolvedValue(null);
    await expectServiceError(
      turmaService.adicionarAluno({
        params: { id: "4" },
        body: { alunoId: 9 },
      }),
      404,
      "Aluno não encontrado",
    );

    usuarioRepository.buscarUsuarioPorId.mockResolvedValue({ role: "PROFESSOR" });
    await expectServiceError(
      turmaService.adicionarAluno({
        params: { id: "4" },
        body: { alunoId: 9 },
      }),
      400,
      "O usuário informado não é um aluno",
    );

    usuarioRepository.buscarUsuarioPorId.mockResolvedValue({ role: "ALUNO" });
    turmaRepository.buscarAluno.mockResolvedValue({ alunoId: 9 });
    await expectServiceError(
      turmaService.adicionarAluno({
        params: { id: "4" },
        body: { alunoId: 9 },
      }),
      400,
      "Aluno já está matriculado nesta turma",
    );
  });

  test("remove aluno da turma", async () => {
    turmaRepository.buscarAluno.mockResolvedValue({ alunoId: 9 });

    await expect(
      turmaService.removerAluno({ params: { id: "4", alunoId: "9" } }),
    ).resolves.toEqual({ message: "Aluno removido da turma com sucesso" });
  });

  test("retorna 404 ao remover aluno não matriculado", async () => {
    turmaRepository.buscarAluno.mockResolvedValue(null);
    await expectServiceError(
      turmaService.removerAluno({ params: { id: "4", alunoId: "9" } }),
      404,
      "Aluno não está matriculado nesta turma",
    );
  });

  test("lista turmas por professor e aluno", async () => {
    usuarioRepository.buscarUsuarioPorId.mockResolvedValue({ id: 8 });
    turmaRepository.listarPorProfessor.mockResolvedValue([{ id: 4 }]);
    turmaRepository.listarPorAluno.mockResolvedValue([{ id: 5 }]);

    await expect(
      turmaService.getByProfessorId({ params: { professorId: "8" } }),
    ).resolves.toEqual([{ id: 4 }]);
    await expect(
      turmaService.getByAlunoId({ params: { alunoId: "9" } }),
    ).resolves.toEqual([{ id: 5 }]);
  });

  test("retorna 404 para professor ou aluno inexistente", async () => {
    usuarioRepository.buscarUsuarioPorId.mockResolvedValue(null);

    await expectServiceError(
      turmaService.getByProfessorId({ params: { professorId: "8" } }),
      404,
      "Professor não encontrado",
    );
    await expectServiceError(
      turmaService.getByAlunoId({ params: { alunoId: "9" } }),
      404,
      "Aluno não encontrado",
    );
  });
});
