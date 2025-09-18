
/**
 * index.js - servidor Express principal
 */
require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const path = require('path');
const cookieParser = require('cookie-parser');
const cors = require('cors');

const authRoutes = require('./routes/auth');
const reportesRoutes = require('./routes/reportes');

const app = express();
const PORT = process.env.PORT || 4000;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// CORS: permitir frontend en desarrollo
app.use(cors({
  origin: process.env.CLIENT_ORIGIN || 'http://localhost:3000',
  credentials: true
}));

// Conexión a MongoDB
mongoose.connect(process.env.MONGO_URI, {})
  .then(() => console.log('Mongo conectado'))
  .catch(err => { console.error('Error Mongo:', err); });

// Rutas API
app.use('/api/auth', authRoutes);
app.use('/api/reportes', reportesRoutes);

// Servir uploads y carpeta pública
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
app.use(express.static(path.join(__dirname, '..', 'public')));

// SPA fallback
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'public', 'index.html'));
});

// Error handler
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ msg: 'Error interno' });
});

app.listen(PORT, () => {
  console.log(`Servidor en http://localhost:${PORT}`);
});
