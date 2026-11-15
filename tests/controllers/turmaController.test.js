import { jest } from "@jest/globals";
import {
  assertServiceError,
  assertSuccess,
  assertUnexpectedError,
} from "./controllerTestUtils.js";

const turmaService = {
  getAll: jest.fn(),
  getById: jest.fn(),
  getByEscolaId: jest.fn(),
  create: jest.fn(),
  update: jest.fn(),
  remove: jest.fn(),
  atualizarProfessor: jest.fn(),
  removerProfessor: jest.fn(),
  adicionarAluno: jest.fn(),
  removerAluno: jest.fn(),
  getByProfessorId: jest.fn(),
  getByAlunoId: jest.fn(),
};
jest.unstable_mockModule("../../src/services/turmaService.js", () => turmaService);

const turmaController = await import("../../src/controllers/turmaController.js");

describe("turmaController", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  const cases = [
    ["getAll", turmaController.getAll, turmaService.getAll, 200],
    ["getById", turmaController.getById, turmaService.getById, 200],
    ["getByEscolaId", turmaController.getByEscolaId, turmaService.getByEscolaId, 200],
    ["create", turmaController.create, turmaService.create, 201],
    ["update", turmaController.update, turmaService.update, 200],
    ["remove", turmaController.remove, turmaService.remove, 200],
    ["atualizarProfessor", turmaController.atualizarProfessor, turmaService.atualizarProfessor, 200],
    ["removerProfessor", turmaController.removerProfessor, turmaService.removerProfessor, 200],
    ["adicionarAluno", turmaController.adicionarAluno, turmaService.adicionarAluno, 201],
    ["removerAluno", turmaController.removerAluno, turmaService.removerAluno, 200],
    ["getByProfessorId", turmaController.getByProfessorId, turmaService.getByProfessorId, 200],
    ["getByAlunoId", turmaController.getByAlunoId, turmaService.getByAlunoId, 200],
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
