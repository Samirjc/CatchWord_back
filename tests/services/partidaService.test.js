import { jest } from "@jest/globals";

const jogoRepository = { buscarJogoPorId: jest.fn() };
const turmaRepository = { buscarTurmaPorId: jest.fn() };
const partidaRepository = {
  criarPartida: jest.fn(),
  buscarPartidaPorId: jest.fn(),
  buscarPartidaComAlunos: jest.fn(),
  buscarEstatistica: jest.fn(),
  criarEstatistica: jest.fn(),
  listarPartidasPorTurma: jest.fn(),
  atualizarPartida: jest.fn(),
  contarEstatisticas: jest.fn(),
  deletarPartida: jest.fn(),
  atualizarEstatistica: jest.fn(),
  listarEstatisticasPorPartida: jest.fn(),
};

jest.unstable_mockModule("../../src/repositories/jogoRepository.js", () => ({
  default: jogoRepository,
}));
jest.unstable_mockModule("../../src/repositories/turmaRepository.js", () => ({
  default: turmaRepository,
}));
jest.unstable_mockModule("../../src/repositories/partidaRepository.js", () => ({
  default: partidaRepository,
}));

const {
  criarPartida,
  buscarPartidaPorId,
  registrarEstatistica,
} = await import("../../src/services/partidaService.js");

