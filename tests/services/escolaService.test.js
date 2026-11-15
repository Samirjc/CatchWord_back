import { jest } from "@jest/globals";
import { ServiceError } from "../../src/services/ServiceError.js";

const escolaRepository = {
  listarTodas: jest.fn(),
  buscarPorId: jest.fn(),
  criarComEnderecoECoordenador: jest.fn(),
};

const bcrypt = {
  hash: jest.fn(),
};

jest.unstable_mockModule("../../src/repositories/escolaRepository.js", () => ({
  default: escolaRepository,
}));
jest.unstable_mockModule("bcryptjs", () => ({ default: bcrypt }));

const { create, getAll, getById } = await import(
  "../../src/services/escolaService.js"
);

describe("escolaService", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test("lista todas as escolas", async () => {
    escolaRepository.listarTodas.mockResolvedValue([{ id: 1, nome: "Escola" }]);

    await expect(getAll({})).resolves.toEqual([{ id: 1, nome: "Escola" }]);
    expect(escolaRepository.listarTodas).toHaveBeenCalledTimes(1);
  });

  test("converte falha ao listar escolas em erro 500", async () => {
    escolaRepository.listarTodas.mockRejectedValue(new Error("database error"));

    await expect(getAll({})).rejects.toMatchObject({
      statusCode: 500,
      body: { error: "Erro ao buscar escolas" },
    });
  });

  test("retorna erro 404 quando a escola não existe", async () => {
    escolaRepository.buscarPorId.mockResolvedValue(null);

    await expect(getById({ params: { id: "7" } })).rejects.toMatchObject({
      statusCode: 404,
      body: { error: "Escola não encontrada" },
    });
    expect(escolaRepository.buscarPorId).toHaveBeenCalledWith(7);
  });

  test("retorna escola existente", async () => {
    const escola = { id: 7, nome: "Escola" };
    escolaRepository.buscarPorId.mockResolvedValue(escola);

    await expect(getById({ params: { id: "7" } })).resolves.toEqual(escola);
  });

  test("converte falha ao buscar escola em erro 500", async () => {
    escolaRepository.buscarPorId.mockRejectedValue(new Error("database error"));

    await expect(getById({ params: { id: "7" } })).rejects.toMatchObject({
      statusCode: 500,
      body: { error: "Erro ao buscar escola" },
    });
  });

  test("cria escola usando a senha criptografada", async () => {
    bcrypt.hash.mockResolvedValue("hash-da-senha");
    escolaRepository.criarComEnderecoECoordenador.mockResolvedValue({
      escola: { id: 1 },
    });
    const input = {
      body: {
        escola: { nome: "Escola", cnpj: "123" },
        endereco: {
          cep: "01000-000",
          cidade: "São Paulo",
          bairro: "Centro",
          logradouro: "Rua A",
          numero: "10",
        },
        coordenador: {
          nome: "Ana",
          email: "ana@example.com",
          cpf: "123",
          senha: "segredo",
        },
      },
    };

    await expect(create(input)).resolves.toEqual({ escola: { id: 1 } });
    expect(bcrypt.hash).toHaveBeenCalledWith("segredo", 10);
    expect(escolaRepository.criarComEnderecoECoordenador).toHaveBeenCalledWith(
      expect.objectContaining({
        coordenador: expect.objectContaining({ senha: "hash-da-senha" }),
      }),
    );
  });

  test("converte conflito de CNPJ em erro 409", async () => {
    bcrypt.hash.mockResolvedValue("hash");
    escolaRepository.criarComEnderecoECoordenador.mockRejectedValue({
      code: "P2002",
      meta: { target: ["cnpj"] },
    });

    const input = {
      body: {
        escola: { nome: "Escola", cnpj: "123" },
        endereco: {
          cep: "01000-000",
          cidade: "São Paulo",
          bairro: "Centro",
          logradouro: "Rua A",
          numero: "10",
        },
        coordenador: {
          nome: "Ana",
          email: "ana@example.com",
          cpf: "123",
          senha: "segredo",
        },
      },
    };

    await expect(create(input)).rejects.toMatchObject({
      statusCode: 409,
      body: { error: "Já existe uma escola com este CNPJ" },
    });
  });

  test("valida os campos obrigatórios antes de persistir", async () => {
    await expect(create({ body: {} })).rejects.toMatchObject({
      statusCode: 400,
      body: { error: "Campos obrigatórios não informados" },
    });
    expect(bcrypt.hash).not.toHaveBeenCalled();
  });

  test("converte email duplicado em erro 409", async () => {
    bcrypt.hash.mockResolvedValue("hash");
    escolaRepository.criarComEnderecoECoordenador.mockRejectedValue({
      code: "P2002",
      meta: { target: ["email"] },
    });

    await expect(create({
      body: {
        escola: { nome: "Escola", cnpj: "123" },
        endereco: {
          cep: "01000-000",
          cidade: "São Paulo",
          bairro: "Centro",
          logradouro: "Rua A",
          numero: "10",
        },
        coordenador: {
          nome: "Ana",
          email: "ana@example.com",
          cpf: "123",
          senha: "segredo",
        },
      },
    })).rejects.toMatchObject({
      statusCode: 409,
      body: { error: "Já existe um usuário com este email" },
    });
  });

  test("preserva ServiceError ao listar escolas", async () => {
    const error = new ServiceError(503, { error: "Indisponível" });
    escolaRepository.listarTodas.mockRejectedValue(error);

    await expect(getAll({})).rejects.toBe(error);
  });

  test("trata conflito de campo único desconhecido", async () => {
    bcrypt.hash.mockResolvedValue("hash");
    escolaRepository.criarComEnderecoECoordenador.mockRejectedValue({
      code: "P2002",
      meta: { target: ["outroCampo"] },
    });

    await expect(create({
      body: {
        escola: { nome: "Escola", cnpj: "123" },
        endereco: {
          cep: "01000-000",
          cidade: "São Paulo",
          bairro: "Centro",
          logradouro: "Rua A",
          numero: "10",
        },
        coordenador: {
          nome: "Ana",
          email: "ana@example.com",
          cpf: "123",
          senha: "segredo",
        },
      },
    })).rejects.toMatchObject({
      statusCode: 409,
      body: { error: "Violação de campo único" },
    });
  });

  test("preserva ServiceError ao criar escola", async () => {
    bcrypt.hash.mockResolvedValue("hash");
    const error = new ServiceError(422, { error: "Dados inválidos" });
    escolaRepository.criarComEnderecoECoordenador.mockRejectedValue(error);

    await expect(create({
      body: {
        escola: { nome: "Escola", cnpj: "123" },
        endereco: {
          cep: "01000-000",
          cidade: "São Paulo",
          bairro: "Centro",
          logradouro: "Rua A",
          numero: "10",
        },
        coordenador: {
          nome: "Ana",
          email: "ana@example.com",
          cpf: "123",
          senha: "segredo",
        },
      },
    })).rejects.toBe(error);
  });

  test("converte falha inesperada ao criar escola em erro 500", async () => {
    bcrypt.hash.mockResolvedValue("hash");
    escolaRepository.criarComEnderecoECoordenador.mockRejectedValue(
      new Error("database error"),
    );

    await expect(create({
      body: {
        escola: { nome: "Escola", cnpj: "123" },
        endereco: {
          cep: "01000-000",
          cidade: "São Paulo",
          bairro: "Centro",
          logradouro: "Rua A",
          numero: "10",
        },
        coordenador: {
          nome: "Ana",
          email: "ana@example.com",
          cpf: "123",
          senha: "segredo",
        },
      },
    })).rejects.toMatchObject({
      statusCode: 500,
      body: { error: "Erro ao criar escola, endereço e coordenador" },
    });
  });
});
