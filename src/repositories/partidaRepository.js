import prisma from "../db.js";

const partidaRepository = {
  listarPartidasPorTurma: (turmaId) =>
    prisma.partida.findMany({
      where: { turmaId },
      include: {
        jogo: {
          select: {
            id: true,
            titulo: true,
            tema: true,
            dificuldade: true,
            largura: true,
            altura: true,
          },
        },
        _count: { select: { estatisticas: true } },
      },
      orderBy: { createdAt: "desc" },
    }),
  buscarPartidaPorId: (id) =>
    prisma.partida.findUnique({
      where: { id },
      include: {
        jogo: { include: { palavras: true } },
        turma: { select: { id: true, disciplina: true, codigo: true } },
      },
    }),
  buscarPartidaComAlunos: (id) =>
    prisma.partida.findUnique({
      where: { id },
      include: { turma: { include: { alunos: true } } },
    }),
  criarPartida: (dados) =>
    prisma.partida.create({
      data: dados,
      include: {
        jogo: {
          select: {
            id: true,
            titulo: true,
            tema: true,
            dificuldade: true,
            largura: true,
            altura: true,
          },
        },
        turma: { select: { id: true, disciplina: true, codigo: true } },
      },
    }),
  atualizarPartida: (id, dados) =>
    prisma.partida.update({
      where: { id },
      data: dados,
      include: {
        jogo: {
          select: { id: true, titulo: true, tema: true, dificuldade: true },
        },
      },
    }),
  deletarPartida: (id) => prisma.partida.delete({ where: { id } }),
  contarEstatisticas: (partidaId) =>
    prisma.estatistica.count({ where: { partidaId } }),
  buscarEstatistica: (partidaId, alunoId) =>
    prisma.estatistica.findFirst({ where: { partidaId, alunoId } }),
  listarEstatisticasPorPartida: (partidaId) =>
    prisma.estatistica.findMany({
      where: { partidaId },
      include: { aluno: { select: { id: true, nome: true, email: true } } },
      orderBy: { pontuacao: "desc" },
    }),
  criarEstatistica: (dados) => prisma.estatistica.create({ data: dados }),
  atualizarEstatistica: (id, dados) =>
    prisma.estatistica.update({ where: { id }, data: dados }),
};

export default partidaRepository;
