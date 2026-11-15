import { jest } from "@jest/globals";
import {
  assertServiceError,
  assertSuccess,
  assertUnexpectedError,
} from "./controllerTestUtils.js";

const jogoService = {
  criarJogo: jest.fn(),
  listarJogos: jest.fn(),
  buscarJogo: jest.fn(),
  atualizarJogo: jest.fn(),
  deletarJogo: jest.fn(),
  buscarTabuleiro: jest.fn(),
};
jest.unstable_mockModule("../../src/services/jogoService.js", () => jogoService);

const jogoController = await import("../../src/controllers/jogoController.js");

describe("jogoController", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  const cases = [
    ["criarJogo", jogoController.criarJogo, jogoService.criarJogo, 201],
    ["listarJogos", jogoController.listarJogos, jogoService.listarJogos, 200],
    ["buscarJogo", jogoController.buscarJogo, jogoService.buscarJogo, 200],
    ["atualizarJogo", jogoController.atualizarJogo, jogoService.atualizarJogo, 200],
    ["deletarJogo", jogoController.deletarJogo, jogoService.deletarJogo, 200],
    ["buscarTabuleiro", jogoController.buscarTabuleiro, jogoService.buscarTabuleiro, 200],
  ];

  test.each(cases)("%s retorna sucesso", async (_name, controller, serviceMethod, status) => {
    await assertSuccess(controller, serviceMethod, status);
  });

  test.each(cases)("%s converte erro inesperado em 500", async (_name, controller, serviceMethod) => {
    await assertUnexpectedError(controller, serviceMethod);
  });

  test.each(cases)("%s preserva o ServiceError", async (_name, controller, serviceMethod) => {
    await assertServiceError(controller, serviceMethod);
  });
});
