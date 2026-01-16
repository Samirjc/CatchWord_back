import prisma from '../db.js';
import bcrypt from 'bcryptjs';
import crypto from 'node:crypto';
import { enviarEmailConvite, enviarEmailReenvioConvite } from '../services/emailService.js';

// Gera um token único para o convite
const gerarTokenConvite = () => {
  return crypto.randomBytes(32).toString('hex');
};

// Criar usuário (Professor ou Aluno) - Apenas coordenadores
export const criarUsuario = async (req, res) => {
  try {
    const { nome, email, role, cpf, matricula, escolaId } = req.body;
    const usuarioLogado = req.usuario;

    // Validação de campos obrigatórios
    if (!nome || !email || !role) {
      return res.status(400).json({
        error: 'Nome, email e role são obrigatórios'
      });
    }

    // Apenas PROFESSOR e ALUNO podem ser criados por coordenadores
    if (!['PROFESSOR', 'ALUNO'].includes(role)) {
      return res.status(400).json({
        error: 'Apenas professores e alunos podem ser criados'
      });
    }

    // Verifica se o email já está em uso
    const usuarioExistente = await prisma.usuario.findUnique({
      where: { email }
    });

    if (usuarioExistente) {
      return res.status(400).json({
        error: 'Este email já está cadastrado'
      });
    }

    // Define a escola (usa a escola do coordenador se não for especificada)
    const escolaIdFinal = escolaId || usuarioLogado.escolaId;

    // Verifica se o coordenador tem acesso a essa escola
    if (escolaIdFinal !== usuarioLogado.escolaId) {
      return res.status(403).json({
        error: 'Você não tem permissão para criar usuários em outra escola'
      });
    }

    // Gera token de convite
    const tokenConvite = gerarTokenConvite();
    const tokenExpiracao = new Date(Date.now() + 48 * 60 * 60 * 1000); // 48 horas

    // Cria o usuário
    const novoUsuario = await prisma.usuario.create({
      data: {
        nome,
        email,
        role,
        cpf,
        matricula,
        escolaId: escolaIdFinal,
        tokenConvite,
        tokenExpiracao,
        ativo: false
      },
      select: {
        id: true,
        nome: true,
        email: true,
        role: true,
        cpf: true,
        matricula: true,
        ativo: true,
        createdAt: true,
        escola: {
          select: {
            id: true,
            nome: true
          }
        }
      }
    });

    // Envia email de convite
    try {
      await enviarEmailConvite(email, nome, tokenConvite, role);
    } catch (emailError) {
      console.error('Erro ao enviar email de convite:', emailError);
      // Não falha a criação do usuário se o email falhar
      // O coordenador pode reenviar o convite depois
    }

    return res.status(201).json({
      message: 'Usuário criado com sucesso. Um email foi enviado para completar o cadastro.',
      usuario: novoUsuario
    });

  } catch (error) {
    console.error('Erro ao criar usuário:', error);
    return res.status(500).json({
      error: 'Erro interno do servidor'
    });
  }
};

// Listar usuários da escola do coordenador
export const listarUsuarios = async (req, res) => {
  try {
    const usuarioLogado = req.usuario;
    const { role, ativo } = req.query;

    const where = {
      escolaId: usuarioLogado.escolaId
    };

    if (role) {
      where.role = role;
    }

    if (ativo !== undefined) {
      where.ativo = ativo === 'true';
    }

    const usuarios = await prisma.usuario.findMany({
      where,
      select: {
        id: true,
        nome: true,
        email: true,
        role: true,
        cpf: true,
        matricula: true,
        ativo: true,
        ultimoAcesso: true,
        createdAt: true,
        escola: {
          select: {
            id: true,
            nome: true
          }
        }
      },
      orderBy: {
        nome: 'asc'
      }
    });

    return res.status(200).json(usuarios);

  } catch (error) {
    console.error('Erro ao listar usuários:', error);
    return res.status(500).json({
      error: 'Erro interno do servidor'
    });
  }
};

