/**
 * Rutas de reportes y subida de imágenes
 */
const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { autenticar, checkRole } = require('../auth');
const { Reporte, Ubicacion, ImagenReporte } = require('../models');

// uploads configuration (almacenamiento local - para demo)
const UPLOADS_DIR = path.join(__dirname, '..', 'uploads');
if (!fs.existsSync(UPLOADS_DIR)) fs.mkdirSync(UPLOADS_DIR, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, UPLOADS_DIR),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    const name = `${Date.now()}-${Math.round(Math.random() * 1e9)}${ext}`;
    cb(null, name);
  }
});
const upload = multer({ storage });

// Crear reporte (autenticado)
router.post('/', autenticar, async (req, res) => {
  try {
    const { titulo, descripcion, tipo_reporte_id, lat, lng, direccion } = req.body;
    if (!titulo) return res.status(400).json({ msg: 'Falta título' });

    let ubic;
    if (lat && lng) {
      ubic = await Ubicacion.create({ tipo: 'Point', coordenadas: [parseFloat(lng), parseFloat(lat)], direccion });
    }
    const reporte = await Reporte.create({
      titulo,
      descripcion,
      tipo_reporte: tipo_reporte_id || null,
      usuario: req.user._id,
      ubicacion: ubic ? ubic._id : null
    });
    return res.status(201).json({ reporte });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ msg: 'Error creando reporte' });
  }
});

// Subir imágenes para un reporte (autenticado)
router.post('/:id/imagenes', autenticar, upload.array('fotos', 6), async (req, res) => {
  try {
    const reporteId = req.params.id;
    const files = req.files || [];
    const creadas = [];
    for (const f of files) {
      const url = `/uploads/${f.filename}`;
      const doc = await ImagenReporte.create({ reporte: reporteId, url, descripcion: f.originalname });
      creadas.push(doc);
    }
    return res.json({ creadas });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ msg: 'Error subiendo imágenes' });
  }
});

// Listar reportes (operador/admin)
router.get('/', autenticar, checkRole(['operador', 'admin']), async (req, res) => {
  try {
    const reportes = await Reporte.find({ is_active: true }).populate('usuario tipo_reporte ubicacion').sort({ createdAt: -1 }).lean();
    return res.json({ reportes });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ msg: 'Error listando reportes' });
  }
});

// Obtener un reporte público (opcional)
router.get('/:id', autenticar, async (req, res) => {
  try {
    const reporte = await Reporte.findById(req.params.id).populate('usuario tipo_reporte ubicacion');
    if (!reporte) return res.status(404).json({ msg: 'No encontrado' });
    return res.json({ reporte });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ msg: 'Error obteniendo reporte' });
  }
});

module.exports = router;
