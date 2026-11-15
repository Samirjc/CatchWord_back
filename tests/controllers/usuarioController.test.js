import { jest } from "@jest/globals";
import {
  assertServiceError,
  assertSuccess,
  assertUnexpectedError,
} from "./controllerTestUtils.js";

const usuarioService = {
  criarUsuario: jest.fn(),
  listarUsuarios: jest.fn(),
  buscarUsuario: jest.fn(),
  atualizarUsuario: jest.fn(),
  deletarUsuario: jest.fn(),
  reenviarConvite: jest.fn(),
  completarCadastro: jest.fn(),
  verificarToken: jest.fn(),
  alterarSenha: jest.fn(),
};
jest.unstable_mockModule("../../src/services/usuarioService.js", () => usuarioService);

const usuarioController = await import("../../src/controllers/usuarioController.js");

describe("usuarioController", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  const cases = [
    ["criarUsuario", usuarioController.criarUsuario, usuarioService.criarUsuario, 201],
    ["listarUsuarios", usuarioController.listarUsuarios, usuarioService.listarUsuarios, 200],
    ["buscarUsuario", usuarioController.buscarUsuario, usuarioService.buscarUsuario, 200],
    ["atualizarUsuario", usuarioController.atualizarUsuario, usuarioService.atualizarUsuario, 200],
    ["deletarUsuario", usuarioController.deletarUsuario, usuarioService.deletarUsuario, 200],
    ["reenviarConvite", usuarioController.reenviarConvite, usuarioService.reenviarConvite, 200],
    ["completarCadastro", usuarioController.completarCadastro, usuarioService.completarCadastro, 200],
    ["verificarToken", usuarioController.verificarToken, usuarioService.verificarToken, 200],
    ["alterarSenha", usuarioController.alterarSenha, usuarioService.alterarSenha, 200],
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
