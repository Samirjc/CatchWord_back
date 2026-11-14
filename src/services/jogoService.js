import { ServiceError } from "./ServiceError.js";
import usuarioRepository from "../repositories/usuarioRepository.js";
import jogoRepository from "../repositories/jogoRepository.js";

function calcularIncrementos(deltaLinha, deltaColuna) {
  let incLinha = 0;
  let incColuna = 0;

  if (deltaLinha !== 0) {
    incLinha = deltaLinha > 0 ? 1 : -1;
  }

  if (deltaColuna !== 0) {
    incColuna = deltaColuna > 0 ? 1 : -1;
  }

  return { incLinha, incColuna };
}

function colocarPalavra(tabuleiro, palavraData, largura, altura) {
  const { palavra, linhaInicio, colunaInicio, linhaFim, colunaFim } =
    palavraData;

  const deltaLinha = linhaFim - linhaInicio;
  const deltaColuna = colunaFim - colunaInicio;
  const { incLinha, incColuna } = calcularIncrementos(deltaLinha, deltaColuna);

  let linha = linhaInicio;
  let coluna = colunaInicio;

  for (const letra of palavra) {
    if (linha >= 0 && linha < altura && coluna >= 0 && coluna < largura) {
      tabuleiro[linha][coluna] = letra.toUpperCase();
    }

    linha += incLinha;
    coluna += incColuna;
  }
}

function preencherCelulasVazias(tabuleiro, largura, altura) {
  const letras = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

  for (let linha = 0; linha < altura; linha += 1) {
    for (let coluna = 0; coluna < largura; coluna += 1) {
      if (tabuleiro[linha][coluna] === "") {
        tabuleiro[linha][coluna] =
          letras[Math.floor(Math.random() * letras.length)];
      }
    }
  }
}

function gerarTabuleiro(largura, altura, palavras) {
  const tabuleiro = new Array(altura)
    .fill()
    .map(() => new Array(largura).fill(""));

  for (const palavra of palavras) {
    colocarPalavra(tabuleiro, palavra, largura, altura);
  }

  preencherCelulasVazias(tabuleiro, largura, altura);
  return tabuleiro;
}

function validarPalavras(palavras, largura, altura) {
  for (const palavraData of palavras) {
    const { palavra, linhaInicio, colunaInicio, linhaFim, colunaFim } =
      palavraData;

    if (
      linhaInicio < 0 ||
      linhaInicio >= altura ||
      colunaInicio < 0 ||
      colunaInicio >= largura ||
      linhaFim < 0 ||
      linhaFim >= altura ||
      colunaFim < 0 ||
      colunaFim >= largura
    ) {
      return `Palavra "${palavra}": coordenadas fora dos limites do tabuleiro`;
    }

    const deltaLinha = Math.abs(linhaFim - linhaInicio);
    const deltaColuna = Math.abs(colunaFim - colunaInicio);
    const comprimentoEsperado = Math.max(deltaLinha, deltaColuna) + 1;

    if (comprimentoEsperado !== palavra.length) {
      return `Palavra "${palavra}": comprimento (${palavra.length}) não confere com a distância das coordenadas (${comprimentoEsperado})`;
    }

    if (deltaLinha !== 0 && deltaColuna !== 0 && deltaLinha !== deltaColuna) {
      return `Palavra "${palavra}": direção inválida. Use apenas horizontal, vertical ou diagonal (45°)`;
    }
  }

  return null;
}

export async function criarJogo(input) {
  try {
    const { titulo, descricao, tema, dificuldade, largura, altura, palavras } =
      input.body;
    const professorId = input.usuario.id;

    if (!titulo || !tema || !palavras || palavras.length === 0) {
      throw new ServiceError(400, {
        success: false,
        error: "Título, tema e pelo menos uma palavra são obrigatórios",
      });
    }

    const larguraFinal = largura || 15;
    const alturaFinal = altura || 15;

    if (
      larguraFinal < 5 ||
      larguraFinal > 30 ||
      alturaFinal < 5 ||
      alturaFinal > 30
    ) {
      throw new ServiceError(400, {
        success: false,
        error: "Largura e altura devem estar entre 5 e 30",
      });
    }

    const erroValidacao = validarPalavras(palavras, larguraFinal, alturaFinal);

    if (erroValidacao) {
      throw new ServiceError(400, {
        success: false,
        error: erroValidacao,
      });
    }

    const professor = await usuarioRepository.buscarUsuarioPorId(professorId);

    if (!professor?.role || professor.role !== "PROFESSOR") {
      throw new ServiceError(403, {
        success: false,
        error: "Apenas professores podem criar jogos",
      });
    }

    const tabuleiro = gerarTabuleiro(larguraFinal, alturaFinal, palavras);

    const novoJogo = await jogoRepository.criar(
      {
        titulo,
        descricao,
        tema,
        dificuldade: dificuldade || "FACIL",
        largura: larguraFinal,
        altura: alturaFinal,
        tabuleiro,
        professorId,
      },
      palavras.map((palavra) => ({
        palavra: palavra.palavra.toUpperCase(),
        linhaInicio: palavra.linhaInicio,
        colunaInicio: palavra.colunaInicio,
        linhaFim: palavra.linhaFim,
        colunaFim: palavra.colunaFim,
      })),
    );

    return {
      success: true,
      message: "Jogo criado com sucesso",
      jogo: novoJogo,
    };
  } catch (error) {
    if (error instanceof ServiceError) {
      throw error;
    }

    console.error("Erro ao criar jogo:", error);
    throw new ServiceError(500, {
      success: false,
      error: "Erro interno do servidor",
    });
  }
}

