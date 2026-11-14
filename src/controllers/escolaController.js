import * as service from '../services/escolaService.js';

export const getAll = async (req, res) => {
  try {
    const resultado = await service.getAll({
      body: req.body,
      params: req.params,
      query: req.query,
      usuario: req.usuario
    });

    return res.status(200).json(resultado);
  } catch (error) {
    return res.status(error.statusCode || 500).json(
      error.body || { error: 'Erro ao buscar escolas' }
    );
  }
};

export const getById = async (req, res) => {
  try {
    const resultado = await service.getById({
      body: req.body,
      params: req.params,
      query: req.query,
      usuario: req.usuario
    });

    return res.status(200).json(resultado);
  } catch (error) {
    return res.status(error.statusCode || 500).json(
      error.body || { error: 'Erro ao buscar escola' }
    );
  }
};

export const create = async (req, res) => {
  try {
    const resultado = await service.create({
      body: req.body,
      params: req.params,
      query: req.query,
      usuario: req.usuario
    });

    return res.status(201).json(resultado);
  } catch (error) {
    return res.status(error.statusCode || 500).json(
      error.body || { error: 'Erro ao criar escola, endereço e coordenador' }
    );
  }
};
