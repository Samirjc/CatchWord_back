import prisma from '../db.js';

// Retorna todas as turmas (filtradas pela escola do usuário logado)
export async function getAll(req, res) {
  try {
    // Obtém o escolaId do usuário autenticado
    const escolaId = req.usuario?.escolaId;

    // Monta o filtro - se houver escolaId, filtra pela escola
    const whereClause = escolaId ? { escolaId: escolaId } : {};

    const turmas = await prisma.turma.findMany({
      where: whereClause,
      include: {
        escola: {
          select: { id: true, nome: true }
        },
        professor: {
          select: { id: true, nome: true, email: true }
        },
        alunos: {
          include: {
            aluno: {
              select: { id: true, nome: true, email: true, matricula: true }
            }
          }
        },
        _count: {
          select: { alunos: true }
        }
      }
    });
    res.json(turmas);
  } catch (error) {
    console.error('Erro ao buscar turmas:', error);
    res.status(500).json({ error: 'Erro ao buscar turmas' });
  }
}

// Retorna uma turma por ID
export async function getById(req, res) {
  const { id } = req.params;

  try {
    const turma = await prisma.turma.findUnique({
      where: { id: Number.parseInt(id) },
      include: {
        escola: {
          select: { id: true, nome: true }
        },
        professor: {
          select: { id: true, nome: true, email: true }
        },
        alunos: {
          include: {
            aluno: {
              select: { id: true, nome: true, email: true, matricula: true }
            }
          }
        }
      }
    });

    if (turma) {
      res.json(turma);
    } else {
      res.status(404).json({ error: 'Turma não encontrada' });
    }
  } catch (error) {
    console.error('Erro ao buscar turma:', error);
    res.status(500).json({ error: 'Erro ao buscar turma' });
  }
}

// Retorna todas as turmas de uma escola
export async function getByEscolaId(req, res) {
  const { escolaId } = req.params;

  try {
    const escola = await prisma.escola.findUnique({
      where: { id: Number.parseInt(escolaId) }
    });

    if (!escola) {
      return res.status(404).json({ error: 'Escola não encontrada' });
    }

    const turmas = await prisma.turma.findMany({
      where: { escolaId: Number.parseInt(escolaId) },
      include: {
        escola: {
          select: { id: true, nome: true }
        },
        professor: {
          select: { id: true, nome: true, email: true }
        },
        alunos: {
          include: {
            aluno: {
              select: { id: true, nome: true, email: true, matricula: true }
            }
          }
        }
      }
    });

    res.json(turmas);
  } catch (error) {
    console.error('Erro ao buscar turmas da escola:', error);
    res.status(500).json({ error: 'Erro ao buscar turmas da escola' });
  }
}

// Cria uma nova turma
export async function create(req, res) {
  const { codigo, disciplina, escolaId } = req.body;

  if (!codigo || !disciplina || !escolaId) {
    return res.status(400).json({
      error: 'Campos obrigatórios: codigo, disciplina, escolaId'
    });
  }

  try {
    const escola = await prisma.escola.findUnique({
      where: { id: escolaId }
    });

    if (!escola) {
      return res.status(404).json({ error: 'Escola não encontrada' });
    }

    const turma = await prisma.turma.create({
      data: {
        codigo,
        disciplina,
        escolaId
      },
      include: {
        escola: {
          select: { id: true, nome: true }
        }
      }
    });

    res.status(201).json(turma);
  } catch (error) {
    if (error.code === 'P2002') {
      return res.status(400).json({ error: 'Já existe uma turma com este código' });
    }
    if (error.code === 'P2003') {
      return res.status(400).json({ error: 'Escola não encontrada' });
    }
    console.error('Erro ao criar turma:', error);
    res.status(500).json({ error: 'Erro ao criar turma' });
  }
}