export async function listarJogos(input) {
  try {
    const professorId = input.usuario.id;
    const { ativo } = input.query;
    const jogos = await jogoRepository.listarDoProfessor(
      professorId,
      ativo === undefined ? undefined : ativo === "true",
    );

    return {
      success: true,
      jogos,
    };
  } catch (error) {
    if (error instanceof ServiceError) {
      throw error;
    }

    console.error("Erro ao listar jogos:", error);
    throw new ServiceError(500, {
      success: false,
      error: "Erro interno do servidor",
    });
  }
}

export async function buscarJogo(input) {
  try {
    const id = Number.parseInt(input.params.id);
    const professorId = input.usuario.id;

    const jogo = await jogoRepository.buscarDoProfessor(id, professorId);

    if (!jogo) {
      throw new ServiceError(404, {
        success: false,
        error: "Jogo não encontrado",
      });
    }

    return {
      success: true,
      jogo,
    };
  } catch (error) {
    if (error instanceof ServiceError) {
      throw error;
    }

    console.error("Erro ao buscar jogo:", error);
    throw new ServiceError(500, {
      success: false,
      error: "Erro interno do servidor",
    });
  }
}

export async function atualizarJogo(input) {
  try {
    const id = Number.parseInt(input.params.id);
    const { titulo, descricao, dificuldade, ativo } = input.body;
    const professorId = input.usuario.id;

    const jogoExistente = await jogoRepository.buscarDoProfessor(
      id,
      professorId,
    );

    if (!jogoExistente) {
      throw new ServiceError(404, {
        success: false,
        error: "Jogo não encontrado",
      });
    }

    const jogoAtualizado = await jogoRepository.atualizar(id, {
      titulo,
      descricao,
      dificuldade,
      ativo,
    });

    return {
      success: true,
      message: "Jogo atualizado com sucesso",
      jogo: jogoAtualizado,
    };
  } catch (error) {
    if (error instanceof ServiceError) {
      throw error;
    }

    console.error("Erro ao atualizar jogo:", error);
    throw new ServiceError(500, {
      success: false,
      error: "Erro interno do servidor",
    });
  }
}

export async function deletarJogo(input) {
  try {
    const id = Number.parseInt(input.params.id);
    const professorId = input.usuario.id;

    const jogo = await jogoRepository.buscarDoProfessorComPartidas(
      id,
      professorId,
    );

    if (!jogo) {
      throw new ServiceError(404, {
        success: false,
        error: "Jogo não encontrado",
      });
    }

    if (jogo.partidas.length > 0) {
      throw new ServiceError(400, {
        success: false,
        error: "Não é possível deletar um jogo que possui partidas associadas",
      });
    }

    await jogoRepository.deletar(id);

    return {
      success: true,
      message: "Jogo deletado com sucesso",
    };
  } catch (error) {
    if (error instanceof ServiceError) {
      throw error;
    }

    console.error("Erro ao deletar jogo:", error);
    throw new ServiceError(500, {
      success: false,
      error: "Erro interno do servidor",
    });
  }
}

export async function buscarTabuleiro(input) {
  try {
    const id = Number.parseInt(input.params.id);

    const jogo = await jogoRepository.buscarPorId(id);

    if (!jogo) {
      throw new ServiceError(404, {
        success: false,
        error: "Jogo não encontrado",
      });
    }

    return {
      success: true,
      jogo,
    };
  } catch (error) {
    if (error instanceof ServiceError) {
      throw error;
    }

    console.error("Erro ao buscar tabuleiro:", error);
    throw new ServiceError(500, {
      success: false,
      error: "Erro interno do servidor",
    });
  }
}
