
/**
 * Rutas de autenticación: register, login, refresh, logout
 */
const express = require('express');
const router = express.Router();
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');
const { Usuario, Rol } = require('../models');

// Register básico (ciudadano)
router.post('/register', async (req, res) => {
  try {
    const { nombre, email, password } = req.body;
    if (!nombre || !email || !password) return res.status(400).json({ msg: 'Faltan datos' });
    const existente = await Usuario.findOne({ email });
    if (existente) return res.status(400).json({ msg: 'Email ya registrado' });

    const rolCiudadano = await Rol.findOne({ nombre: 'ciudadano' });
    if (!rolCiudadano) return res.status(500).json({ msg: 'Roles no inicializados. Ejecutar seedRoles.' });

    const hash = await bcrypt.hash(password, 10);
    const nuevo = await Usuario.create({ nombre, email, password_hash: hash, rol: rolCiudadano._id });
    return res.status(201).json({ msg: 'Usuario creado', usuario: { id: nuevo._id, email: nuevo.email } });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ msg: 'Error al registrar' });
  }
});

// Login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const usuario = await Usuario.findOne({ email }).populate('rol');
    if (!usuario) return res.status(401).json({ msg: 'Credenciales inválidas' });
    const ok = await bcrypt.compare(password, usuario.password_hash);
    if (!ok) return res.status(401).json({ msg: 'Credenciales inválidas' });

    const payload = { id: usuario._id, rol: usuario.rol.nombre };
    const accessToken = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '15m' });
    const refreshToken = jwt.sign(payload, process.env.REFRESH_SECRET, { expiresIn: '7d' });

    // generar uuid para la sesión
    const token_uuid = uuidv4();

    // Si el usuario es admin, forzamos una sola sesión: reemplazamos dispositivos previos.
    if (usuario.rol && usuario.rol.nombre === 'admin') {
      usuario.dispositivos = [{ token_uuid, ultimo_acceso: new Date() }];
    } else {
      usuario.dispositivos.push({ token_uuid, ultimo_acceso: new Date() });
    }
    await usuario.save();

    // En producción: cookie secure, sameSite=strict, dominio
    res.cookie('refreshToken', refreshToken, { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'strict', maxAge: 7 * 24 * 60 * 60 * 1000 });
    return res.json({ accessToken, sessionId: token_uuid });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ msg: 'Error en login' });
  }
});

// Refresh token
router.post('/refresh', async (req, res) => {
  try {
    const token = req.cookies.refreshToken;
    if (!token) return res.status(401).json({ msg: 'Refresh token faltante' });
    const payload = jwt.verify(token, process.env.REFRESH_SECRET);
    const usuario = await Usuario.findById(payload.id).populate('rol');
    if (!usuario) return res.status(401).json({ msg: 'Usuario inválido' });
    const newPayload = { id: usuario._id, rol: usuario.rol.nombre };
    const accessToken = jwt.sign(newPayload, process.env.JWT_SECRET, { expiresIn: '15m' });
    return res.json({ accessToken });
  } catch (err) {
    console.error(err);
    return res.status(401).json({ msg: 'Refresh token inválido' });
  }
});

// Logout - eliminar refresh token de cookie y limpiar dispositivos
router.post('/logout', async (req, res) => {
  try {
    const token = req.cookies.refreshToken;
    res.clearCookie('refreshToken');
    // Opcional: si se envía sessionId en body, remover de dispositivos
    const { sessionId, userId } = req.body || {};
    if (userId && sessionId) {
      const usuario = await Usuario.findById(userId);
      if (usuario) {
        usuario.dispositivos = (usuario.dispositivos || []).filter(d => d.token_uuid !== sessionId);
        await usuario.save();
      }
    }
    return res.json({ msg: 'Sesión cerrada' });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ msg: 'Error al cerrar sesión' });
  }
});

module.exports = router;


// Obtener perfil del usuario (me)
router.get('/me', async (req, res) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader) return res.status(401).json({ msg: 'No autorizado' });
    const token = authHeader.split(' ')[1];
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    const usuario = await Usuario.findById(payload.id).select('-password_hash').populate('rol');
    if (!usuario) return res.status(404).json({ msg: 'Usuario no encontrado' });
    return res.json({ usuario });
  } catch (err) {
    return res.status(401).json({ msg: 'Token inválido' });
  }
});
