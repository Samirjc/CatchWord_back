import prisma from "../db.js";

const usuarioRepository = {};

usuarioRepository.buscarUsuarioPorEmail = (email) =>
  prisma.usuario.findUnique({
    where: { email },
    include: { escola: { select: { id: true, nome: true } } },
  });
usuarioRepository.buscarUsuarioPorId = (id) =>
  prisma.usuario.findUnique({ where: { id } });
usuarioRepository.atualizarUltimoAcesso = (id, ultimoAcesso) =>
  prisma.usuario.update({ where: { id }, data: { ultimoAcesso } });
usuarioRepository.criarUsuarioConvite = (dados) =>
  prisma.usuario.create({
    data: dados,
    select: {
      id: true,
      nome: true,
      email: true,
      role: true,
      cpf: true,
      matricula: true,
      ativo: true,
      createdAt: true,
      escola: { select: { id: true, nome: true } },
    },
  });
usuarioRepository.listarUsuariosDaEscola = (escolaId, role, ativo) =>
  prisma.usuario.findMany({
    where: {
      escolaId,
      ...(role ? { role } : {}),
      ...(ativo === undefined ? {} : { ativo }),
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
      escola: { select: { id: true, nome: true } },
    },
    orderBy: { nome: "asc" },
  });
usuarioRepository.buscarPorId = (id) =>
  prisma.usuario.findUnique({ where: { id } });
usuarioRepository.buscarPorIdNaEscola = (id, escolaId) =>
  prisma.usuario.findFirst({
    where: { id, escolaId },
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
      escola: { select: { id: true, nome: true } },
      turmasAluno: {
        select: {
          turma: { select: { id: true, codigo: true, disciplina: true } },
        },
      },
      turmasProfessor: { select: { id: true, codigo: true, disciplina: true } },
    },
  });
usuarioRepository.buscarPorToken = (token) =>
  prisma.usuario.findUnique({ where: { tokenConvite: token } });
usuarioRepository.buscarPorTokenComEscola = (token) =>
  prisma.usuario.findUnique({
    where: { tokenConvite: token },
    select: {
      id: true,
      nome: true,
      email: true,
      role: true,
      tokenExpiracao: true,
      escola: { select: { nome: true } },
    },
  });
usuarioRepository.atualizarDados = (id, dados) =>
  prisma.usuario.update({
    where: { id },
    data: dados,
    select: {
      id: true,
      nome: true,
      email: true,
      role: true,
      cpf: true,
      matricula: true,
      ativo: true,
      createdAt: true,
    },
  });
usuarioRepository.atualizarConvite = (id, tokenConvite, tokenExpiracao) =>
  prisma.usuario.update({
    where: { id },
    data: { tokenConvite, tokenExpiracao },
  });
usuarioRepository.definirSenhaEAtivar = (id, senha) =>
  prisma.usuario.update({
    where: { id },
    data: { senha, ativo: true, tokenConvite: null, tokenExpiracao: null },
  });
usuarioRepository.atualizarSenha = (id, senha) =>
  prisma.usuario.update({ where: { id }, data: { senha } });
usuarioRepository.deletarPorId = (id) =>
  prisma.usuario.delete({ where: { id } });

export default usuarioRepository;
