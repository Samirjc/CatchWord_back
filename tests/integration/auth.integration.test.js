import { jest } from "@jest/globals";
import request from "supertest";
import bcrypt from "bcryptjs";

const usuarioRepository = {
  buscarUsuarioPorEmail: jest.fn(),
  atualizarUltimoAcesso: jest.fn(),
};

jest.unstable_mockModule("../../src/repositories/usuarioRepository.js", () => ({
  default: usuarioRepository,
}));

const { default: app } = await import("../../src/app.js");

describe("Integração - /auth", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("POST /auth/login", () => {
    test("retorna 400 se email ou senha não forem fornecidos", async () => {
      const response = await request(app)
        .post("/auth/login")
        .send({ email: "teste@escola.com" });

      expect(response.status).toBe(400);
      expect(response.body).toEqual({
        error: "Email e senha são obrigatórios",
      });
    });

    test("retorna 401 se credenciais forem inválidas", async () => {
      usuarioRepository.buscarUsuarioPorEmail.mockResolvedValue(null);

      const response = await request(app)
        .post("/auth/login")
        .send({ email: "inexistente@escola.com", senha: "senha" });

      expect(response.status).toBe(401);
      expect(response.body).toEqual({
        error: "Credenciais inválidas",
      });
    });

    test("retorna 200 e token JWT em caso de sucesso", async () => {
      const hash = await bcrypt.hash("senha123", 10);
      usuarioRepository.buscarUsuarioPorEmail.mockResolvedValue({
        id: 1,
        nome: "Prof. Carlos",
        email: "carlos@escola.com",
        senha: hash,
        role: "PROFESSOR",
        escolaId: 10,
        ativo: true,
      });
      usuarioRepository.atualizarUltimoAcesso.mockResolvedValue({});

      const response = await request(app)
        .post("/auth/login")
        .send({ email: "carlos@escola.com", senha: "senha123" });

      expect(response.status).toBe(200);
      expect(response.body.message).toBe("Login realizado com sucesso");
      expect(response.body.token).toBeDefined();
      expect(response.body.usuario.email).toBe("carlos@escola.com");
      expect(response.body.usuario.senha).toBeUndefined();
    });
  });
});
