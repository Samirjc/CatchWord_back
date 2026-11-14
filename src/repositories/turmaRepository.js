import prisma from "../db.js";

const relations = {
  escola: { select: { id: true, nome: true } },
  professor: { select: { id: true, nome: true, email: true } },
  alunos: {
    include: {
      aluno: { select: { id: true, nome: true, email: true, matricula: true } },
    },
  },
};

const turmaRepository = {
  listarTodas: (escolaId) =>
    prisma.turma.findMany({
      where: escolaId ? { escolaId } : {},
      include: { ...relations, _count: { select: { alunos: true } } },
    }),
  buscarPorId: (id) =>
    prisma.turma.findUnique({ where: { id }, include: relations }),
  listarPorEscola: (escolaId) =>
    prisma.turma.findMany({ where: { escolaId }, include: relations }),
  criar: (codigo, disciplina, escolaId) =>
    prisma.turma.create({
      data: { codigo, disciplina, escolaId },
      include: { escola: relations.escola },
    }),
  atualizar: (id, dados) =>
    prisma.turma.update({
      where: { id },
      data: dados,
      include: { escola: relations.escola, professor: relations.professor },
    }),
  deletar: (id) => prisma.turma.delete({ where: { id } }),
  removerAlunos: (turmaId) =>
    prisma.turmaAluno.deleteMany({ where: { turmaId } }),
  buscarAluno: (turmaId, alunoId) =>
    prisma.turmaAluno.findUnique({
      where: { alunoId_turmaId: { alunoId, turmaId } },
    }),
  adicionarAluno: (turmaId, alunoId) =>
    prisma.turmaAluno.create({
      data: { turmaId, alunoId },
      include: {
        aluno: {
          select: { id: true, nome: true, email: true, matricula: true },
        },
      },
    }),
  removerAluno: (turmaId, alunoId) =>
    prisma.turmaAluno.delete({
      where: { alunoId_turmaId: { alunoId, turmaId } },
    }),
  listarPorProfessor: (professorId) =>
    prisma.turma.findMany({ where: { professorId }, include: relations }),
  listarPorAluno: (alunoId) =>
    prisma.turma.findMany({
      where: { alunos: { some: { alunoId } } },
      include: relations,
    }),
};

export default turmaRepository;
