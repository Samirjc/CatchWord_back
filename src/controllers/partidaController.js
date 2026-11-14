import * as service from '../services/partidaService.js';

const requestData = (req) => ({
  body: req.body,
  params: req.params,
  query: req.query,
  usuario: req.usuario
});

export const criarPartida = async (req, res) => {
  try {
    return res.status(201).json(
      await service.criarPartida(requestData(req))
    );
  } catch (error) {
    return res.status(error.statusCode || 500).json(
      error.body || { error: 'Erro ao criar partida' }
    );
  }
};

export const listarPartidasPorTurma = async (req, res) => {
  try {
    return res.status(200).json(
      await service.listarPartidasPorTurma(requestData(req))
    );
  } catch (error) {
    return res.status(error.statusCode || 500).json(
      error.body || { error: 'Erro ao listar partidas' }
    );
  }
};

export const buscarPartidaPorId = async (req, res) => {
  try {
    return res.status(200).json(
      await service.buscarPartidaPorId(requestData(req))
    );
  } catch (error) {
    return res.status(error.statusCode || 500).json(
      error.body || { error: 'Erro ao buscar partida' }
    );
  }
};

export const atualizarPartida = async (req, res) => {
  try {
    return res.status(200).json(
      await service.atualizarPartida(requestData(req))
    );
  } catch (error) {
    return res.status(error.statusCode || 500).json(
      error.body || { error: 'Erro ao atualizar partida' }
    );
  }
};

export const excluirPartida = async (req, res) => {
  try {
    return res.status(200).json(
      await service.excluirPartida(requestData(req))
    );
  } catch (error) {
    return res.status(error.statusCode || 500).json(
      error.body || { error: 'Erro ao excluir partida' }
    );
  }
};

export const registrarEstatistica = async (req, res) => {
  try {
    const resultado = await service.registrarEstatistica(requestData(req));

    if (
      resultado &&
      resultado.statusCode === 201 &&
      Object.prototype.hasOwnProperty.call(resultado, 'body')
    ) {
      return res.status(201).json(resultado.body);
    }

    return res.status(200).json(resultado);
  } catch (error) {
    return res.status(error.statusCode || 500).json(
      error.body || { error: 'Erro ao registrar estatística' }
    );
  }
};

export const buscarEstatisticasPartida = async (req, res) => {
  try {
    return res.status(200).json(
      await service.buscarEstatisticasPartida(requestData(req))
    );
  } catch (error) {
    return res.status(error.statusCode || 500).json(
      error.body || { error: 'Erro ao buscar estatísticas' }
    );
  }
};

export const buscarMinhaEstatistica = async (req, res) => {
  try {
    return res.status(200).json(
      await service.buscarMinhaEstatistica(requestData(req))
    );
  } catch (error) {
    return res.status(error.statusCode || 500).json(
      error.body || { error: 'Erro ao buscar estatística' }
    );
  }
};
