import { ServiceError } from "./ServiceError.js";
import usuarioRepository from "../repositories/usuarioRepository.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET || "sua_chave_secreta_aqui";

export const login = async (input) => {
  try {
    const { email, senha } = input.body;

    // Validação dos campos
    if (!email || !senha) {
      throw new ServiceError(400, {
        error: "Email e senha são obrigatórios",
      });
    }

    // Busca o usuário pelo email
    const usuario = await usuarioRepository.buscarUsuarioPorEmail(email);
    if (!usuario) {
      throw new ServiceError(401, {
        error: "Credenciais inválidas",
      });
    }

    // Verifica se o usuário completou o cadastro
    if (!usuario.ativo || !usuario.senha) {
      throw new ServiceError(401, {
        error:
          "Cadastro não completado. Verifique seu email para ativar sua conta.",
      });
    }

    // Verifica se a senha está correta
    const senhaValida = await bcrypt.compare(senha, usuario.senha);

    if (!senhaValida) {
      throw new ServiceError(401, {
        error: "Credenciais inválidas",
      });
    }

    // Atualiza o último acesso
    await usuarioRepository.atualizarUltimoAcesso(usuario.id, new Date());

    // Gera o token JWT
    const token = jwt.sign(
      {
        id: usuario.id,
        email: usuario.email,
        role: usuario.role,
        escolaId: usuario.escolaId,
      },
      JWT_SECRET,
      { expiresIn: "24h" },
    );

    // Retorna os dados do usuário (sem a senha) e o token
    const { senha: _, ...usuarioSemSenha } = usuario;

    return {
      message: "Login realizado com sucesso",
      usuario: usuarioSemSenha,
      token,
    };
  } catch (error) {
    if (error instanceof ServiceError) throw error;
    console.error("Erro no login:", error);
    throw new ServiceError(500, {
      error: "Erro interno do servidor",
    });
  }
};