// Atualiza uma turma
export async function update(req, res) {
  const { id } = req.params;
  const { codigo, disciplina } = req.body;

  try {
    const turmaExistente = await prisma.turma.findUnique({
      where: { id: Number.parseInt(id) }
    });

    if (!turmaExistente) {
      return res.status(404).json({ error: 'Turma não encontrada' });
    }

    const turma = await prisma.turma.update({
      where: { id: Number.parseInt(id) },
      data: {
        ...(codigo && { codigo }),
        ...(disciplina && { disciplina })
      },
      include: {
        escola: {
          select: { id: true, nome: true }
        },
        professor: {
          select: { id: true, nome: true, email: true }
        }
      }
    });

    res.json(turma);
  } catch (error) {
    if (error.code === 'P2002') {
      return res.status(400).json({ error: 'Já existe uma turma com este código' });
    }
    console.error('Erro ao atualizar turma:', error);
    res.status(500).json({ error: 'Erro ao atualizar turma' });
  }
}

// Exclui uma turma
export async function remove(req, res) {
  const { id } = req.params;

  try {
    const turmaExistente = await prisma.turma.findUnique({
      where: { id: Number.parseInt(id) }
    });

    if (!turmaExistente) {
      return res.status(404).json({ error: 'Turma não encontrada' });
    }

    await prisma.turmaAluno.deleteMany({
      where: { turmaId: Number.parseInt(id) }
    });

    await prisma.turma.delete({
      where: { id: Number.parseInt(id) }
    });

    res.json({ message: 'Turma excluída com sucesso' });
  } catch (error) {
    console.error('Erro ao excluir turma:', error);
    res.status(500).json({ error: 'Erro ao excluir turma' });
  }
}

// Atualiza o professor da turma
export async function atualizarProfessor(req, res) {
  const { id } = req.params;
  const { professorId } = req.body;

  if (!professorId) {
    return res.status(400).json({ error: 'Campo obrigatório: professorId' });
  }

  try {
    const turmaExistente = await prisma.turma.findUnique({
      where: { id: Number.parseInt(id) }
    });

    if (!turmaExistente) {
      return res.status(404).json({ error: 'Turma não encontrada' });
    }

    const professor = await prisma.usuario.findUnique({
      where: { id: professorId }
    });

    if (!professor) {
      return res.status(404).json({ error: 'Professor não encontrado' });
    }

    if (professor.role !== 'PROFESSOR') {
      return res.status(400).json({ error: 'O usuário informado não é um professor' });
    }

    const turma = await prisma.turma.update({
      where: { id: Number.parseInt(id) },
      data: { professorId },
      include: {
        professor: {
          select: { id: true, nome: true, email: true }
        }
      }
    });

    res.json({ message: 'Professor atualizado com sucesso', turma });
  } catch (error) {
    console.error('Erro ao atualizar professor:', error);
    res.status(500).json({ error: 'Erro ao atualizar professor' });
  }
}

// Remove o professor da turma
export async function removerProfessor(req, res) {
  const { id } = req.params;

  try {
    const turmaExistente = await prisma.turma.findUnique({
      where: { id: Number.parseInt(id) }
    });

    if (!turmaExistente) {
      return res.status(404).json({ error: 'Turma não encontrada' });
    }

    if (!turmaExistente.professorId) {
      return res.status(400).json({ error: 'A turma não possui professor vinculado' });
    }

    const turma = await prisma.turma.update({
      where: { id: Number.parseInt(id) },
      data: { professorId: null },
      include: {
        escola: {
          select: { id: true, nome: true }
        }
      }
    });

    res.json({ message: 'Professor removido da turma com sucesso', turma });
  } catch (error) {
    console.error('Erro ao remover professor:', error);
    res.status(500).json({ error: 'Erro ao remover professor' });
  }
}

