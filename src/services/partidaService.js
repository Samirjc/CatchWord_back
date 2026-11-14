import { ServiceError } from "./ServiceError.js";
import jogoRepository from "../repositories/jogoRepository.js";
import turmaRepository from "../repositories/turmaRepository.js";
import partidaRepository from "../repositories/partidaRepository.js";

export async function criarPartida(input) {
  try {
    const { nome, jogoId, turmaId, inicio, fim } = input.body;
    const usuarioId = input.usuario.id;

    const jogo = await jogoRepository.buscarJogoPorId(jogoId);

    if (!jogo) {
      throw new ServiceError(404, { error: "Jogo não encontrado" });
    }

    if (jogo.professorId !== usuarioId) {
      throw new ServiceError(403, {
        error: "Você não tem permissão para usar este jogo",
      });
    }

    const turma = await turmaRepository.buscarTurmaPorId(turmaId);

    if (!turma) {
      throw new ServiceError(404, { error: "Turma não encontrada" });
    }

    if (turma.professorId !== usuarioId) {
      throw new ServiceError(403, {
        error: "Você não é professor desta turma",
      });
    }

    return await partidaRepository.criarPartida({
      nome, jogoId, turmaId,
      inicio: inicio ? new Date(inicio) : null,
      fim: fim ? new Date(fim) : null,
      status: "CRIADA",
    });
  } catch (error) {
    if (error instanceof ServiceError) {
      throw error;
    }

    console.error("Erro ao criar partida:", error);
    throw new ServiceError(500, { error: "Erro ao criar partida" });
  }
}

export async function listarPartidasPorTurma(input) {
  try {
    const turmaId = Number.parseInt(input.params.turmaId);

    return await partidaRepository.listarPartidasPorTurma(turmaId);
  } catch (error) {
    console.error("Erro ao listar partidas:", error);
    throw new ServiceError(500, { error: "Erro ao listar partidas" });
  }
}

export async function buscarPartidaPorId(input) {
  try {
    const id = Number.parseInt(input.params.id);
    const partida = await partidaRepository.buscarPartidaPorId(id);

    if (!partida) {
      throw new ServiceError(404, {
        error: "Partida não encontrada",
      });
    }

    const agora = new Date();

    if (partida.inicio && new Date(partida.inicio) > agora) {
      throw new ServiceError(403, {
        error: "Esta partida ainda não começou",
        code: "PARTIDA_NAO_INICIADA",
        inicio: partida.inicio,
      });
    }

    if (partida.fim && new Date(partida.fim) < agora) {
      throw new ServiceError(403, {
        error: "Esta partida já foi encerrada",
        code: "PARTIDA_ENCERRADA",
        fim: partida.fim,
      });
    }

    return partida;
  } catch (error) {
    if (error instanceof ServiceError) {
      throw error;
    }

    console.error("Erro ao buscar partida:", error);
    throw new ServiceError(500, { error: "Erro ao buscar partida" });
  }
}

export async function atualizarPartida(input) {
  try {
    const id = Number.parseInt(input.params.id);
    const { nome, inicio, fim, status } = input.body;

    return await partidaRepository.atualizarPartida(id, {
      nome, inicio: inicio ? new Date(inicio) : undefined,
      fim: fim ? new Date(fim) : undefined, status
    });
  } catch (error) {
    console.error("Erro ao atualizar partida:", error);
    throw new ServiceError(500, { error: "Erro ao atualizar partida" });
  }
}

export async function excluirPartida(input) {
  try {
    const id = Number.parseInt(input.params.id);
    const estatisticas = await partidaRepository.contarEstatisticas(id);

    if (estatisticas > 0) {
      throw new ServiceError(400, {
        error: "Não é possível excluir uma partida que já foi jogada",
      });
    }

    await partidaRepository.deletarPartida(id);

    return { message: "Partida excluída com sucesso" };
  } catch (error) {
    if (error instanceof ServiceError) {
      throw error;
    }

    console.error("Erro ao excluir partida:", error);
    throw new ServiceError(500, { error: "Erro ao excluir partida" });
  }
}

export async function registrarEstatistica(input) {
  try {
    const partidaId = Number.parseInt(input.params.partidaId);
    const { pontuacao, palavrasAchadas, inicio, fim } = input.body;
    const alunoId = input.usuario.id;

    const partida = await partidaRepository.buscarPartidaComAlunos(partidaId);

    if (!partida) {
      throw new ServiceError(404, {
        error: "Partida não encontrada",
      });
    }

    const alunoNaTurma = partida.turma.alunos.some(
      (turmaAluno) => turmaAluno.alunoId === alunoId,
    );

    if (!alunoNaTurma) {
      throw new ServiceError(403, {
        error: "Você não está matriculado nesta turma",
      });
    }

    const estatisticaExistente = await partidaRepository.buscarEstatistica(partidaId, alunoId);

    if (estatisticaExistente) {
      if (pontuacao > estatisticaExistente.pontuacao) {
        return await partidaRepository.atualizarEstatistica(estatisticaExistente.id, {
          pontuacao, palavrasAchadas, inicio: new Date(inicio), fim: new Date(fim)
        });
      }

      return estatisticaExistente;
    }

    const estatistica = await partidaRepository.criarEstatistica({
      pontuacao, palavrasAchadas, inicio: new Date(inicio), fim: new Date(fim),
      alunoId, partidaId
    });

    return {
      statusCode: 201,
      body: estatistica,
    };
  } catch (error) {
    if (error instanceof ServiceError) {
      throw error;
    }

    console.error("Erro ao registrar estatística:", error);
    throw new ServiceError(500, {
      error: "Erro ao registrar estatística",
    });
  }
}

export async function buscarEstatisticasPartida(input) {
  try {
    const partidaId = Number.parseInt(input.params.partidaId);

    return await partidaRepository.listarEstatisticasPorPartida(partidaId);
  } catch (error) {
    console.error("Erro ao buscar estatísticas:", error);
    throw new ServiceError(500, {
      error: "Erro ao buscar estatísticas",
    });
  }
}

export async function buscarMinhaEstatistica(input) {
  try {
    const partidaId = Number.parseInt(input.params.partidaId);
    const alunoId = input.usuario.id;

    return await partidaRepository.buscarEstatistica(partidaId, alunoId);
  } catch (error) {
    console.error("Erro ao buscar estatística:", error);
    throw new ServiceError(500, {
      error: "Erro ao buscar estatística",
    });
  }
}
