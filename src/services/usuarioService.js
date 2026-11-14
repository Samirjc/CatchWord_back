import { ServiceError } from "./ServiceError.js";
import usuarioRepository from "../repositories/usuarioRepository.js";
import bcrypt from "bcryptjs";
import crypto from "node:crypto";
import {
  enviarEmailConvite,
  enviarEmailReenvioConvite,
} from "../services/emailService.js";

// Gera um token único para o convite
const gerarTokenConvite = () => {
  return crypto.randomBytes(32).toString("hex");
};

// Criar usuário (Professor ou Aluno) - Apenas coordenadores
export const criarUsuario = async (input) => {
  try {
    const { nome, email, role, cpf, matricula, escolaId } = input.body;
    const usuarioLogado = input.usuario;

    // Validação de campos obrigatórios
    if (!nome || !email || !role) {
      throw new ServiceError(400, {
        error: "Nome, email e role são obrigatórios",
      });
    }

    // Apenas PROFESSOR e ALUNO podem ser criados por coordenadores
    if (!["PROFESSOR", "ALUNO"].includes(role)) {
      throw new ServiceError(400, {
        error: "Apenas professores e alunos podem ser criados",
      });
    }

    // Verifica se o email já está em uso
    const usuarioExistente =
      await usuarioRepository.buscarUsuarioPorEmail(email);

    if (usuarioExistente) {
      throw new ServiceError(400, {
        error: "Este email já está cadastrado",
      });
    }

    // Define a escola (usa a escola do coordenador se não for especificada)
    const escolaIdFinal = escolaId || usuarioLogado.escolaId;

    // Verifica se o coordenador tem acesso a essa escola
    if (escolaIdFinal !== usuarioLogado.escolaId) {
      throw new ServiceError(403, {
        error: "Você não tem permissão para criar usuários em outra escola",
      });
    }

    // Gera token de convite
    const tokenConvite = gerarTokenConvite();
    const tokenExpiracao = new Date(Date.now() + 48 * 60 * 60 * 1000); // 48 horas

    // Cria o usuário
    const novoUsuario = await usuarioRepository.criarUsuarioConvite({
      nome,
      email,
      role,
      cpf,
      matricula,
      escolaId: escolaIdFinal,
      tokenConvite,
      tokenExpiracao,
      ativo: false,
    });

    // Envia email de convite
    try {
      await enviarEmailConvite(email, nome, tokenConvite, role);
    } catch (emailError) {
      console.error("Erro ao enviar email de convite:", emailError);
      // Não falha a criação do usuário se o email falhar
      // O coordenador pode reenviar o convite depois
    }

    return {
      message:
        "Usuário criado com sucesso. Um email foi enviado para completar o cadastro.",
      usuario: novoUsuario,
    };
  } catch (error) {
    if (error instanceof ServiceError) throw error;
    console.error("Erro ao criar usuário:", error);
    throw new ServiceError(500, {
      error: "Erro interno do servidor",
    });
  }
};

// Listar usuários da escola do coordenador
export const listarUsuarios = async (input) => {
  try {
    const usuarioLogado = input.usuario;
    const { role, ativo } = input.query;

    const usuarios = await usuarioRepository.listarUsuariosDaEscola(
      usuarioLogado.escolaId,
      role,
      ativo === undefined ? undefined : ativo === "true",
    );

    return usuarios;
  } catch (error) {
    if (error instanceof ServiceError) throw error;
    console.error("Erro ao listar usuários:", error);
    throw new ServiceError(500, {
      error: "Erro interno do servidor",
    });
  }
};

// Buscar usuário por ID
export const buscarUsuario = async (input) => {
  try {
    const { id } = input.params;
    const usuarioLogado = input.usuario;
    const usuario = await usuarioRepository.buscarPorIdNaEscola(
      Number.parseInt(id),
      usuarioLogado.escolaId,
    );

    if (!usuario) {
      throw new ServiceError(404, {
        error: "Usuário não encontrado",
      });
    }

    return usuario;
  } catch (error) {
    if (error instanceof ServiceError) throw error;
    console.error("Erro ao buscar usuário:", error);
    throw new ServiceError(500, {
      error: "Erro interno do servidor",
    });
  }
};

// Atualizar usuário
export const atualizarUsuario = async (input) => {
  try {
    const { id } = input.params;
    const { nome, cpf, matricula } = input.body;
    const usuarioLogado = input.usuario;

    // Verifica se o usuário existe e pertence à mesma escola
    const usuarioExistente = await usuarioRepository.buscarPorIdNaEscola(
      Number.parseInt(id),
      usuarioLogado.escolaId,
    );

    if (!usuarioExistente) {
      throw new ServiceError(404, {
        error: "Usuário não encontrado",
      });
    }

    // Não permite alterar coordenadores
    if (usuarioExistente.role === "COORDENADOR") {
      throw new ServiceError(403, {
        error: "Não é permitido alterar coordenadores por esta rota",
      });
    }

    const usuarioAtualizado = await usuarioRepository.atualizarDados(
      Number.parseInt(id),
      { nome, cpf, matricula },
    );

    return {
      message: "Usuário atualizado com sucesso",
      usuario: usuarioAtualizado,
    };
  } catch (error) {
    if (error instanceof ServiceError) throw error;
    console.error("Erro ao atualizar usuário:", error);
    throw new ServiceError(500, {
      error: "Erro interno do servidor",
    });
  }
};

