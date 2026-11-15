import { jest } from "@jest/globals";
import { ServiceError } from "../../src/services/ServiceError.js";

const usuarioRepository = { buscarUsuarioPorId: jest.fn() };
const jogoRepository = {
  criar: jest.fn(),
  listarDoProfessor: jest.fn(),
  buscarDoProfessor: jest.fn(),
  atualizar: jest.fn(),
  buscarDoProfessorComPartidas: jest.fn(),
  deletar: jest.fn(),
  buscarPorId: jest.fn(),
};

jest.unstable_mockModule("../../src/repositories/usuarioRepository.js", () => ({
  default: usuarioRepository,
}));
jest.unstable_mockModule("../../src/repositories/jogoRepository.js", () => ({
  default: jogoRepository,
}));

const { criarJogo, listarJogos } = await import(
  "../../src/services/jogoService.js"
);

describe("jogoService", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test("rejeita jogo sem palavras", async () => {
    await expect(
      criarJogo({
        usuario: { id: 3 },
        body: { titulo: "Jogo", tema: "Animais", palavras: [] },
      }),
    ).rejects.toMatchObject({
      statusCode: 400,
      body: {
        error: "Título, tema e pelo menos uma palavra são obrigatórios",
      },
    });
    expect(usuarioRepository.buscarUsuarioPorId).not.toHaveBeenCalled();
  });

  test("cria jogo válido para professor", async () => {
    usuarioRepository.buscarUsuarioPorId.mockResolvedValue({ role: "PROFESSOR" });
    jogoRepository.criar.mockResolvedValue({ id: 20, titulo: "Jogo" });

    await expect(
      criarJogo({
        usuario: { id: 3 },
        body: {
          titulo: "Jogo",
          tema: "Animais",
          palavras: [
            {
              palavra: "GATO",
              linhaInicio: 0,
              colunaInicio: 0,
              linhaFim: 0,
              colunaFim: 3,
            },
          ],
        },
      }),
    ).resolves.toEqual({
      success: true,
      message: "Jogo criado com sucesso",
      jogo: { id: 20, titulo: "Jogo" },
    });
    expect(jogoRepository.criar).toHaveBeenCalledTimes(1);
  });

  test("lista jogos preservando o filtro ativo", async () => {
    jogoRepository.listarDoProfessor.mockResolvedValue([{ id: 1 }]);

    await expect(
      listarJogos({ usuario: { id: 3 }, query: { ativo: "true" } }),
    ).resolves.toEqual({ success: true, jogos: [{ id: 1 }] });
    expect(jogoRepository.listarDoProfessor).toHaveBeenCalledWith(3, true);
  });

  test("preserva ServiceError ao listar jogos", async () => {
    const error = new ServiceError(503, { error: "Indisponível" });
    jogoRepository.listarDoProfessor.mockRejectedValue(error);

    await expect(
      listarJogos({ usuario: { id: 3 }, query: {} }),
    ).rejects.toBe(error);
  });

  test("rejeita dimensões fora do intervalo permitido", async () => {
    await expect(
      criarJogo({
        usuario: { id: 3 },
        body: {
          titulo: "Jogo",
          tema: "Animais",
          largura: 31,
          palavras: [{ palavra: "GATO", linhaInicio: 0, colunaInicio: 0, linhaFim: 0, colunaFim: 3 }],
        },
      }),
    ).rejects.toMatchObject({
      statusCode: 400,
      body: { error: "Largura e altura devem estar entre 5 e 30" },
    });
  });

  test("rejeita palavra com coordenadas fora do tabuleiro", async () => {
    await expect(
      criarJogo({
        usuario: { id: 3 },
        body: {
          titulo: "Jogo",
          tema: "Animais",
          palavras: [{ palavra: "GATO", linhaInicio: -1, colunaInicio: 0, linhaFim: -1, colunaFim: 2 }],
        },
      }),
    ).rejects.toMatchObject({
      statusCode: 400,
      body: { error: expect.stringContaining("coordenadas fora dos limites") },
    });
  });

  test("rejeita palavra com comprimento incompatível", async () => {
    await expect(
      criarJogo({
        usuario: { id: 3 },
        body: {
          titulo: "Jogo",
          tema: "Animais",
          palavras: [{ palavra: "GATO", linhaInicio: 0, colunaInicio: 0, linhaFim: 0, colunaFim: 2 }],
        },
      }),
    ).rejects.toMatchObject({
      statusCode: 400,
      body: { error: expect.stringContaining("comprimento") },
    });
  });

  test("rejeita direção que não é horizontal, vertical ou diagonal", async () => {
    await expect(
      criarJogo({
        usuario: { id: 3 },
        body: {
          titulo: "Jogo",
          tema: "Animais",
          palavras: [{ palavra: "GATO", linhaInicio: 0, colunaInicio: 0, linhaFim: 1, colunaFim: 3 }],
        },
      }),
    ).rejects.toMatchObject({
      statusCode: 400,
      body: { error: expect.stringContaining("direção inválida") },
    });
  });

  test("impede criação por usuário que não é professor", async () => {
    usuarioRepository.buscarUsuarioPorId.mockResolvedValue({ role: "ALUNO" });

    await expect(
      criarJogo({
        usuario: { id: 3 },
        body: {
          titulo: "Jogo",
          tema: "Animais",
          palavras: [{ palavra: "GATO", linhaInicio: 0, colunaInicio: 0, linhaFim: 0, colunaFim: 3 }],
        },
      }),
    ).rejects.toMatchObject({
      statusCode: 403,
      body: { error: "Apenas professores podem criar jogos" },
    });
  });

  test("retorna jogo do professor", async () => {
    jogoRepository.buscarDoProfessor.mockResolvedValue({ id: 20 });

    await expect(
      (await import("../../src/services/jogoService.js")).buscarJogo({
        usuario: { id: 3 },
        params: { id: "20" },
      }),
    ).resolves.toEqual({ success: true, jogo: { id: 20 } });
  });

  test("retorna 404 ao buscar jogo inexistente", async () => {
    jogoRepository.buscarDoProfessor.mockResolvedValue(null);

    const { buscarJogo } = await import("../../src/services/jogoService.js");
    await expect(
      buscarJogo({ usuario: { id: 3 }, params: { id: "20" } }),
    ).rejects.toMatchObject({
      statusCode: 404,
      body: { error: "Jogo não encontrado" },
    });
  });

  test("atualiza jogo existente", async () => {
    jogoRepository.buscarDoProfessor.mockResolvedValue({ id: 20 });
    jogoRepository.atualizar.mockResolvedValue({ id: 20, titulo: "Novo" });

    const { atualizarJogo } = await import("../../src/services/jogoService.js");
    await expect(
      atualizarJogo({
        usuario: { id: 3 },
        params: { id: "20" },
        body: { titulo: "Novo", ativo: true },
      }),
    ).resolves.toEqual({
      success: true,
      message: "Jogo atualizado com sucesso",
      jogo: { id: 20, titulo: "Novo" },
    });
  });

  test("não deleta jogo com partidas associadas", async () => {
    jogoRepository.buscarDoProfessorComPartidas.mockResolvedValue({
      partidas: [{ id: 1 }],
    });

    const { deletarJogo } = await import("../../src/services/jogoService.js");
    await expect(
      deletarJogo({ usuario: { id: 3 }, params: { id: "20" } }),
    ).rejects.toMatchObject({
      statusCode: 400,
      body: { error: expect.stringContaining("partidas associadas") },
    });
  });

  test("deleta jogo sem partidas associadas", async () => {
    jogoRepository.buscarDoProfessorComPartidas.mockResolvedValue({ partidas: [] });
    jogoRepository.deletar.mockResolvedValue(undefined);

    const { deletarJogo } = await import("../../src/services/jogoService.js");
    await expect(
      deletarJogo({ usuario: { id: 3 }, params: { id: "20" } }),
    ).resolves.toEqual({
      success: true,
      message: "Jogo deletado com sucesso",
    });
  });

  test("busca o tabuleiro de um jogo", async () => {
    jogoRepository.buscarPorId.mockResolvedValue({ id: 20, tabuleiro: [] });

    const { buscarTabuleiro } = await import("../../src/services/jogoService.js");
    await expect(
      buscarTabuleiro({ params: { id: "20" } }),
    ).resolves.toEqual({
      success: true,
      jogo: { id: 20, tabuleiro: [] },
    });
  });

  test("gera palavra em direção descendente e inversa", async () => {
    usuarioRepository.buscarUsuarioPorId.mockResolvedValue({ role: "PROFESSOR" });
    jogoRepository.criar.mockResolvedValue({ id: 21 });

    await expect(
      criarJogo({
        usuario: { id: 3 },
        body: {
          titulo: "Jogo",
          tema: "Animais",
          largura: 5,
          altura: 5,
          palavras: [
            {
              palavra: "GATO",
              linhaInicio: 3,
              colunaInicio: 3,
              linhaFim: 0,
              colunaFim: 0,
            },
          ],
        },
      }),
    ).resolves.toMatchObject({ success: true, jogo: { id: 21 } });
  });

  test("gera palavra vertical em direção positiva", async () => {
    usuarioRepository.buscarUsuarioPorId.mockResolvedValue({ role: "PROFESSOR" });
    jogoRepository.criar.mockResolvedValue({ id: 22 });

    await expect(
      criarJogo({
        usuario: { id: 3 },
        body: {
          titulo: "Jogo",
          tema: "Animais",
          largura: 5,
          altura: 5,
          palavras: [
            {
              palavra: "GATO",
              linhaInicio: 0,
              colunaInicio: 2,
              linhaFim: 3,
              colunaFim: 2,
            },
          ],
        },
      }),
    ).resolves.toMatchObject({ success: true, jogo: { id: 22 } });
  });

  test("ignora célula iterável extra fora do tabuleiro", async () => {
    usuarioRepository.buscarUsuarioPorId.mockResolvedValue({ role: "PROFESSOR" });
    jogoRepository.criar.mockResolvedValue({ id: 23 });
    const palavra = {
      length: 5,
      toUpperCase: () => "ABCDE",
      *[Symbol.iterator]() {
        yield* "ABCDEF";
      },
    };

    await expect(
      criarJogo({
        usuario: { id: 3 },
        body: {
          titulo: "Jogo",
          tema: "Animais",
          largura: 5,
          altura: 5,
          palavras: [
            {
              palavra,
              linhaInicio: 0,
              colunaInicio: 0,
              linhaFim: 0,
              colunaFim: 4,
            },
          ],
        },
      }),
    ).resolves.toMatchObject({ success: true, jogo: { id: 23 } });
  });

  test("converte falha ao criar jogo em erro 500", async () => {
    usuarioRepository.buscarUsuarioPorId.mockResolvedValue({ role: "PROFESSOR" });
    jogoRepository.criar.mockRejectedValue(new Error("database error"));

    await expect(
      criarJogo({
        usuario: { id: 3 },
        body: {
          titulo: "Jogo",
          tema: "Animais",
          palavras: [
            { palavra: "GATO", linhaInicio: 0, colunaInicio: 0, linhaFim: 0, colunaFim: 3 },
          ],
        },
      }),
    ).rejects.toMatchObject({
      statusCode: 500,
      body: { error: "Erro interno do servidor" },
    });
  });

  test("converte falha ao listar jogos em erro 500", async () => {
    jogoRepository.listarDoProfessor.mockRejectedValue(new Error("database error"));

    await expect(
      listarJogos({ usuario: { id: 3 }, query: {} }),
    ).rejects.toMatchObject({
      statusCode: 500,
      body: { error: "Erro interno do servidor" },
    });
  });

  test("converte falha ao buscar jogo em erro 500", async () => {
    jogoRepository.buscarDoProfessor.mockRejectedValue(new Error("database error"));
    const { buscarJogo } = await import("../../src/services/jogoService.js");

    await expect(
      buscarJogo({ usuario: { id: 3 }, params: { id: "20" } }),
    ).rejects.toMatchObject({
      statusCode: 500,
      body: { error: "Erro interno do servidor" },
    });
  });

  test("retorna 404 ao atualizar jogo inexistente", async () => {
    jogoRepository.buscarDoProfessor.mockResolvedValue(null);
    const { atualizarJogo } = await import("../../src/services/jogoService.js");

    await expect(
      atualizarJogo({
        usuario: { id: 3 },
        params: { id: "20" },
        body: {},
      }),
    ).rejects.toMatchObject({
      statusCode: 404,
      body: { error: "Jogo não encontrado" },
    });
  });

  test("converte falha ao atualizar jogo em erro 500", async () => {
    jogoRepository.buscarDoProfessor.mockResolvedValue({ id: 20 });
    jogoRepository.atualizar.mockRejectedValue(new Error("database error"));
    const { atualizarJogo } = await import("../../src/services/jogoService.js");

    await expect(
      atualizarJogo({
        usuario: { id: 3 },
        params: { id: "20" },
        body: {},
      }),
    ).rejects.toMatchObject({
      statusCode: 500,
      body: { error: "Erro interno do servidor" },
    });
  });

  test("retorna 404 ao deletar jogo inexistente", async () => {
    jogoRepository.buscarDoProfessorComPartidas.mockResolvedValue(null);
    const { deletarJogo } = await import("../../src/services/jogoService.js");

    await expect(
      deletarJogo({ usuario: { id: 3 }, params: { id: "20" } }),
    ).rejects.toMatchObject({
      statusCode: 404,
      body: { error: "Jogo não encontrado" },
    });
  });

  test("converte falha ao deletar jogo em erro 500", async () => {
    jogoRepository.buscarDoProfessorComPartidas.mockResolvedValue({ partidas: [] });
    jogoRepository.deletar.mockRejectedValue(new Error("database error"));
    const { deletarJogo } = await import("../../src/services/jogoService.js");

    await expect(
      deletarJogo({ usuario: { id: 3 }, params: { id: "20" } }),
    ).rejects.toMatchObject({
      statusCode: 500,
      body: { error: "Erro interno do servidor" },
    });
  });

  test("retorna 404 quando o tabuleiro não existe", async () => {
    jogoRepository.buscarPorId.mockResolvedValue(null);
    const { buscarTabuleiro } = await import("../../src/services/jogoService.js");

    await expect(
      buscarTabuleiro({ params: { id: "20" } }),
    ).rejects.toMatchObject({
      statusCode: 404,
      body: { error: "Jogo não encontrado" },
    });
  });

  test("converte falha ao buscar tabuleiro em erro 500", async () => {
    jogoRepository.buscarPorId.mockRejectedValue(new Error("database error"));
    const { buscarTabuleiro } = await import("../../src/services/jogoService.js");

    await expect(
      buscarTabuleiro({ params: { id: "20" } }),
    ).rejects.toMatchObject({
      statusCode: 500,
      body: { error: "Erro interno do servidor" },
    });
  });
});
