import { ServiceError } from "./ServiceError.js";
import escolaRepository from "../repositories/escolaRepository.js";
import bcrypt from "bcryptjs";

export async function getAll(input) {
  try {
    const escolas = await escolaRepository.listarTodas();
    return escolas;
  } catch (error) {
    if (error instanceof ServiceError) throw error;
    console.error("Erro ao buscar escolas:", error);
    throw new ServiceError(500, { error: "Erro ao buscar escolas" });
  }
}

export async function getById(input) {
  const { id } = input.params;

  try {
    const escola = await escolaRepository.buscarPorId(Number.parseInt(id));

    if (escola) {
      return escola;
    } else {
      throw new ServiceError(404, { error: "Escola não encontrada" });
    }
  } catch (error) {
    if (error instanceof ServiceError) throw error;
    console.error("Erro ao buscar escola:", error);
    throw new ServiceError(500, { error: "Erro ao buscar escola" });
  }
}

export async function create(input) {
  const { escola, endereco, coordenador } = input.body;

  console.log("Dados recebidos:", { escola, endereco, coordenador });

  if (
    !escola?.nome ||
    !escola?.cnpj ||
    !endereco?.cep ||
    !endereco?.cidade ||
    !endereco?.bairro ||
    !endereco?.logradouro ||
    !endereco?.numero ||
    !coordenador?.nome ||
    !coordenador?.email ||
    !coordenador?.cpf ||
    !coordenador?.senha
  ) {
    throw new ServiceError(400, {
      error: "Campos obrigatórios não informados",
    });
  }

  try {
    const senhaHash = await bcrypt.hash(coordenador.senha, 10);
    const result = await escolaRepository.criarComEnderecoECoordenador({
      endereco,
      escola,
      coordenador: {
        nome: coordenador.nome,
        email: coordenador.email,
        cpf: coordenador.cpf,
        senha: senhaHash,
      },
    });

    return result;
  } catch (error) {
    if (error instanceof ServiceError) throw error;
    console.error("Erro detalhado ao criar escola:", error);
    console.error("Stack trace:", error.stack);

    if (error.code === "P2002") {
      const campo = error.meta?.target?.[0];

      let mensagemErro;
      if (campo === "cnpj") {
        mensagemErro = "Já existe uma escola com este CNPJ";
      } else if (campo === "email") {
        mensagemErro = "Já existe um usuário com este email";
      } else {
        mensagemErro = "Violação de campo único";
      }

      throw new ServiceError(409, {
        error: mensagemErro,
      });
    }

    console.error("Erro ao criar escola completa:", error);
    throw new ServiceError(500, {
      error: "Erro ao criar escola, endereço e coordenador",
    });
  }
}
