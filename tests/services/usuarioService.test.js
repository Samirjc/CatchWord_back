import { jest } from "@jest/globals";
import { ServiceError } from "../../src/services/ServiceError.js";

const usuarioRepository = {
  buscarUsuarioPorEmail: jest.fn(),
  criarUsuarioConvite: jest.fn(),
  listarUsuariosDaEscola: jest.fn(),
  buscarPorIdNaEscola: jest.fn(),
  atualizarDados: jest.fn(),
  deletarPorId: jest.fn(),
  atualizarConvite: jest.fn(),
  buscarPorToken: jest.fn(),
  definirSenhaEAtivar: jest.fn(),
  buscarPorTokenComEscola: jest.fn(),
  buscarPorId: jest.fn(),
  atualizarSenha: jest.fn(),
};

const bcrypt = {
  hash: jest.fn(),
  compare: jest.fn(),
};

const enviarEmailConvite = jest.fn();
const enviarEmailReenvioConvite = jest.fn();

jest.unstable_mockModule("../../src/repositories/usuarioRepository.js", () => ({
  default: usuarioRepository,
}));
jest.unstable_mockModule("bcryptjs", () => ({ default: bcrypt }));
jest.unstable_mockModule("../../src/services/emailService.js", () => ({
  enviarEmailConvite,
  enviarEmailReenvioConvite,
}));

const service = await import("../../src/services/usuarioService.js");

const coordenador = { id: 1, escolaId: 10 };
const validCreate = {
  body: {
    nome: "Professor",
    email: "professor@example.com",
    role: "PROFESSOR",
    cpf: "123",
    matricula: "M1",
  },
  usuario: coordenador,
};

const expectServiceError = async (promise, statusCode, error) => {
  await expect(promise).rejects.toMatchObject({
    statusCode,
    body: { error },
  });
};

