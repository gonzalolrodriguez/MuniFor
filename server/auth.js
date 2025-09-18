/**
 * auth.js - autenticación y control de roles (middleware)
 * Usa JWT (access token) en header Authorization y refresh token en cookie (httpOnly).
 */
const jwt = require('jsonwebtoken');
const { Usuario } = require('./models');

const autenticar = async (req, res, next) => {
  try {
    const header = req.headers.authorization;
    if (!header) return res.status(401).json({ msg: 'No autorizado - token faltante' });
    const token = header.split(' ')[1];
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    const usuario = await Usuario.findById(payload.id).populate('rol');
    if (!usuario || !usuario.is_active) return res.status(401).json({ msg: 'Usuario inválido' });
    req.user = usuario;
    next();
  } catch (err) {
    return res.status(401).json({ msg: 'Token inválido' });
  }
};

const checkRole = (rolesPermitidos = []) => (req, res, next) => {
  if (!req.user) return res.status(401).json({ msg: 'No autorizado' });
  const nombreRol = req.user.rol && req.user.rol.nombre;
  if (!rolesPermitidos.includes(nombreRol)) return res.status(403).json({ msg: 'Acceso denegado' });
  next();
};

module.exports = { autenticar, checkRole };
