import * as service from '../services/jogoService.js';

const requestData = (req) => ({
  body: req.body,
  params: req.params,
  query: req.query,
  usuario: req.usuario
});

export const criarJogo = async (req, res) => {
  try {
    return res.status(201).json(await service.criarJogo(requestData(req)));
  } catch (error) {
    return res.status(error.statusCode || 500).json(
      error.body || { success: false, error: 'Erro interno do servidor' }
    );
  }
};

export const listarJogos = async (req, res) => {
  try {
    return res.status(200).json(await service.listarJogos(requestData(req)));
  } catch (error) {
    return res.status(error.statusCode || 500).json(
      error.body || { success: false, error: 'Erro interno do servidor' }
    );
  }
};

export const buscarJogo = async (req, res) => {
  try {
    return res.status(200).json(await service.buscarJogo(requestData(req)));
  } catch (error) {
    return res.status(error.statusCode || 500).json(
      error.body || { success: false, error: 'Erro interno do servidor' }
    );
  }
};

export const atualizarJogo = async (req, res) => {
  try {
    return res.status(200).json(
      await service.atualizarJogo(requestData(req))
    );
  } catch (error) {
    return res.status(error.statusCode || 500).json(
      error.body || { success: false, error: 'Erro interno do servidor' }
    );
  }
};

export const deletarJogo = async (req, res) => {
  try {
    return res.status(200).json(
      await service.deletarJogo(requestData(req))
    );
  } catch (error) {
    return res.status(error.statusCode || 500).json(
      error.body || { success: false, error: 'Erro interno do servidor' }
    );
  }
};

export const buscarTabuleiro = async (req, res) => {
  try {
    return res.status(200).json(
      await service.buscarTabuleiro(requestData(req))
    );
  } catch (error) {
    return res.status(error.statusCode || 500).json(
      error.body || { success: false, error: 'Erro interno do servidor' }
    );
  }
};
