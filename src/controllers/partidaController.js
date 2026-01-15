import prisma from '../db.js';

// Criar uma nova partida
export const criarPartida = async (req, res) => {
  try {
    const { nome, jogoId, turmaId, inicio, fim } = req.body;
    const usuarioId = req.usuario.id;

    // Verificar se o jogo existe e pertence ao professor
    const jogo = await prisma.jogo.findUnique({
      where: { id: jogoId }
    });

    if (!jogo) {
      return res.status(404).json({ error: 'Jogo não encontrado' });
    }

    if (jogo.professorId !== usuarioId) {
      return res.status(403).json({ error: 'Você não tem permissão para usar este jogo' });
    }

    // Verificar se a turma existe
    const turma = await prisma.turma.findUnique({
      where: { id: turmaId }
    });

    if (!turma) {
      return res.status(404).json({ error: 'Turma não encontrada' });
    }

    // Verificar se o professor leciona nesta turma
    if (turma.professorId !== usuarioId) {
      return res.status(403).json({ error: 'Você não é professor desta turma' });
    }

    const partida = await prisma.partida.create({
      data: {
        nome,
        jogoId,
        turmaId,
        inicio: inicio ? new Date(inicio) : null,
        fim: fim ? new Date(fim) : null,
        status: 'CRIADA'
      },
      include: {
        jogo: {
          select: {
            id: true,
            titulo: true,
            tema: true,
            dificuldade: true,
            largura: true,
            altura: true
          }
        },
        turma: {
          select: {
            id: true,
            disciplina: true,
            codigo: true
          }
        }
      }
    });

    res.status(201).json(partida);
  } catch (error) {
    console.error('Erro ao criar partida:', error);
    res.status(500).json({ error: 'Erro ao criar partida' });
  }
};

