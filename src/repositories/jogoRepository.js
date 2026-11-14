import prisma from "../db.js";

const jogoRepository = {
  criar: (dados, palavras) =>
    prisma.jogo.create({
      data: { ...dados, palavras: { create: palavras } },
      include: {
        palavras: true,
        professor: {
          select: {
            id: true,
            nome: true,
            escola: { select: { id: true, nome: true } },
          },
        },
      },
    }),
  listarDoProfessor: (professorId, ativo) =>
    prisma.jogo.findMany({
      where: { professorId, ...(ativo === undefined ? {} : { ativo }) },
      select: {
        id: true,
        titulo: true,
        descricao: true,
        tema: true,
        dificuldade: true,
        largura: true,
        altura: true,
        ativo: true,
        createdAt: true,
        updatedAt: true,
        _count: { select: { palavras: true, partidas: true } },
      },
      orderBy: { createdAt: "desc" },
    }),
  buscarDoProfessor: (id, professorId) =>
    prisma.jogo.findFirst({
      where: { id, professorId },
      include: {
        palavras: { orderBy: { palavra: "asc" } },
        partidas: {
          select: {
            id: true,
            nome: true,
            status: true,
            createdAt: true,
            turma: { select: { id: true, codigo: true, disciplina: true } },
            _count: { select: { estatisticas: true } },
          },
          orderBy: { createdAt: "desc" },
        },
        professor: { select: { id: true, nome: true } },
      },
    }),
  buscarDoProfessorComPartidas: (id, professorId) =>
    prisma.jogo.findFirst({
      where: { id, professorId },
      include: { partidas: true },
    }),
  atualizar: (id, dados) =>
    prisma.jogo.update({
      where: { id },
      data: dados,
      include: { palavras: true },
    }),
  deletar: (id) => prisma.jogo.delete({ where: { id } }),
  buscarPorId: (id) =>
    prisma.jogo.findUnique({
      where: { id },
      select: {
        id: true,
        titulo: true,
        tema: true,
        largura: true,
        altura: true,
        tabuleiro: true,
        palavras: {
          select: {
            palavra: true,
            linhaInicio: true,
            colunaInicio: true,
            linhaFim: true,
            colunaFim: true,
          },
        },
      },
    }),
  buscarJogoPorId: (id) =>
    prisma.jogo.findUnique({
      where: { id },
      select: { id: true, professorId: true },
    }),
};

export default jogoRepository;