// Deletar usuário
export const deletarUsuario = async (input) => {
  try {
    const { id } = input.params;
    const usuarioLogado = input.usuario;

    // Verifica se o usuário existe e pertence à mesma escola
    const usuarioExistente = await usuarioRepository.buscarPorIdNaEscola(
      Number.parseInt(id),
      usuarioLogado.escolaId,
    );

    if (!usuarioExistente) {
      throw new ServiceError(404, {
        error: "Usuário não encontrado",
      });
    }

    // Não permite deletar coordenadores
    if (usuarioExistente.role === "COORDENADOR") {
      throw new ServiceError(403, {
        error: "Não é permitido deletar coordenadores",
      });
    }

    // Não permite deletar a si mesmo
    if (usuarioExistente.id === usuarioLogado.id) {
      throw new ServiceError(403, {
        error: "Não é permitido deletar seu próprio usuário",
      });
    }

    await usuarioRepository.deletarPorId(Number.parseInt(id));

    return {
      message: "Usuário deletado com sucesso",
    };
  } catch (error) {
    if (error instanceof ServiceError) throw error;
    console.error("Erro ao deletar usuário:", error);
    throw new ServiceError(500, {
      error: "Erro interno do servidor",
    });
  }
};

// Reenviar convite
export const reenviarConvite = async (input) => {
  try {
    const { id } = input.params;
    const usuarioLogado = input.usuario;

    const usuario = await usuarioRepository.buscarPorIdNaEscola(
      Number.parseInt(id),
      usuarioLogado.escolaId,
    );

    if (!usuario) {
      throw new ServiceError(404, {
        error: "Usuário não encontrado",
      });
    }

    if (usuario.ativo) {
      throw new ServiceError(400, {
        error: "Este usuário já completou o cadastro",
      });
    }

    // Gera novo token
    const tokenConvite = gerarTokenConvite();
    const tokenExpiracao = new Date(Date.now() + 48 * 60 * 60 * 1000);

    await usuarioRepository.atualizarConvite(
      Number.parseInt(id),
      tokenConvite,
      tokenExpiracao,
    );

    // Envia email
    await enviarEmailReenvioConvite(
      usuario.email,
      usuario.nome,
      tokenConvite,
      usuario.role,
    );

    return {
      message: "Convite reenviado com sucesso",
    };
  } catch (error) {
    if (error instanceof ServiceError) throw error;
    console.error("Erro ao reenviar convite:", error);
    throw new ServiceError(500, {
      error: "Erro interno do servidor",
    });
  }
};

// Completar cadastro (rota pública)
export const completarCadastro = async (input) => {
  try {
    const { token, senha } = input.body;

    if (!token || !senha) {
      throw new ServiceError(400, {
        error: "Token e senha são obrigatórios",
      });
    }

    if (senha.length < 6) {
      throw new ServiceError(400, {
        error: "A senha deve ter pelo menos 6 caracteres",
      });
    }

    // Busca usuário pelo token
    const usuario = await usuarioRepository.buscarPorToken(token);

    if (!usuario) {
      throw new ServiceError(400, {
        error: "Token inválido",
      });
    }

    // Verifica se o token expirou
    if (new Date() > usuario.tokenExpiracao) {
      throw new ServiceError(400, {
        error: "Token expirado. Solicite um novo convite ao coordenador.",
      });
    }

    // Hash da senha
    const senhaHash = await bcrypt.hash(senha, 10);

    // Atualiza o usuário
    await usuarioRepository.definirSenhaEAtivar(usuario.id, senhaHash);

    return {
      message: "Cadastro completado com sucesso. Você já pode fazer login.",
    };
  } catch (error) {
    if (error instanceof ServiceError) throw error;
    console.error("Erro ao completar cadastro:", error);
    throw new ServiceError(500, {
      error: "Erro interno do servidor",
    });
  }
};

// Verificar token de convite (rota pública)
export const verificarToken = async (input) => {
  try {
    const { token } = input.params;

    const usuario = await usuarioRepository.buscarPorTokenComEscola(token);

    if (!usuario) {
      throw new ServiceError(400, {
        error: "Token inválido",
        valid: false,
      });
    }

    if (new Date() > usuario.tokenExpiracao) {
      throw new ServiceError(400, {
        error: "Token expirado",
        valid: false,
      });
    }

    return {
      valid: true,
      usuario: {
        nome: usuario.nome,
        email: usuario.email,
        role: usuario.role,
        escola: usuario.escola.nome,
      },
    };
  } catch (error) {
    if (error instanceof ServiceError) throw error;
    console.error("Erro ao verificar token:", error);
    throw new ServiceError(500, {
      error: "Erro interno do servidor",
    });
  }
};

export const alterarSenha = async (input) => {
  try {
    const { senhaAtual, novaSenha } = input.body;
    const usuarioId = input.usuario.id;

    // Validação dos campos
    if (!senhaAtual || !novaSenha) {
      throw new ServiceError(400, {
        error: "Senha atual e nova senha são obrigatórias",
      });
    }

    // Busca o usuário
    const usuario = await usuarioRepository.buscarPorId(usuarioId);

    if (!usuario) {
      throw new ServiceError(404, {
        error: "Usuário não encontrado",
      });
    }

    // Verifica se a senha atual está correta
    const senhaValida = await bcrypt.compare(senhaAtual, usuario.senha);

    if (!senhaValida) {
      throw new ServiceError(401, {
        error: "Senha atual incorreta",
      });
    }

    // Hash da nova senha
    const saltRounds = 10;
    const novaSenhaHash = await bcrypt.hash(novaSenha, saltRounds);

    // Atualiza a senha no banco
    await usuarioRepository.atualizarSenha(usuarioId, novaSenhaHash);

    return {
      message: "Senha alterada com sucesso",
    };
  } catch (error) {
    if (error instanceof ServiceError) throw error;
    console.error("Erro ao alterar senha:", error);
    throw new ServiceError(500, {
      error: "Erro interno do servidor",
    });
  }
};
