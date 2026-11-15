import { jest } from "@jest/globals";
import {
  assertServiceError,
  assertSuccess,
  assertUnexpectedError,
  request,
  response,
} from "./controllerTestUtils.js";

const partidaService = {
  criarPartida: jest.fn(),
  listarPartidasPorTurma: jest.fn(),
  buscarPartidaPorId: jest.fn(),
  atualizarPartida: jest.fn(),
  excluirPartida: jest.fn(),
  registrarEstatistica: jest.fn(),
  buscarEstatisticasPartida: jest.fn(),
  buscarMinhaEstatistica: jest.fn(),
};
jest.unstable_mockModule("../../src/services/partidaService.js", () => partidaService);

const partidaController = await import("../../src/controllers/partidaController.js");

describe("partidaController", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  const cases = [
    ["criarPartida", partidaController.criarPartida, partidaService.criarPartida, 201],
    [
      "listarPartidasPorTurma",
      partidaController.listarPartidasPorTurma,
      partidaService.listarPartidasPorTurma,
      200,
    ],
    ["buscarPartidaPorId", partidaController.buscarPartidaPorId, partidaService.buscarPartidaPorId, 200],
    ["atualizarPartida", partidaController.atualizarPartida, partidaService.atualizarPartida, 200],
    ["excluirPartida", partidaController.excluirPartida, partidaService.excluirPartida, 200],
    ["registrarEstatistica", partidaController.registrarEstatistica, partidaService.registrarEstatistica, 200],
    [
      "buscarEstatisticasPartida",
      partidaController.buscarEstatisticasPartida,
      partidaService.buscarEstatisticasPartida,
      200,
    ],
    [
      "buscarMinhaEstatistica",
      partidaController.buscarMinhaEstatistica,
      partidaService.buscarMinhaEstatistica,
      200,
    ],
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

  test("registrarEstatistica retorna 201 e remove o envelope interno", async () => {
    partidaService.registrarEstatistica.mockResolvedValue({
      statusCode: 201,
      body: { id: 10 },
    });
    const res = response();

    await partidaController.registrarEstatistica(request, res);

    expect(res.status).toHaveBeenCalledWith(201);
    expect(res.json).toHaveBeenCalledWith({ id: 10 });
  });

  test("registrarEstatistica retorna 200 para resultado comum", async () => {
    const resultado = { id: 10, pontuacao: 80 };
    partidaService.registrarEstatistica.mockResolvedValue(resultado);
    const res = response();

    await partidaController.registrarEstatistica(request, res);

    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith(resultado);
  });

  test("registrarEstatistica retorna 200 quando status 201 não possui body", async () => {
    const resultado = { statusCode: 201 };
    partidaService.registrarEstatistica.mockResolvedValue(resultado);
    const res = response();

    await partidaController.registrarEstatistica(request, res);

    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith(resultado);
  });

  test("registrarEstatistica retorna 200 quando o resultado é nulo", async () => {
    partidaService.registrarEstatistica.mockResolvedValue(null);
    const res = response();

    await partidaController.registrarEstatistica(request, res);

    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith(null);
  });
});
