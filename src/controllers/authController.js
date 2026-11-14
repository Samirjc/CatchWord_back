import * as service from '../services/authService.js';

export const login = async (req, res) => {
  try {
    const resultado = await service.login({
      body: req.body,
      params: req.params,
      query: req.query,
      usuario: req.usuario
    });

    return res.status(200).json(resultado);
  } catch (error) {
    return res.status(error.statusCode || 500).json(
      error.body || { error: 'Erro interno do servidor' }
    );
  }
};