// Listar partidas de uma turma
export const listarPartidasPorTurma = async (req, res) => {
  try {
    const { turmaId } = req.params;

    const partidas = await prisma.partida.findMany({
      where: { turmaId: parseInt(turmaId) },
      include: {
        jogo: {
          select: {
            id: true,
            titulo: true,
            tema: true,
            dificuldade: true,
            largura: true,
            altura: true
          }
        },
        _count: {
          select: {
            estatisticas: true
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    res.json(partidas);
  } catch (error) {
    console.error('Erro ao listar partidas:', error);
    res.status(500).json({ error: 'Erro ao listar partidas' });
  }
};

// Buscar partida por ID (com dados completos do jogo para jogar)
export const buscarPartidaPorId = async (req, res) => {
  try {
    const { id } = req.params;

    const partida = await prisma.partida.findUnique({
      where: { id: parseInt(id) },
      include: {
        jogo: {
          include: {
            palavras: true
          }
        },
        turma: {
          select: {
            id: true,
            disciplina: true,
            codigo: true
          }
        }
      }
    });    if (!partida) {
      return res.status(404).json({ error: 'Partida não encontrada' });
    }

    // Verificar se está dentro do período permitido para jogar
    const agora = new Date();
    
    if (partida.inicio && new Date(partida.inicio) > agora) {
      return res.status(403).json({ 
        error: 'Esta partida ainda não começou',
        code: 'PARTIDA_NAO_INICIADA',
        inicio: partida.inicio
      });
    }
    
    if (partida.fim && new Date(partida.fim) < agora) {
      return res.status(403).json({ 
        error: 'Esta partida já foi encerrada',
        code: 'PARTIDA_ENCERRADA',
        fim: partida.fim
      });
    }

    res.json(partida);
  } catch (error) {
    console.error('Erro ao buscar partida:', error);
    res.status(500).json({ error: 'Erro ao buscar partida' });
  }
};

// Atualizar partida
export const atualizarPartida = async (req, res) => {
  try {
    const { id } = req.params;
    const { nome, inicio, fim, status } = req.body;

    const partida = await prisma.partida.update({
      where: { id: parseInt(id) },
      data: {
        nome,
        inicio: inicio ? new Date(inicio) : undefined,
        fim: fim ? new Date(fim) : undefined,
        status
      },
      include: {
        jogo: {
          select: {
            id: true,
            titulo: true,
            tema: true,
            dificuldade: true
          }
        }
      }
    });

    res.json(partida);
  } catch (error) {
    console.error('Erro ao atualizar partida:', error);
    res.status(500).json({ error: 'Erro ao atualizar partida' });
  }
};

// Excluir partida
export const excluirPartida = async (req, res) => {
  try {
    const { id } = req.params;

    // Verificar se existem estatísticas vinculadas
    const estatisticas = await prisma.estatistica.count({
      where: { partidaId: parseInt(id) }
    });

    if (estatisticas > 0) {
      return res.status(400).json({ 
        error: 'Não é possível excluir uma partida que já foi jogada' 
      });
    }

    await prisma.partida.delete({
      where: { id: parseInt(id) }
    });

    res.json({ message: 'Partida excluída com sucesso' });
  } catch (error) {
    console.error('Erro ao excluir partida:', error);
    res.status(500).json({ error: 'Erro ao excluir partida' });
  }
};

// Registrar estatística de uma partida (quando aluno termina de jogar)
export const registrarEstatistica = async (req, res) => {
  try {
    const { partidaId } = req.params;
    const { pontuacao, palavrasAchadas, inicio, fim } = req.body;
    const alunoId = req.usuario.id;

    // Verificar se a partida existe
    const partida = await prisma.partida.findUnique({
      where: { id: parseInt(partidaId) },
      include: {
        turma: {
          include: {
            alunos: true
          }
        }
      }
    });

    if (!partida) {
      return res.status(404).json({ error: 'Partida não encontrada' });
    }

    // Verificar se o aluno está matriculado na turma
    const alunoNaTurma = partida.turma.alunos.some(ta => ta.alunoId === alunoId);
    if (!alunoNaTurma) {
      return res.status(403).json({ error: 'Você não está matriculado nesta turma' });
    }

    // Verificar se já existe estatística deste aluno para esta partida
    const estatisticaExistente = await prisma.estatistica.findFirst({
      where: {
        partidaId: parseInt(partidaId),
        alunoId
      }
    });    if (estatisticaExistente) {
      // Atualizar se a nova pontuação for maior
      if (pontuacao > estatisticaExistente.pontuacao) {
        const estatisticaAtualizada = await prisma.estatistica.update({
          where: { id: estatisticaExistente.id },
          data: {
            pontuacao,
            palavrasAchadas,
            inicio: new Date(inicio),
            fim: new Date(fim)
          }
        });
        return res.json(estatisticaAtualizada);
      }
      return res.json(estatisticaExistente);
    }

    // Criar nova estatística
    const estatistica = await prisma.estatistica.create({
      data: {
        pontuacao,
        palavrasAchadas,
        inicio: new Date(inicio),
        fim: new Date(fim),
        alunoId,
        partidaId: parseInt(partidaId)
      }
    });

    res.status(201).json(estatistica);
  } catch (error) {
    console.error('Erro ao registrar estatística:', error);
    res.status(500).json({ error: 'Erro ao registrar estatística' });
  }
};

// Buscar estatísticas de uma partida
export const buscarEstatisticasPartida = async (req, res) => {
  try {
    const { partidaId } = req.params;

    const estatisticas = await prisma.estatistica.findMany({
      where: { partidaId: parseInt(partidaId) },
      include: {
        aluno: {
          select: {
            id: true,
            nome: true,
            email: true
          }
        }
      },
      orderBy: { pontuacao: 'desc' }
    });

    res.json(estatisticas);
  } catch (error) {
    console.error('Erro ao buscar estatísticas:', error);
    res.status(500).json({ error: 'Erro ao buscar estatísticas' });
  }
};

// Buscar estatística do aluno logado para uma partida específica
export const buscarMinhaEstatistica = async (req, res) => {
  try {
    const { partidaId } = req.params;
    const alunoId = req.usuario.id;

    const estatistica = await prisma.estatistica.findFirst({
      where: {
        partidaId: parseInt(partidaId),
        alunoId
      }
    });

    res.json(estatistica);
  } catch (error) {
    console.error('Erro ao buscar estatística:', error);
    res.status(500).json({ error: 'Erro ao buscar estatística' });
  }
};