// Buscar usuário por ID
export const buscarUsuario = async (req, res) => {
  try {
    const { id } = req.params;
    const usuarioLogado = req.usuario;    const usuario = await prisma.usuario.findFirst({
      where: {
        id: Number.parseInt(id),
        escolaId: usuarioLogado.escolaId
      },
      select: {
        id: true,
        nome: true,
        email: true,
        role: true,
        cpf: true,
        matricula: true,
        ativo: true,
        ultimoAcesso: true,
        createdAt: true,
        escola: {
          select: {
            id: true,
            nome: true
          }
        },
        turmasAluno: {
          select: {
            turma: {
              select: {
                id: true,
                codigo: true,
                disciplina: true
              }
            }
          }
        },
        turmasProfessor: {
          select: {
            id: true,
            codigo: true,
            disciplina: true
          }
        }
      }
    });

    if (!usuario) {
      return res.status(404).json({
        error: 'Usuário não encontrado'
      });
    }

    return res.status(200).json(usuario);

  } catch (error) {
    console.error('Erro ao buscar usuário:', error);
    return res.status(500).json({
      error: 'Erro interno do servidor'
    });
  }
};

// Atualizar usuário
export const atualizarUsuario = async (req, res) => {
  try {
    const { id } = req.params;
    const { nome, cpf, matricula } = req.body;
    const usuarioLogado = req.usuario;

    // Verifica se o usuário existe e pertence à mesma escola
    const usuarioExistente = await prisma.usuario.findFirst({
      where: {
        id: Number.parseInt(id),
        escolaId: usuarioLogado.escolaId
      }
    });

    if (!usuarioExistente) {
      return res.status(404).json({
        error: 'Usuário não encontrado'
      });
    }

    // Não permite alterar coordenadores
    if (usuarioExistente.role === 'COORDENADOR') {
      return res.status(403).json({
        error: 'Não é permitido alterar coordenadores por esta rota'
      });
    }

    const usuarioAtualizado = await prisma.usuario.update({
      where: { id: Number.parseInt(id) },
      data: {
        nome,
        cpf,
        matricula
      },
      select: {
        id: true,
        nome: true,
        email: true,
        role: true,
        cpf: true,
        matricula: true,
        ativo: true,
        createdAt: true
      }
    });

    return res.status(200).json({
      message: 'Usuário atualizado com sucesso',
      usuario: usuarioAtualizado
    });

  } catch (error) {
    console.error('Erro ao atualizar usuário:', error);
    return res.status(500).json({
      error: 'Erro interno do servidor'
    });
  }
};

// Deletar usuário
export const deletarUsuario = async (req, res) => {
  try {
    const { id } = req.params;
    const usuarioLogado = req.usuario;

    // Verifica se o usuário existe e pertence à mesma escola
    const usuarioExistente = await prisma.usuario.findFirst({
      where: {
        id: Number.parseInt(id),
        escolaId: usuarioLogado.escolaId
      }
    });

    if (!usuarioExistente) {
      return res.status(404).json({
        error: 'Usuário não encontrado'
      });
    }

    // Não permite deletar coordenadores
    if (usuarioExistente.role === 'COORDENADOR') {
      return res.status(403).json({
        error: 'Não é permitido deletar coordenadores'
      });
    }

    // Não permite deletar a si mesmo
    if (usuarioExistente.id === usuarioLogado.id) {
      return res.status(403).json({
        error: 'Não é permitido deletar seu próprio usuário'
      });
    }

    await prisma.usuario.delete({
      where: { id: Number.parseInt(id) }
    });

    return res.status(200).json({
      message: 'Usuário deletado com sucesso'
    });

  } catch (error) {
    console.error('Erro ao deletar usuário:', error);
    return res.status(500).json({
      error: 'Erro interno do servidor'
    });
  }
};

// Reenviar convite
export const reenviarConvite = async (req, res) => {
  try {
    const { id } = req.params;
    const usuarioLogado = req.usuario;

    const usuario = await prisma.usuario.findFirst({
      where: {
        id: Number.parseInt(id),
        escolaId: usuarioLogado.escolaId
      }
    });

    if (!usuario) {
      return res.status(404).json({
        error: 'Usuário não encontrado'
      });
    }

    if (usuario.ativo) {
      return res.status(400).json({
        error: 'Este usuário já completou o cadastro'
      });
    }

    // Gera novo token
    const tokenConvite = gerarTokenConvite();
    const tokenExpiracao = new Date(Date.now() + 48 * 60 * 60 * 1000);

    await prisma.usuario.update({
      where: { id: Number.parseInt(id) },
      data: {
        tokenConvite,
        tokenExpiracao
      }
    });

    // Envia email
    await enviarEmailReenvioConvite(usuario.email, usuario.nome, tokenConvite, usuario.role);

    return res.status(200).json({
      message: 'Convite reenviado com sucesso'
    });

  } catch (error) {
    console.error('Erro ao reenviar convite:', error);
    return res.status(500).json({
      error: 'Erro interno do servidor'
    });
  }
};

