import prisma from '../db.js';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'sua_chave_secreta_aqui';

export const login = async (req, res) => {
  try {
    const { email, senha } = req.body;

    // Validação dos campos
    if (!email || !senha) {
      return res.status(400).json({ 
        error: 'Email e senha são obrigatórios' 
      });
    }

    // Busca o usuário pelo email
    const usuario = await prisma.usuario.findUnique({
      where: { email },
      include: {
        escola: {
          select: {
            id: true,
            nome: true
          }
        }
      }
    });    // Verifica se o usuário existe
    if (!usuario) {
      return res.status(401).json({ 
        error: 'Credenciais inválidas' 
      });
    }

    // Verifica se o usuário completou o cadastro
    if (!usuario.ativo || !usuario.senha) {
      return res.status(401).json({ 
        error: 'Cadastro não completado. Verifique seu email para ativar sua conta.' 
      });
    }

    // Verifica se a senha está correta
    const senhaValida = await bcrypt.compare(senha, usuario.senha);

    if (!senhaValida) {
      return res.status(401).json({ 
        error: 'Credenciais inválidas' 
      });
    }

    // Atualiza o último acesso
    await prisma.usuario.update({
      where: { id: usuario.id },
      data: { ultimoAcesso: new Date() }
    });

    // Gera o token JWT
    const token = jwt.sign(
      { 
        id: usuario.id, 
        email: usuario.email, 
        role: usuario.role,
        escolaId: usuario.escolaId
      },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    // Retorna os dados do usuário (sem a senha) e o token
    const { senha: _, ...usuarioSemSenha } = usuario;

    return res.status(200).json({
      message: 'Login realizado com sucesso',
      usuario: usuarioSemSenha,
      token
    });

  } catch (error) {
    console.error('Erro no login:', error);
    return res.status(500).json({ 
      error: 'Erro interno do servidor' 
    });
  }
};
