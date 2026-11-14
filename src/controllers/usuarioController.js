import * as service from '../services/usuarioService.js';

const requestData = (req) => ({
  body: req.body,
  params: req.params,
  query: req.query,
  usuario: req.usuario
});

export const criarUsuario = async (req, res) => {
  try {
    const resultado = await service.criarUsuario(requestData(req));
    return res.status(201).json(resultado);
  } catch (error) {
    return res.status(error.statusCode || 500).json(
      error.body || { error: 'Erro interno do servidor' }
    );
  }
};

export const listarUsuarios = async (req, res) => {
  try {
    const resultado = await service.listarUsuarios(requestData(req));
    return res.status(200).json(resultado);
  } catch (error) {
    return res.status(error.statusCode || 500).json(
      error.body || { error: 'Erro interno do servidor' }
    );
  }
};

export const buscarUsuario = async (req, res) => {
  try {
    const resultado = await service.buscarUsuario(requestData(req));
    return res.status(200).json(resultado);
  } catch (error) {
    return res.status(error.statusCode || 500).json(
      error.body || { error: 'Erro interno do servidor' }
    );
  }
};

export const atualizarUsuario = async (req, res) => {
  try {
    const resultado = await service.atualizarUsuario(requestData(req));
    return res.status(200).json(resultado);
  } catch (error) {
    return res.status(error.statusCode || 500).json(
      error.body || { error: 'Erro interno do servidor' }
    );
  }
};

export const deletarUsuario = async (req, res) => {
  try {
    const resultado = await service.deletarUsuario(requestData(req));
    return res.status(200).json(resultado);
  } catch (error) {
    return res.status(error.statusCode || 500).json(
      error.body || { error: 'Erro interno do servidor' }
    );
  }
};

export const reenviarConvite = async (req, res) => {
  try {
    const resultado = await service.reenviarConvite(requestData(req));
    return res.status(200).json(resultado);
  } catch (error) {
    return res.status(error.statusCode || 500).json(
      error.body || { error: 'Erro interno do servidor' }
    );
  }
};

export const completarCadastro = async (req, res) => {
  try {
    const resultado = await service.completarCadastro(requestData(req));
    return res.status(200).json(resultado);
  } catch (error) {
    return res.status(error.statusCode || 500).json(
      error.body || { error: 'Erro interno do servidor' }
    );
  }
};

export const verificarToken = async (req, res) => {
  try {
    const resultado = await service.verificarToken(requestData(req));
    return res.status(200).json(resultado);
  } catch (error) {
    return res.status(error.statusCode || 500).json(
      error.body || { error: 'Erro interno do servidor' }
    );
  }
};

export const alterarSenha = async (req, res) => {
  try {
    const resultado = await service.alterarSenha(requestData(req));
    return res.status(200).json(resultado);
  } catch (error) {
    return res.status(error.statusCode || 500).json(
      error.body || { error: 'Erro interno do servidor' }
    );
  }
};