// Completar cadastro (rota pública)
export const completarCadastro = async (req, res) => {
  try {
    const { token, senha } = req.body;

    if (!token || !senha) {
      return res.status(400).json({
        error: 'Token e senha são obrigatórios'
      });
    }

    if (senha.length < 6) {
      return res.status(400).json({
        error: 'A senha deve ter pelo menos 6 caracteres'
      });
    }

    // Busca usuário pelo token
    const usuario = await prisma.usuario.findUnique({
      where: { tokenConvite: token }
    });

    if (!usuario) {
      return res.status(400).json({
        error: 'Token inválido'
      });
    }

    // Verifica se o token expirou
    if (new Date() > usuario.tokenExpiracao) {
      return res.status(400).json({
        error: 'Token expirado. Solicite um novo convite ao coordenador.'
      });
    }

    // Hash da senha
    const senhaHash = await bcrypt.hash(senha, 10);

    // Atualiza o usuário
    await prisma.usuario.update({
      where: { id: usuario.id },
      data: {
        senha: senhaHash,
        ativo: true,
        tokenConvite: null,
        tokenExpiracao: null
      }
    });

    return res.status(200).json({
      message: 'Cadastro completado com sucesso. Você já pode fazer login.'
    });

  } catch (error) {
    console.error('Erro ao completar cadastro:', error);
    return res.status(500).json({
      error: 'Erro interno do servidor'
    });
  }
};

// Verificar token de convite (rota pública)
export const verificarToken = async (req, res) => {
  try {
    const { token } = req.params;

    const usuario = await prisma.usuario.findUnique({
      where: { tokenConvite: token },
      select: {
        id: true,
        nome: true,
        email: true,
        role: true,
        tokenExpiracao: true,
        escola: {
          select: {
            nome: true
          }
        }
      }
    });

    if (!usuario) {
      return res.status(400).json({
        error: 'Token inválido',
        valid: false
      });
    }

    if (new Date() > usuario.tokenExpiracao) {
      return res.status(400).json({
        error: 'Token expirado',
        valid: false
      });
    }

    return res.status(200).json({
      valid: true,
      usuario: {
        nome: usuario.nome,
        email: usuario.email,
        role: usuario.role,
        escola: usuario.escola.nome
      }
    });

  } catch (error) {
    console.error('Erro ao verificar token:', error);
    return res.status(500).json({
      error: 'Erro interno do servidor'
    });
  }
};

export const alterarSenha = async (req, res) => {
  try {
    const { senhaAtual, novaSenha } = req.body;
    const usuarioId = req.usuario.id;

    // Validação dos campos
    if (!senhaAtual || !novaSenha) {
      return res.status(400).json({ 
        error: 'Senha atual e nova senha são obrigatórias' 
      });
    }

    // Busca o usuário
    const usuario = await prisma.usuario.findUnique({
      where: { id: usuarioId }
    });

    if (!usuario) {
      return res.status(404).json({ 
        error: 'Usuário não encontrado' 
      });
    }

    // Verifica se a senha atual está correta
    const senhaValida = await bcrypt.compare(senhaAtual, usuario.senha);

    if (!senhaValida) {
      return res.status(401).json({ 
        error: 'Senha atual incorreta' 
      });
    }

    // Hash da nova senha
    const saltRounds = 10;
    const novaSenhaHash = await bcrypt.hash(novaSenha, saltRounds);

    // Atualiza a senha no banco
    await prisma.usuario.update({
      where: { id: usuarioId },
      data: { senha: novaSenhaHash }
    });

    return res.status(200).json({
      message: 'Senha alterada com sucesso'
    });

  } catch (error) {
    console.error('Erro ao alterar senha:', error);
    return res.status(500).json({ 
      error: 'Erro interno do servidor' 
    });
  }
};
