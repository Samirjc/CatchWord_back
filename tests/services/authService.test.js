import { jest } from "@jest/globals";

const usuarioRepository = {
  buscarUsuarioPorEmail: jest.fn(),
  atualizarUltimoAcesso: jest.fn(),
};
const bcrypt = { compare: jest.fn() };
const jwt = { sign: jest.fn() };

jest.unstable_mockModule("../../src/repositories/usuarioRepository.js", () => ({
  default: usuarioRepository,
}));
jest.unstable_mockModule("bcryptjs", () => ({ default: bcrypt }));
jest.unstable_mockModule("jsonwebtoken", () => ({ default: jwt }));

const { login } = await import("../../src/services/authService.js");

describe("authService", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jwt.sign.mockReturnValue("jwt-token");
  });

  test("valida campos obrigatórios", async () => {
    await expect(login({ body: { email: "", senha: "" } })).rejects.toMatchObject({
      statusCode: 400,
      body: { error: "Email e senha são obrigatórios" },
    });
    expect(usuarioRepository.buscarUsuarioPorEmail).not.toHaveBeenCalled();
  });

  test("autentica usuário e não retorna a senha", async () => {
    const usuario = {
      id: 4,
      email: "ana@example.com",
      senha: "hash",
      ativo: true,
      role: "PROFESSOR",
      escolaId: 2,
    };
    usuarioRepository.buscarUsuarioPorEmail.mockResolvedValue(usuario);
    bcrypt.compare.mockResolvedValue(true);
    usuarioRepository.atualizarUltimoAcesso.mockResolvedValue(undefined);

    await expect(
      login({ body: { email: usuario.email, senha: "segredo" } }),
    ).resolves.toEqual({
      message: "Login realizado com sucesso",
      usuario: expect.not.objectContaining({ senha: expect.anything() }),
      token: "jwt-token",
    });
    expect(jwt.sign).toHaveBeenCalledWith(
      { id: 4, email: usuario.email, role: "PROFESSOR", escolaId: 2 },
      expect.any(String),
      { expiresIn: "24h" },
    );
  });

  test("rejeita senha inválida", async () => {
    usuarioRepository.buscarUsuarioPorEmail.mockResolvedValue({
      id: 4,
      senha: "hash",
      ativo: true,
    });
    bcrypt.compare.mockResolvedValue(false);

    await expect(
      login({ body: { email: "ana@example.com", senha: "errada" } }),
    ).rejects.toMatchObject({
      statusCode: 401,
      body: { error: "Credenciais inválidas" },
    });
    expect(usuarioRepository.atualizarUltimoAcesso).not.toHaveBeenCalled();
  });

  test("rejeita email não cadastrado", async () => {
    usuarioRepository.buscarUsuarioPorEmail.mockResolvedValue(null);

    await expect(
      login({ body: { email: "inexistente@example.com", senha: "segredo" } }),
    ).rejects.toMatchObject({
      statusCode: 401,
      body: { error: "Credenciais inválidas" },
    });
    expect(bcrypt.compare).not.toHaveBeenCalled();
  });

  test("rejeita usuário com cadastro incompleto", async () => {
    usuarioRepository.buscarUsuarioPorEmail.mockResolvedValue({
      id: 4,
      ativo: false,
      senha: null,
    });

    await expect(
      login({ body: { email: "ana@example.com", senha: "segredo" } }),
    ).rejects.toMatchObject({
      statusCode: 401,
      body: {
        error:
          "Cadastro não completado. Verifique seu email para ativar sua conta.",
      },
    });
    expect(bcrypt.compare).not.toHaveBeenCalled();
  });

  test("converte falha inesperada do repository em erro 500", async () => {
    usuarioRepository.buscarUsuarioPorEmail.mockRejectedValue(
      new Error("database unavailable"),
    );

    await expect(
      login({ body: { email: "ana@example.com", senha: "segredo" } }),
    ).rejects.toMatchObject({
      statusCode: 500,
      body: { error: "Erro interno do servidor" },
    });
  });
});
