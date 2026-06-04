const jwt = require('jsonwebtoken');

function autenticarToken(req, res, next) {
  const authorization = req.headers.authorization;

  if (!authorization) {
    return res.status(401).json({
      mensagem: 'Token não informado.'
    });
  }

  const [tipo, token] = authorization.split(' ');

  if (tipo !== 'Bearer' || !token) {
    return res.status(401).json({
      mensagem: 'Token não informado.'
    });
  }

  try {
    const jwtSecret = process.env.JWT_SECRET || 'bella-conecta-dev-secret';
    const usuario = jwt.verify(token, jwtSecret);

    req.usuario = usuario;

    return next();
  } catch (error) {
    return res.status(401).json({
      mensagem: 'Token inválido ou expirado.'
    });
  }
}

function autorizarPerfil(...perfisPermitidos) {
  return (req, res, next) => {
    if (!req.usuario) {
      return res.status(401).json({
        mensagem: 'Usuário não autenticado.'
      });
    }

    if (!perfisPermitidos.includes(req.usuario.perfil)) {
      return res.status(403).json({
        mensagem: 'Acesso não permitido para este perfil de usuário.'
      });
    }

    return next();
  };
}

module.exports = autenticarToken;
module.exports.autorizarPerfil = autorizarPerfil;
