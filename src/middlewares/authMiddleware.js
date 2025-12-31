import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'sua_chave_secreta_aqui';

export const autenticar = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader) {
      return res.status(401).json({ 
        error: 'Token não fornecido' 
      });
    }

    const [, token] = authHeader.split(' ');

    if (!token) {
      return res.status(401).json({ 
        error: 'Token mal formatado' 
      });
    }

    const decoded = jwt.verify(token, JWT_SECRET);

    req.usuario = decoded;

    return next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ 
        error: 'Token expirado' 
      });
    }
    
    return res.status(401).json({ 
      error: 'Token inválido' 
    });
  }
};

export const autorizarRoles = (...rolesPermitidas) => {
  return (req, res, next) => {
    if (!req.usuario) {
      return res.status(401).json({ 
        error: 'Usuário não autenticado' 
      });
    }

    if (!rolesPermitidas.includes(req.usuario.role)) {
      return res.status(403).json({ 
        error: 'Acesso não autorizado para este tipo de usuário' 
      });
    }

    return next();
  };
};
