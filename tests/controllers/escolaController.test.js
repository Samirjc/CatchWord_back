import { jest } from "@jest/globals";
import {
  assertServiceError,
  assertSuccess,
  assertUnexpectedError,
} from "./controllerTestUtils.js";

const escolaService = {
  getAll: jest.fn(),
  getById: jest.fn(),
  create: jest.fn(),
};
jest.unstable_mockModule("../../src/services/escolaService.js", () => escolaService);

const escolaController = await import("../../src/controllers/escolaController.js");

describe("escolaController", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test.each([
    ["getAll", escolaController.getAll, escolaService.getAll, 200],
    ["getById", escolaController.getById, escolaService.getById, 200],
    ["create", escolaController.create, escolaService.create, 201],
  ])("%s retorna sucesso", async (_name, controller, serviceMethod, status) => {
    await assertSuccess(controller, serviceMethod, status);
  });

  test.each([
    ["getAll", escolaController.getAll, escolaService.getAll],
    ["getById", escolaController.getById, escolaService.getById],
    ["create", escolaController.create, escolaService.create],
  ])("%s converte erro inesperado em 500", async (_name, controller, serviceMethod) => {
    await assertUnexpectedError(controller, serviceMethod);
  });

  test.each([
    ["getAll", escolaController.getAll, escolaService.getAll],
    ["getById", escolaController.getById, escolaService.getById],
    ["create", escolaController.create, escolaService.create],
  ])("%s preserva o ServiceError", async (_name, controller, serviceMethod) => {
    await assertServiceError(controller, serviceMethod);
  });
});