describe("partidaService", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test("cria partida quando jogo e turma pertencem ao professor", async () => {
    jogoRepository.buscarJogoPorId.mockResolvedValue({ id: 8, professorId: 3 });
    turmaRepository.buscarTurmaPorId.mockResolvedValue({
      id: 9,
      professorId: 3,
    });
    partidaRepository.criarPartida.mockResolvedValue({ id: 10 });

    await expect(
      criarPartida({
        usuario: { id: 3 },
        body: {
          nome: "Partida 1",
          jogoId: 8,
          turmaId: 9,
          inicio: "2026-01-01T10:00:00.000Z",
        },
      }),
    ).resolves.toEqual({ id: 10 });
    expect(partidaRepository.criarPartida).toHaveBeenCalledWith(
      expect.objectContaining({ status: "CRIADA", nome: "Partida 1" }),
    );
  });

  test("bloqueia partida de jogo de outro professor", async () => {
    jogoRepository.buscarJogoPorId.mockResolvedValue({ professorId: 99 });

    await expect(
      criarPartida({
        usuario: { id: 3 },
        body: { jogoId: 8, turmaId: 9, nome: "Partida" },
      }),
    ).rejects.toMatchObject({
      statusCode: 403,
      body: { error: "Você não tem permissão para usar este jogo" },
    });
    expect(turmaRepository.buscarTurmaPorId).not.toHaveBeenCalled();
  });

  test("bloqueia acesso a partida ainda não iniciada", async () => {
    partidaRepository.buscarPartidaPorId.mockResolvedValue({
      inicio: new Date(Date.now() + 60_000),
      fim: null,
    });

    await expect(
      buscarPartidaPorId({ params: { id: "10" } }),
    ).rejects.toMatchObject({
      statusCode: 403,
      body: { code: "PARTIDA_NAO_INICIADA" },
    });
  });

  test("cria estatística e sinaliza status 201", async () => {
    partidaRepository.buscarPartidaComAlunos.mockResolvedValue({
      turma: { alunos: [{ alunoId: 7 }] },
    });
    partidaRepository.buscarEstatistica.mockResolvedValue(null);
    partidaRepository.criarEstatistica.mockResolvedValue({ id: 12 });

    await expect(
      registrarEstatistica({
        usuario: { id: 7 },
        params: { partidaId: "10" },
        body: {
          pontuacao: 80,
          palavrasAchadas: 5,
          inicio: "2026-01-01T10:00:00.000Z",
          fim: "2026-01-01T10:10:00.000Z",
        },
      }),
    ).resolves.toEqual({ statusCode: 201, body: { id: 12 } });
  });

  test("retorna erro quando o jogo não existe", async () => {
    jogoRepository.buscarJogoPorId.mockResolvedValue(null);

    await expect(
      criarPartida({
        usuario: { id: 3 },
        body: { jogoId: 8, turmaId: 9, nome: "Partida" },
      }),
    ).rejects.toMatchObject({
      statusCode: 404,
      body: { error: "Jogo não encontrado" },
    });
  });

  test("retorna erro quando a turma não existe", async () => {
    jogoRepository.buscarJogoPorId.mockResolvedValue({ professorId: 3 });
    turmaRepository.buscarTurmaPorId.mockResolvedValue(null);

    await expect(
      criarPartida({
        usuario: { id: 3 },
        body: { jogoId: 8, turmaId: 9, nome: "Partida" },
      }),
    ).rejects.toMatchObject({
      statusCode: 404,
      body: { error: "Turma não encontrada" },
    });
  });

  test("lista partidas por turma", async () => {
    partidaRepository.listarPartidasPorTurma.mockResolvedValue([{ id: 10 }]);

    const { listarPartidasPorTurma } = await import(
      "../../src/services/partidaService.js"
    );
    await expect(
      listarPartidasPorTurma({ params: { turmaId: "9" } }),
    ).resolves.toEqual([{ id: 10 }]);
    expect(partidaRepository.listarPartidasPorTurma).toHaveBeenCalledWith(9);
  });

  test("retorna erro quando a partida não existe", async () => {
    partidaRepository.buscarPartidaPorId.mockResolvedValue(null);

    await expect(
      buscarPartidaPorId({ params: { id: "10" } }),
    ).rejects.toMatchObject({
      statusCode: 404,
      body: { error: "Partida não encontrada" },
    });
  });

  test("bloqueia partida encerrada", async () => {
    partidaRepository.buscarPartidaPorId.mockResolvedValue({
      inicio: null,
      fim: new Date(Date.now() - 60_000),
    });

    await expect(
      buscarPartidaPorId({ params: { id: "10" } }),
    ).rejects.toMatchObject({
      statusCode: 403,
      body: { code: "PARTIDA_ENCERRADA" },
    });
  });

  test("atualiza uma partida", async () => {
    partidaRepository.atualizarPartida.mockResolvedValue({ id: 10, status: "ATIVA" });

    const { atualizarPartida } = await import(
      "../../src/services/partidaService.js"
    );
    await expect(
      atualizarPartida({
        params: { id: "10" },
        body: { nome: "Nova", status: "ATIVA" },
      }),
    ).resolves.toEqual({ id: 10, status: "ATIVA" });
    expect(partidaRepository.atualizarPartida).toHaveBeenCalledWith(
      10,
      expect.objectContaining({ nome: "Nova", status: "ATIVA" }),
    );
  });

  test("converte datas informadas ao criar e atualizar partida", async () => {
    jogoRepository.buscarJogoPorId.mockResolvedValue({ professorId: 3 });
    turmaRepository.buscarTurmaPorId.mockResolvedValue({ professorId: 3 });
    partidaRepository.criarPartida.mockResolvedValue({ id: 11 });
    partidaRepository.atualizarPartida.mockResolvedValue({ id: 11 });
    const { atualizarPartida } = await import(
      "../../src/services/partidaService.js"
    );

    await criarPartida({
      usuario: { id: 3 },
      body: {
        nome: "Partida 2",
        jogoId: 8,
        turmaId: 9,
        inicio: "2026-01-01T10:00:00.000Z",
        fim: "2026-01-01T11:00:00.000Z",
      },
    });
    await atualizarPartida({
      params: { id: "11" },
      body: {
        nome: "Partida 2",
        inicio: "2026-01-01T10:00:00.000Z",
        fim: "2026-01-01T11:00:00.000Z",
      },
    });

    expect(partidaRepository.criarPartida).toHaveBeenCalledWith(
      expect.objectContaining({ inicio: expect.any(Date), fim: expect.any(Date) }),
    );
    expect(partidaRepository.atualizarPartida).toHaveBeenCalledWith(
      11,
      expect.objectContaining({ inicio: expect.any(Date), fim: expect.any(Date) }),
    );
  });

  test("usa valores nulos ou indefinidos quando as datas não são informadas", async () => {
    jogoRepository.buscarJogoPorId.mockResolvedValue({ professorId: 3 });
    turmaRepository.buscarTurmaPorId.mockResolvedValue({ professorId: 3 });
    partidaRepository.criarPartida.mockResolvedValue({ id: 12 });
    partidaRepository.atualizarPartida.mockResolvedValue({ id: 12 });
    const { atualizarPartida } = await import(
      "../../src/services/partidaService.js"
    );

    await criarPartida({
      usuario: { id: 3 },
      body: { nome: "Partida 3", jogoId: 8, turmaId: 9 },
    });
    await atualizarPartida({ params: { id: "12" }, body: { nome: "Partida 3" } });

    expect(partidaRepository.criarPartida).toHaveBeenCalledWith(
      expect.objectContaining({ inicio: null, fim: null }),
    );
    expect(partidaRepository.atualizarPartida).toHaveBeenCalledWith(
      12,
      expect.objectContaining({ inicio: undefined, fim: undefined }),
    );
  });

  test("não exclui partida que possui estatísticas", async () => {
    partidaRepository.contarEstatisticas.mockResolvedValue(1);

    const { excluirPartida } = await import(
      "../../src/services/partidaService.js"
    );
    await expect(
      excluirPartida({ params: { id: "10" } }),
    ).rejects.toMatchObject({
      statusCode: 400,
      body: { error: expect.stringContaining("já foi jogada") },
    });
    expect(partidaRepository.deletarPartida).not.toHaveBeenCalled();
  });

  test("exclui partida sem estatísticas", async () => {
    partidaRepository.contarEstatisticas.mockResolvedValue(0);
    partidaRepository.deletarPartida.mockResolvedValue(undefined);

    const { excluirPartida } = await import(
      "../../src/services/partidaService.js"
    );
    await expect(
      excluirPartida({ params: { id: "10" } }),
    ).resolves.toEqual({ message: "Partida excluída com sucesso" });
  });

  test("rejeita estatística de aluno não matriculado", async () => {
    partidaRepository.buscarPartidaComAlunos.mockResolvedValue({
      turma: { alunos: [{ alunoId: 99 }] },
    });

    await expect(
      registrarEstatistica({
        usuario: { id: 7 },
        params: { partidaId: "10" },
        body: { pontuacao: 80, palavrasAchadas: 5, inicio: "2026-01-01", fim: "2026-01-02" },
      }),
    ).rejects.toMatchObject({
      statusCode: 403,
      body: { error: "Você não está matriculado nesta turma" },
    });
  });

  test("atualiza estatística quando a nova pontuação é maior", async () => {
    partidaRepository.buscarPartidaComAlunos.mockResolvedValue({
      turma: { alunos: [{ alunoId: 7 }] },
    });
    partidaRepository.buscarEstatistica.mockResolvedValue({ id: 12, pontuacao: 50 });
    partidaRepository.atualizarEstatistica.mockResolvedValue({ id: 12, pontuacao: 80 });

    await expect(
      registrarEstatistica({
        usuario: { id: 7 },
        params: { partidaId: "10" },
        body: { pontuacao: 80, palavrasAchadas: 5, inicio: "2026-01-01", fim: "2026-01-02" },
      }),
    ).resolves.toEqual({ id: 12, pontuacao: 80 });
  });

  test("mantém estatística quando a nova pontuação não é maior", async () => {
    const estatistica = { id: 12, pontuacao: 80 };
    partidaRepository.buscarPartidaComAlunos.mockResolvedValue({
      turma: { alunos: [{ alunoId: 7 }] },
    });
    partidaRepository.buscarEstatistica.mockResolvedValue(estatistica);

    await expect(
      registrarEstatistica({
        usuario: { id: 7 },
        params: { partidaId: "10" },
        body: { pontuacao: 70, palavrasAchadas: 4, inicio: "2026-01-01", fim: "2026-01-02" },
      }),
    ).resolves.toBe(estatistica);
    expect(partidaRepository.atualizarEstatistica).not.toHaveBeenCalled();
  });

  test("retorna erro quando o professor não possui a turma", async () => {
    jogoRepository.buscarJogoPorId.mockResolvedValue({ professorId: 3 });
    turmaRepository.buscarTurmaPorId.mockResolvedValue({ professorId: 99 });

    await expect(
      criarPartida({
        usuario: { id: 3 },
        body: { jogoId: 8, turmaId: 9, nome: "Partida" },
      }),
    ).rejects.toMatchObject({
      statusCode: 403,
      body: { error: "Você não é professor desta turma" },
    });
  });

  test("converte falha ao criar partida em erro 500", async () => {
    jogoRepository.buscarJogoPorId.mockResolvedValue({ professorId: 3 });
    turmaRepository.buscarTurmaPorId.mockResolvedValue({ professorId: 3 });
    partidaRepository.criarPartida.mockRejectedValue(new Error("database error"));

    await expect(
      criarPartida({
        usuario: { id: 3 },
        body: { jogoId: 8, turmaId: 9, nome: "Partida" },
      }),
    ).rejects.toMatchObject({
      statusCode: 500,
      body: { error: "Erro ao criar partida" },
    });
  });

  test("retorna erro 500 ao listar partidas quando o repository falha", async () => {
    partidaRepository.listarPartidasPorTurma.mockRejectedValue(new Error("database error"));
    const { listarPartidasPorTurma } = await import(
      "../../src/services/partidaService.js"
    );

    await expect(
      listarPartidasPorTurma({ params: { turmaId: "9" } }),
    ).rejects.toMatchObject({
      statusCode: 500,
      body: { error: "Erro ao listar partidas" },
    });
  });

  test("retorna a partida quando ela está disponível", async () => {
    const partida = { id: 10, inicio: null, fim: null };
    partidaRepository.buscarPartidaPorId.mockResolvedValue(partida);

    await expect(
      buscarPartidaPorId({ params: { id: "10" } }),
    ).resolves.toBe(partida);
  });

  test("converte falha ao buscar partida em erro 500", async () => {
    partidaRepository.buscarPartidaPorId.mockRejectedValue(new Error("database error"));

    await expect(
      buscarPartidaPorId({ params: { id: "10" } }),
    ).rejects.toMatchObject({
      statusCode: 500,
      body: { error: "Erro ao buscar partida" },
    });
  });

  test("converte falha ao atualizar partida em erro 500", async () => {
    partidaRepository.atualizarPartida.mockRejectedValue(new Error("database error"));
    const { atualizarPartida } = await import(
      "../../src/services/partidaService.js"
    );

    await expect(
      atualizarPartida({ params: { id: "10" }, body: {} }),
    ).rejects.toMatchObject({
      statusCode: 500,
      body: { error: "Erro ao atualizar partida" },
    });
  });

  test("converte falha ao excluir partida em erro 500", async () => {
    partidaRepository.contarEstatisticas.mockRejectedValue(new Error("database error"));
    const { excluirPartida } = await import(
      "../../src/services/partidaService.js"
    );

    await expect(
      excluirPartida({ params: { id: "10" } }),
    ).rejects.toMatchObject({
      statusCode: 500,
      body: { error: "Erro ao excluir partida" },
    });
  });

  test("retorna erro quando a partida da estatística não existe", async () => {
    partidaRepository.buscarPartidaComAlunos.mockResolvedValue(null);

    await expect(
      registrarEstatistica({
        usuario: { id: 7 },
        params: { partidaId: "10" },
        body: { pontuacao: 80, palavrasAchadas: 5, inicio: "2026-01-01", fim: "2026-01-02" },
      }),
    ).rejects.toMatchObject({
      statusCode: 404,
      body: { error: "Partida não encontrada" },
    });
  });

  test("converte falha ao registrar estatística em erro 500", async () => {
    partidaRepository.buscarPartidaComAlunos.mockRejectedValue(new Error("database error"));

    await expect(
      registrarEstatistica({
        usuario: { id: 7 },
        params: { partidaId: "10" },
        body: { pontuacao: 80, palavrasAchadas: 5, inicio: "2026-01-01", fim: "2026-01-02" },
      }),
    ).rejects.toMatchObject({
      statusCode: 500,
      body: { error: "Erro ao registrar estatística" },
    });
  });

  test("lista estatísticas da partida", async () => {
    partidaRepository.listarEstatisticasPorPartida.mockResolvedValue([{ id: 12 }]);
    const { buscarEstatisticasPartida } = await import(
      "../../src/services/partidaService.js"
    );

    await expect(
      buscarEstatisticasPartida({ params: { partidaId: "10" } }),
    ).resolves.toEqual([{ id: 12 }]);
  });

  test("converte falha ao listar estatísticas em erro 500", async () => {
    partidaRepository.listarEstatisticasPorPartida.mockRejectedValue(new Error("database error"));
    const { buscarEstatisticasPartida } = await import(
      "../../src/services/partidaService.js"
    );

    await expect(
      buscarEstatisticasPartida({ params: { partidaId: "10" } }),
    ).rejects.toMatchObject({
      statusCode: 500,
      body: { error: "Erro ao buscar estatísticas" },
    });
  });

  test("busca a estatística do aluno", async () => {
    partidaRepository.buscarEstatistica.mockResolvedValue({ id: 12 });
    const { buscarMinhaEstatistica } = await import(
      "../../src/services/partidaService.js"
    );

    await expect(
      buscarMinhaEstatistica({
        usuario: { id: 7 },
        params: { partidaId: "10" },
      }),
    ).resolves.toEqual({ id: 12 });
  });

  test("converte falha ao buscar estatística em erro 500", async () => {
    partidaRepository.buscarEstatistica.mockRejectedValue(new Error("database error"));
    const { buscarMinhaEstatistica } = await import(
      "../../src/services/partidaService.js"
    );

    await expect(
      buscarMinhaEstatistica({
        usuario: { id: 7 },
        params: { partidaId: "10" },
      }),
    ).rejects.toMatchObject({
      statusCode: 500,
      body: { error: "Erro ao buscar estatística" },
    });
  });
});
