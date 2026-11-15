import { jest } from "@jest/globals";
import {
  assertServiceError,
  assertSuccess,
  assertUnexpectedError,
} from "./controllerTestUtils.js";

const authService = { login: jest.fn() };
jest.unstable_mockModule("../../src/services/authService.js", () => authService);

const authController = await import("../../src/controllers/authController.js");

describe("authController", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test("login retorna 200", async () => {
    await assertSuccess(authController.login, authService.login, 200);
  });

  test("login converte erro inesperado em 500", async () => {
    await assertUnexpectedError(authController.login, authService.login);
  });

  test("login preserva o ServiceError", async () => {
    await assertServiceError(authController.login, authService.login);
  });
});
