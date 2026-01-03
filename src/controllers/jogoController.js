import prisma from '../db.js';

// Função auxiliar para calcular incrementos de direção
const calcularIncrementos = (deltaLinha, deltaColuna) => {
  let incLinha = 0;
  let incColuna = 0;
  
  if (deltaLinha !== 0) {
    incLinha = deltaLinha > 0 ? 1 : -1;
  }
  if (deltaColuna !== 0) {
    incColuna = deltaColuna > 0 ? 1 : -1;
  }
  
  return { incLinha, incColuna };
};

// Função auxiliar para colocar uma palavra no tabuleiro
const colocarPalavra = (tabuleiro, palavraData, largura, altura) => {
  const { palavra, linhaInicio, colunaInicio, linhaFim, colunaFim } = palavraData;
  
  // Calcular direção baseada nas coordenadas
  const deltaLinha = linhaFim - linhaInicio;
  const deltaColuna = colunaFim - colunaInicio;
  
  const { incLinha, incColuna } = calcularIncrementos(deltaLinha, deltaColuna);
  
  // Colocar cada letra da palavra
  let linha = linhaInicio;
  let coluna = colunaInicio;
  
  for (const letra of palavra) {
    if (linha >= 0 && linha < altura && coluna >= 0 && coluna < largura) {
      tabuleiro[linha][coluna] = letra.toUpperCase();
    }
    linha += incLinha;
    coluna += incColuna;
  }
};

// Função auxiliar para preencher células vazias
const preencherCelulasVazias = (tabuleiro, largura, altura) => {
  const letras = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  for (let i = 0; i < altura; i++) {
    for (let j = 0; j < largura; j++) {
      if (tabuleiro[i][j] === '') {
        tabuleiro[i][j] = letras[Math.floor(Math.random() * letras.length)];
      }
    }
  }
};

// Função auxiliar para gerar tabuleiro
const gerarTabuleiro = (largura, altura, palavras) => {
  // Criar matriz vazia
  const tabuleiro = new Array(altura).fill().map(() => new Array(largura).fill(''));
  
  // Colocar palavras no tabuleiro
  for (const palavraData of palavras) {
    colocarPalavra(tabuleiro, palavraData, largura, altura);
  }
  
  // Preencher células vazias com letras aleatórias
  preencherCelulasVazias(tabuleiro, largura, altura);
  
  return tabuleiro;
};

// Função auxiliar para validar posições das palavras
const validarPalavras = (palavras, largura, altura) => {
  for (const palavraData of palavras) {
    const { palavra, linhaInicio, colunaInicio, linhaFim, colunaFim } = palavraData;
    
    // Verificar se as coordenadas estão dentro do tabuleiro
    if (linhaInicio < 0 || linhaInicio >= altura || 
        colunaInicio < 0 || colunaInicio >= largura ||
        linhaFim < 0 || linhaFim >= altura || 
        colunaFim < 0 || colunaFim >= largura) {
      return `Palavra "${palavra}": coordenadas fora dos limites do tabuleiro`;
    }
    
    // Calcular comprimento esperado
    const deltaLinha = Math.abs(linhaFim - linhaInicio);
    const deltaColuna = Math.abs(colunaFim - colunaInicio);
    const comprimentoEsperado = Math.max(deltaLinha, deltaColuna) + 1;
    
    if (comprimentoEsperado !== palavra.length) {
      return `Palavra "${palavra}": comprimento (${palavra.length}) não confere com a distância das coordenadas (${comprimentoEsperado})`;
    }
    
    // Verificar se a direção é válida (horizontal, vertical ou diagonal)
    if (deltaLinha !== 0 && deltaColuna !== 0 && deltaLinha !== deltaColuna) {
      return `Palavra "${palavra}": direção inválida. Use apenas horizontal, vertical ou diagonal (45°)`;
    }
  }
  
  return null;
};

// Criar jogo com tabuleiro
export const criarJogo = async (req, res) => {
  try {
    const { titulo, descricao, tema, dificuldade, largura, altura, palavras } = req.body;
    const professorId = req.usuario.id;

    // Validação de campos obrigatórios
    if (!titulo || !tema || !palavras || palavras.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'Título, tema e pelo menos uma palavra são obrigatórios'
      });
    }

    // Validar dimensões do tabuleiro
    const larguraFinal = largura || 15;
    const alturaFinal = altura || 15;
    
    if (larguraFinal < 5 || larguraFinal > 30 || alturaFinal < 5 || alturaFinal > 30) {
      return res.status(400).json({
        success: false,
        error: 'Largura e altura devem estar entre 5 e 30'
      });
    }

    // Validar palavras e coordenadas
    const erroValidacao = validarPalavras(palavras, larguraFinal, alturaFinal);
    if (erroValidacao) {
      return res.status(400).json({
        success: false,
        error: erroValidacao
      });
    }    // Verificar se o professor pertence à mesma escola (segurança)
    const professor = await prisma.usuario.findUnique({
      where: { id: professorId },
      select: { escolaId: true, role: true }
    });

    if (!professor?.role || professor.role !== 'PROFESSOR') {
      return res.status(403).json({
        success: false,
        error: 'Apenas professores podem criar jogos'
      });
    }

    // Gerar tabuleiro
    const tabuleiro = gerarTabuleiro(larguraFinal, alturaFinal, palavras);

    // Criar jogo no banco
    const novoJogo = await prisma.jogo.create({
      data: {
        titulo,
        descricao,
        tema,
        dificuldade: dificuldade || 'FACIL',
        largura: larguraFinal,
        altura: alturaFinal,
        tabuleiro: tabuleiro,
        professorId,
        palavras: {
          create: palavras.map(p => ({
            palavra: p.palavra.toUpperCase(),
            linhaInicio: p.linhaInicio,
            colunaInicio: p.colunaInicio,
            linhaFim: p.linhaFim,
            colunaFim: p.colunaFim
          }))
        }
      },
      include: {
        palavras: true,
        professor: {
          select: {
            id: true,
            nome: true,
            escola: {
              select: {
                id: true,
                nome: true
              }
            }
          }
        }
      }
    });

    return res.status(201).json({
      success: true,
      message: 'Jogo criado com sucesso',
      jogo: novoJogo
    });

  } catch (error) {
    console.error('Erro ao criar jogo:', error);
    return res.status(500).json({
      success: false,
      error: 'Erro interno do servidor'
    });
  }
};

