import { jest } from "@jest/globals";
import request from "supertest";
import jwt from "jsonwebtoken";

const turmaRepository = {
  buscarPorCodigo: jest.fn(),
  criar: jest.fn(),
  listarTodas: jest.fn(),
  listarPorEscola: jest.fn(),
  buscarPorId: jest.fn(),
};

const escolaRepository = {
  buscarPorId: jest.fn(),
};

const usuarioRepository = {
  buscarUsuarioPorId: jest.fn(),
};

jest.unstable_mockModule("../../src/repositories/turmaRepository.js", () => ({
  default: turmaRepository,
}));

jest.unstable_mockModule("../../src/repositories/escolaRepository.js", () => ({
  default: escolaRepository,
}));

jest.unstable_mockModule("../../src/repositories/usuarioRepository.js", () => ({
  default: usuarioRepository,
}));

const { default: app } = await import("../../src/app.js");

const JWT_SECRET = process.env.JWT_SECRET || "sua_chave_secreta_aqui";

describe("Integração - /turma (Rotas Protegidas)", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  const tokenValido = jwt.sign(
    { id: 1, email: "coord@escola.com", role: "COORDENADOR", escolaId: 10 },
    JWT_SECRET,
    { expiresIn: "1h" }
  );

  test("retorna 401 ao acessar sem token", async () => {
    const response = await request(app).get("/turma");
    expect(response.status).toBe(401);
    expect(response.body).toEqual({ error: "Token não fornecido" });
  });

  test("retorna 401 ao acessar com token inválido", async () => {
    const response = await request(app)
      .get("/turma")
      .set("Authorization", "Bearer token_invalido_123");
    expect(response.status).toBe(401);
    expect(response.body).toEqual({ error: "Token inválido" });
  });

  test("retorna 200 ao listar turmas com token válido", async () => {
    turmaRepository.listarTodas.mockResolvedValue([
      { id: 1, codigo: "TURMA-101", disciplina: "Português", escolaId: 10 },
    ]);

    const response = await request(app)
      .get("/turma")
      .set("Authorization", `Bearer ${tokenValido}`);

    expect(response.status).toBe(200);
    expect(response.body).toHaveLength(1);
    expect(response.body[0].codigo).toBe("TURMA-101");
  });

  test("retorna 201 ao criar turma com coordenador", async () => {
    escolaRepository.buscarPorId.mockResolvedValue({ id: 10, nome: "Escola ABC" });
    turmaRepository.criar.mockResolvedValue({
      id: 2,
      codigo: "TURMA-202",
      disciplina: "Matemática",
      escolaId: 10,
    });

    const response = await request(app)
      .post("/turma")
      .set("Authorization", `Bearer ${tokenValido}`)
      .send({ codigo: "TURMA-202", disciplina: "Matemática", escolaId: 10 });

    expect(response.status).toBe(201);
    expect(response.body.codigo).toBe("TURMA-202");
  });
});