// Adiciona um aluno à turma
export async function adicionarAluno(req, res) {
  const { id } = req.params;
  const { alunoId } = req.body;

  if (!alunoId) {
    return res.status(400).json({ error: 'Campo obrigatório: alunoId' });
  }

  try {
    const turmaExistente = await prisma.turma.findUnique({
      where: { id: Number.parseInt(id) }
    });

    if (!turmaExistente) {
      return res.status(404).json({ error: 'Turma não encontrada' });
    }

    const aluno = await prisma.usuario.findUnique({
      where: { id: alunoId }
    });

    if (!aluno) {
      return res.status(404).json({ error: 'Aluno não encontrado' });
    }

    if (aluno.role !== 'ALUNO') {
      return res.status(400).json({ error: 'O usuário informado não é um aluno' });
    }

    const alunoNaTurma = await prisma.turmaAluno.findUnique({
      where: {
        alunoId_turmaId: {
          alunoId,
          turmaId: Number.parseInt(id)
        }
      }
    });

    if (alunoNaTurma) {
      return res.status(400).json({ error: 'Aluno já está matriculado nesta turma' });
    }

    const turmaAluno = await prisma.turmaAluno.create({
      data: {
        alunoId,
        turmaId: Number.parseInt(id)
      },
      include: {
        aluno: {
          select: { id: true, nome: true, email: true, matricula: true }
        }
      }
    });

    res.status(201).json({ message: 'Aluno adicionado com sucesso', turmaAluno });
  } catch (error) {
    console.error('Erro ao adicionar aluno:', error);
    res.status(500).json({ error: 'Erro ao adicionar aluno' });
  }
}

// Remove um aluno da turma
export async function removerAluno(req, res) {
  const { id, alunoId } = req.params;

  try {
    const turmaAluno = await prisma.turmaAluno.findUnique({
      where: {
        alunoId_turmaId: {
          alunoId: Number.parseInt(alunoId),
          turmaId: Number.parseInt(id)
        }
      }
    });

    if (!turmaAluno) {
      return res.status(404).json({ error: 'Aluno não está matriculado nesta turma' });
    }

    await prisma.turmaAluno.delete({
      where: {
        alunoId_turmaId: {
          alunoId: Number.parseInt(alunoId),
          turmaId: Number.parseInt(id)
        }
      }
    });

    res.json({ message: 'Aluno removido da turma com sucesso' });
  } catch (error) {
    console.error('Erro ao remover aluno:', error);
    res.status(500).json({ error: 'Erro ao remover aluno' });
  }
}

// Retorna todas as turmas de um professor
export async function getByProfessorId(req, res) {
  const { professorId } = req.params;

  try {
    const professor = await prisma.usuario.findUnique({
      where: { id: Number.parseInt(professorId) }
    });

    if (!professor) {
      return res.status(404).json({ error: 'Professor não encontrado' });
    }

    const turmas = await prisma.turma.findMany({
      where: { professorId: Number.parseInt(professorId) },
      include: {
        escola: {
          select: { id: true, nome: true }
        },
        professor: {
          select: { id: true, nome: true, email: true }
        },
        alunos: {
          include: {
            aluno: {
              select: { id: true, nome: true, email: true, matricula: true }
            }
          }
        }
      }
    });

    res.json(turmas);
  } catch (error) {
    console.error('Erro ao buscar turmas do professor:', error);
    res.status(500).json({ error: 'Erro ao buscar turmas do professor' });
  }
}

// Retorna todas as turmas de um aluno
export async function getByAlunoId(req, res) {
  const { alunoId } = req.params;

  try {
    const aluno = await prisma.usuario.findUnique({
      where: { id: Number.parseInt(alunoId) }
    });

    if (!aluno) {
      return res.status(404).json({ error: 'Aluno não encontrado' });
    }

    const turmas = await prisma.turma.findMany({
      where: {
        alunos: {
          some: {
            alunoId: Number.parseInt(alunoId)
          }
        }
      },
      include: {
        escola: {
          select: { id: true, nome: true }
        },
        professor: {
          select: { id: true, nome: true, email: true }
        },
        alunos: {
          include: {
            aluno: {
              select: { id: true, nome: true, email: true, matricula: true }
            }
          }
        }
      }
    });

    res.json(turmas);
  } catch (error) {
    console.error('Erro ao buscar turmas do aluno:', error);
    res.status(500).json({ error: 'Erro ao buscar turmas do aluno' });
  }
}