// Listar jogos do professor
export const listarJogos = async (req, res) => {
  try {
    const professorId = req.usuario.id;
    const { ativo } = req.query;

    const where = { professorId };
    
    if (ativo !== undefined) {
      where.ativo = ativo === 'true';
    }

    const jogos = await prisma.jogo.findMany({
      where,
      select: {        id: true,
        titulo: true,
        descricao: true,
        tema: true,
        dificuldade: true,
        largura: true,
        altura: true,
        ativo: true,
        createdAt: true,
        updatedAt: true,
        _count: {
          select: {
            palavras: true,
            partidas: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    });

    return res.status(200).json({
      success: true,
      jogos
    });

  } catch (error) {
    console.error('Erro ao listar jogos:', error);
    return res.status(500).json({
      success: false,
      error: 'Erro interno do servidor'
    });
  }
};

// Buscar jogo por ID
export const buscarJogo = async (req, res) => {
  try {
    const { id } = req.params;
    const professorId = req.usuario.id;

    const jogo = await prisma.jogo.findFirst({
      where: {
        id: Number.parseInt(id),
        professorId
      },
      include: {
        palavras: {
          orderBy: {
            palavra: 'asc'
          }
        },
        partidas: {
          select: {
            id: true,
            nome: true,
            status: true,
            createdAt: true,
            turma: {
              select: {
                id: true,
                codigo: true,
                disciplina: true
              }
            },
            _count: {
              select: {
                estatisticas: true
              }
            }
          },
          orderBy: {
            createdAt: 'desc'
          }
        },
        professor: {
          select: {
            id: true,
            nome: true
          }
        }
      }
    });

    if (!jogo) {
      return res.status(404).json({
        success: false,
        error: 'Jogo não encontrado'
      });
    }

    return res.status(200).json({
      success: true,
      jogo
    });

  } catch (error) {
    console.error('Erro ao buscar jogo:', error);
    return res.status(500).json({
      success: false,
      error: 'Erro interno do servidor'
    });
  }
};

// Atualizar jogo
export const atualizarJogo = async (req, res) => {
  try {
    const { id } = req.params;
    const { titulo, descricao, dificuldade, ativo } = req.body;
    const professorId = req.usuario.id;

    // Verificar se o jogo existe e pertence ao professor
    const jogoExistente = await prisma.jogo.findFirst({
      where: {
        id: Number.parseInt(id),
        professorId
      }
    });

    if (!jogoExistente) {
      return res.status(404).json({
        success: false,
        error: 'Jogo não encontrado'
      });
    }

    // Atualizar apenas campos permitidos (não permite alterar tabuleiro/palavras)
    const jogoAtualizado = await prisma.jogo.update({
      where: { id: Number.parseInt(id) },
      data: {
        titulo,
        descricao,
        dificuldade,
        ativo
      },
      include: {
        palavras: true
      }
    });

    return res.status(200).json({
      success: true,
      message: 'Jogo atualizado com sucesso',
      jogo: jogoAtualizado
    });

  } catch (error) {
    console.error('Erro ao atualizar jogo:', error);
    return res.status(500).json({
      success: false,
      error: 'Erro interno do servidor'
    });
  }
};

// Deletar jogo
export const deletarJogo = async (req, res) => {
  try {
    const { id } = req.params;
    const professorId = req.usuario.id;

    // Verificar se o jogo existe e pertence ao professor
    const jogo = await prisma.jogo.findFirst({
      where: {
        id: Number.parseInt(id),
        professorId
      },
      include: {
        partidas: true
      }
    });

    if (!jogo) {
      return res.status(404).json({
        success: false,
        error: 'Jogo não encontrado'
      });
    }

    // Verificar se há partidas associadas
    if (jogo.partidas.length > 0) {
      return res.status(400).json({
        success: false,
        error: 'Não é possível deletar um jogo que possui partidas associadas'
      });
    }

    // Deletar jogo (palavras são deletadas automaticamente por cascade)
    await prisma.jogo.delete({
      where: { id: Number.parseInt(id) }
    });

    return res.status(200).json({
      success: true,
      message: 'Jogo deletado com sucesso'
    });

  } catch (error) {
    console.error('Erro ao deletar jogo:', error);
    return res.status(500).json({
      success: false,
      error: 'Erro interno do servidor'
    });
  }
};

// Buscar tabuleiro do jogo (para visualização/jogabilidade)
export const buscarTabuleiro = async (req, res) => {
  try {
    const { id } = req.params;

    const jogo = await prisma.jogo.findUnique({
      where: { id: Number.parseInt(id) },      select: {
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
            colunaFim: true
          }
        }
      }
    });

    if (!jogo) {
      return res.status(404).json({
        success: false,
        error: 'Jogo não encontrado'
      });
    }

    return res.status(200).json({
      success: true,
      jogo
    });

  } catch (error) {
    console.error('Erro ao buscar tabuleiro:', error);
    return res.status(500).json({
      success: false,
      error: 'Erro interno do servidor'
    });
  }
};