describe("usuarioService", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test("valida dados obrigatórios ao criar usuário", async () => {
    await expectServiceError(
      service.criarUsuario({ body: {}, usuario: coordenador }),
      400,
      "Nome, email e role são obrigatórios",
    );
  });

  test("rejeita role inválida", async () => {
    await expectServiceError(
      service.criarUsuario({
        body: { ...validCreate.body, role: "COORDENADOR" },
        usuario: coordenador,
      }),
      400,
      "Apenas professores e alunos podem ser criados",
    );
  });

  test("rejeita email já cadastrado", async () => {
    usuarioRepository.buscarUsuarioPorEmail.mockResolvedValue({ id: 2 });

    await expectServiceError(
      service.criarUsuario(validCreate),
      400,
      "Este email já está cadastrado",
    );
  });

  test("rejeita criação em outra escola", async () => {
    usuarioRepository.buscarUsuarioPorEmail.mockResolvedValue(null);

    await expectServiceError(
      service.criarUsuario({
        ...validCreate,
        body: { ...validCreate.body, escolaId: 20 },
      }),
      403,
      "Você não tem permissão para criar usuários em outra escola",
    );
  });

  test("cria professor e envia convite", async () => {
    usuarioRepository.buscarUsuarioPorEmail.mockResolvedValue(null);
    usuarioRepository.criarUsuarioConvite.mockResolvedValue({ id: 2 });
    enviarEmailConvite.mockResolvedValue(undefined);

    await expect(service.criarUsuario(validCreate)).resolves.toEqual({
      message:
        "Usuário criado com sucesso. Um email foi enviado para completar o cadastro.",
      usuario: { id: 2 },
    });
    expect(usuarioRepository.criarUsuarioConvite).toHaveBeenCalledWith(
      expect.objectContaining({
        escolaId: 10,
        ativo: false,
        tokenConvite: expect.any(String),
        tokenExpiracao: expect.any(Date),
      }),
    );
    expect(enviarEmailConvite).toHaveBeenCalledWith(
      "professor@example.com",
      "Professor",
      expect.any(String),
      "PROFESSOR",
    );
  });

  test("mantém criação quando envio de convite falha", async () => {
    usuarioRepository.buscarUsuarioPorEmail.mockResolvedValue(null);
    usuarioRepository.criarUsuarioConvite.mockResolvedValue({ id: 3 });
    enviarEmailConvite.mockRejectedValue(new Error("SMTP"));

    await expect(service.criarUsuario(validCreate)).resolves.toMatchObject({
      usuario: { id: 3 },
    });
  });

  test("converte falha ao criar usuário em erro 500", async () => {
    usuarioRepository.buscarUsuarioPorEmail.mockRejectedValue(new Error("database"));

    await expectServiceError(
      service.criarUsuario(validCreate),
      500,
      "Erro interno do servidor",
    );
  });

  test("lista usuários com filtros", async () => {
    usuarioRepository.listarUsuariosDaEscola.mockResolvedValue([{ id: 2 }]);

    await expect(
      service.listarUsuarios({
        usuario: coordenador,
        query: { role: "ALUNO", ativo: "true" },
      }),
    ).resolves.toEqual([{ id: 2 }]);
    expect(usuarioRepository.listarUsuariosDaEscola).toHaveBeenCalledWith(
      10,
      "ALUNO",
      true,
    );
  });

  test("lista usuários sem filtro de ativo", async () => {
    usuarioRepository.listarUsuariosDaEscola.mockResolvedValue([]);

    await expect(
      service.listarUsuarios({ usuario: coordenador, query: {} }),
    ).resolves.toEqual([]);
    expect(usuarioRepository.listarUsuariosDaEscola).toHaveBeenCalledWith(
      10,
      undefined,
      undefined,
    );
  });

  test("converte falha ao listar usuários em erro 500", async () => {
    usuarioRepository.listarUsuariosDaEscola.mockRejectedValue(new Error("database"));

    await expectServiceError(
      service.listarUsuarios({ usuario: coordenador, query: {} }),
      500,
      "Erro interno do servidor",
    );
  });

  test("preserva ServiceError ao listar usuários", async () => {
    const error = new ServiceError(503, { error: "Indisponível" });
    usuarioRepository.listarUsuariosDaEscola.mockRejectedValue(error);

    await expect(
      service.listarUsuarios({ usuario: coordenador, query: {} }),
    ).rejects.toBe(error);
  });

  test("busca usuário da escola", async () => {
    usuarioRepository.buscarPorIdNaEscola.mockResolvedValue({ id: 2 });

    await expect(
      service.buscarUsuario({ usuario: coordenador, params: { id: "2" } }),
    ).resolves.toEqual({ id: 2 });
  });

  test("retorna 404 ao buscar usuário inexistente", async () => {
    usuarioRepository.buscarPorIdNaEscola.mockResolvedValue(null);

    await expectServiceError(
      service.buscarUsuario({ usuario: coordenador, params: { id: "2" } }),
      404,
      "Usuário não encontrado",
    );
  });

  test("converte falha ao buscar usuário em erro 500", async () => {
    usuarioRepository.buscarPorIdNaEscola.mockRejectedValue(new Error("database"));

    await expectServiceError(
      service.buscarUsuario({ usuario: coordenador, params: { id: "2" } }),
      500,
      "Erro interno do servidor",
    );
  });

  test("atualiza usuário", async () => {
    usuarioRepository.buscarPorIdNaEscola.mockResolvedValue({
      id: 2,
      role: "ALUNO",
    });
    usuarioRepository.atualizarDados.mockResolvedValue({ id: 2, nome: "Novo" });

    await expect(
      service.atualizarUsuario({
        usuario: coordenador,
        params: { id: "2" },
        body: { nome: "Novo", cpf: "456", matricula: "M2" },
      }),
    ).resolves.toEqual({
      message: "Usuário atualizado com sucesso",
      usuario: { id: 2, nome: "Novo" },
    });
  });

  test("impede atualizar usuário inexistente ou coordenador", async () => {
    usuarioRepository.buscarPorIdNaEscola.mockResolvedValue(null);
    await expectServiceError(
      service.atualizarUsuario({
        usuario: coordenador,
        params: { id: "2" },
        body: {},
      }),
      404,
      "Usuário não encontrado",
    );

    usuarioRepository.buscarPorIdNaEscola.mockResolvedValue({
      id: 2,
      role: "COORDENADOR",
    });
    await expectServiceError(
      service.atualizarUsuario({
        usuario: coordenador,
        params: { id: "2" },
        body: {},
      }),
      403,
      "Não é permitido alterar coordenadores por esta rota",
    );
  });

  test("converte falha ao atualizar usuário em erro 500", async () => {
    usuarioRepository.buscarPorIdNaEscola.mockResolvedValue({ id: 2, role: "ALUNO" });
    usuarioRepository.atualizarDados.mockRejectedValue(new Error("database"));

    await expectServiceError(
      service.atualizarUsuario({
        usuario: coordenador,
        params: { id: "2" },
        body: {},
      }),
      500,
      "Erro interno do servidor",
    );
  });

  test("deleta usuário", async () => {
    usuarioRepository.buscarPorIdNaEscola.mockResolvedValue({
      id: 2,
      role: "ALUNO",
    });

    await expect(
      service.deletarUsuario({
        usuario: coordenador,
        params: { id: "2" },
      }),
    ).resolves.toEqual({ message: "Usuário deletado com sucesso" });
    expect(usuarioRepository.deletarPorId).toHaveBeenCalledWith(2);
  });

  test("impede deletar usuário inexistente, coordenador ou próprio", async () => {
    usuarioRepository.buscarPorIdNaEscola.mockResolvedValue(null);
    await expectServiceError(
      service.deletarUsuario({ usuario: coordenador, params: { id: "2" } }),
      404,
      "Usuário não encontrado",
    );

    usuarioRepository.buscarPorIdNaEscola.mockResolvedValue({
      id: 2,
      role: "COORDENADOR",
    });
    await expectServiceError(
      service.deletarUsuario({ usuario: coordenador, params: { id: "2" } }),
      403,
      "Não é permitido deletar coordenadores",
    );

    usuarioRepository.buscarPorIdNaEscola.mockResolvedValue({
      id: 1,
      role: "PROFESSOR",
    });
    await expectServiceError(
      service.deletarUsuario({ usuario: coordenador, params: { id: "1" } }),
      403,
      "Não é permitido deletar seu próprio usuário",
    );
  });

  test("converte falha ao deletar usuário em erro 500", async () => {
    usuarioRepository.buscarPorIdNaEscola.mockResolvedValue({
      id: 2,
      role: "ALUNO",
    });
    usuarioRepository.deletarPorId.mockRejectedValue(new Error("database"));

    await expectServiceError(
      service.deletarUsuario({ usuario: coordenador, params: { id: "2" } }),
      500,
      "Erro interno do servidor",
    );
  });

  test("reenvia convite", async () => {
    usuarioRepository.buscarPorIdNaEscola.mockResolvedValue({
      id: 2,
      nome: "Aluno",
      email: "aluno@example.com",
      role: "ALUNO",
      ativo: false,
    });
    usuarioRepository.atualizarConvite.mockResolvedValue(undefined);
    enviarEmailReenvioConvite.mockResolvedValue(undefined);

    await expect(
      service.reenviarConvite({ usuario: coordenador, params: { id: "2" } }),
    ).resolves.toEqual({ message: "Convite reenviado com sucesso" });
  });

  test("valida reenvio de convite", async () => {
    usuarioRepository.buscarPorIdNaEscola.mockResolvedValue(null);
    await expectServiceError(
      service.reenviarConvite({ usuario: coordenador, params: { id: "2" } }),
      404,
      "Usuário não encontrado",
    );

    usuarioRepository.buscarPorIdNaEscola.mockResolvedValue({ ativo: true });
    await expectServiceError(
      service.reenviarConvite({ usuario: coordenador, params: { id: "2" } }),
      400,
      "Este usuário já completou o cadastro",
    );
  });

  test("converte falha ao reenviar convite em erro 500", async () => {
    usuarioRepository.buscarPorIdNaEscola.mockResolvedValue({
      id: 2,
      nome: "Aluno",
      email: "aluno@example.com",
      role: "ALUNO",
      ativo: false,
    });
    enviarEmailReenvioConvite.mockRejectedValue(new Error("SMTP"));

    await expectServiceError(
      service.reenviarConvite({ usuario: coordenador, params: { id: "2" } }),
      500,
      "Erro interno do servidor",
    );
  });

  test("valida conclusão de cadastro", async () => {
    await expectServiceError(
      service.completarCadastro({ body: {} }),
      400,
      "Token e senha são obrigatórios",
    );
    await expectServiceError(
      service.completarCadastro({ body: { token: "t", senha: "123" } }),
      400,
      "A senha deve ter pelo menos 6 caracteres",
    );
  });

  test("rejeita token inválido ou expirado", async () => {
    usuarioRepository.buscarPorToken.mockResolvedValue(null);
    await expectServiceError(
      service.completarCadastro({ body: { token: "t", senha: "123456" } }),
      400,
      "Token inválido",
    );

    usuarioRepository.buscarPorToken.mockResolvedValue({
      id: 2,
      tokenExpiracao: new Date(Date.now() - 1000),
    });
    await expectServiceError(
      service.completarCadastro({ body: { token: "t", senha: "123456" } }),
      400,
      "Token expirado. Solicite um novo convite ao coordenador.",
    );
  });

  test("completa cadastro", async () => {
    usuarioRepository.buscarPorToken.mockResolvedValue({
      id: 2,
      tokenExpiracao: new Date(Date.now() + 60_000),
    });
    bcrypt.hash.mockResolvedValue("hash");

    await expect(
      service.completarCadastro({ body: { token: "t", senha: "123456" } }),
    ).resolves.toEqual({
      message: "Cadastro completado com sucesso. Você já pode fazer login.",
    });
    expect(usuarioRepository.definirSenhaEAtivar).toHaveBeenCalledWith(2, "hash");
  });

  test("converte falha ao completar cadastro em erro 500", async () => {
    usuarioRepository.buscarPorToken.mockRejectedValue(new Error("database"));

    await expectServiceError(
      service.completarCadastro({ body: { token: "t", senha: "123456" } }),
      500,
      "Erro interno do servidor",
    );
  });

  test("verifica token válido", async () => {
    usuarioRepository.buscarPorTokenComEscola.mockResolvedValue({
      nome: "Ana",
      email: "ana@example.com",
      role: "ALUNO",
      escola: { nome: "Escola" },
      tokenExpiracao: new Date(Date.now() + 60_000),
    });

    await expect(
      service.verificarToken({ params: { token: "t" } }),
    ).resolves.toEqual({
      valid: true,
      usuario: {
        nome: "Ana",
        email: "ana@example.com",
        role: "ALUNO",
        escola: "Escola",
      },
    });
  });

  test("rejeita token inválido ou expirado na verificação", async () => {
    usuarioRepository.buscarPorTokenComEscola.mockResolvedValue(null);
    await expectServiceError(
      service.verificarToken({ params: { token: "t" } }),
      400,
      "Token inválido",
    );

    usuarioRepository.buscarPorTokenComEscola.mockResolvedValue({
      tokenExpiracao: new Date(Date.now() - 1000),
    });
    await expectServiceError(
      service.verificarToken({ params: { token: "t" } }),
      400,
      "Token expirado",
    );
  });

  test("converte falha ao verificar token em erro 500", async () => {
    usuarioRepository.buscarPorTokenComEscola.mockRejectedValue(new Error("database"));

    await expectServiceError(
      service.verificarToken({ params: { token: "t" } }),
      500,
      "Erro interno do servidor",
    );
  });

  test("valida alteração de senha", async () => {
    await expectServiceError(
      service.alterarSenha({ usuario: { id: 2 }, body: {} }),
      400,
      "Senha atual e nova senha são obrigatórias",
    );

    usuarioRepository.buscarPorId.mockResolvedValue(null);
    await expectServiceError(
      service.alterarSenha({
        usuario: { id: 2 },
        body: { senhaAtual: "old", novaSenha: "new" },
      }),
      404,
      "Usuário não encontrado",
    );
  });

  test("rejeita senha atual incorreta", async () => {
    usuarioRepository.buscarPorId.mockResolvedValue({ id: 2, senha: "hash" });
    bcrypt.compare.mockResolvedValue(false);

    await expectServiceError(
      service.alterarSenha({
        usuario: { id: 2 },
        body: { senhaAtual: "old", novaSenha: "new" },
      }),
      401,
      "Senha atual incorreta",
    );
  });

  test("altera senha", async () => {
    usuarioRepository.buscarPorId.mockResolvedValue({ id: 2, senha: "hash" });
    bcrypt.compare.mockResolvedValue(true);
    bcrypt.hash.mockResolvedValue("new-hash");

    await expect(
      service.alterarSenha({
        usuario: { id: 2 },
        body: { senhaAtual: "old", novaSenha: "new" },
      }),
    ).resolves.toEqual({ message: "Senha alterada com sucesso" });
    expect(usuarioRepository.atualizarSenha).toHaveBeenCalledWith(2, "new-hash");
  });

  test("converte falha ao alterar senha em erro 500", async () => {
    usuarioRepository.buscarPorId.mockRejectedValue(new Error("database"));

    await expectServiceError(
      service.alterarSenha({
        usuario: { id: 2 },
        body: { senhaAtual: "old", novaSenha: "new" },
      }),
      500,
      "Erro interno do servidor",
    );
  });
});
