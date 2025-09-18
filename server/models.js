
/**
 * models.js - Mongoose schemas para la demo
 * Nombres en español (preferencia)
 */
const mongoose = require('mongoose');
const { Schema, model } = mongoose;

const opts = { timestamps: true };

// 1. Rol
const RolSchema = new Schema({
  nombre: { type: String, required: true, unique: true },
  descripcion: { type: String },
  permisos: [{ type: String }]
}, opts);

// 2. PerfilUsuario (datos extra)
const PerfilUsuarioSchema = new Schema({
  telefono: { type: String },
  direccion: { type: String },
  dni: { type: String },
  foto_perfil_url: { type: String }
}, opts);

// 3. Usuario
const UsuarioSchema = new Schema({
  nombre: { type: String, required: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  password_hash: { type: String, required: true },
  rol: { type: Schema.Types.ObjectId, ref: 'Rol', required: true },
  perfil: { type: Schema.Types.ObjectId, ref: 'PerfilUsuario' },
  dispositivos: [{ token_uuid: String, ultimo_acceso: Date }],
  is_active: { type: Boolean, default: true },
  deletedAt: { type: Date, default: null }
}, opts);

// 4. TipoReporte
const TipoReporteSchema = new Schema({
  nombre: { type: String, required: true },
  descripcion: { type: String }
}, opts);

// 5. Ubicacion (GeoJSON Point)
const UbicacionSchema = new Schema({
  tipo: { type: String, default: 'Point' },
  coordenadas: { type: [Number], index: '2dsphere' }, // [lng, lat]
  direccion: String,
  referencia: String
}, opts);

// 6. Reporte
const ReporteSchema = new Schema({
  titulo: { type: String, required: true },
  descripcion: { type: String },
  estado: { type: String, enum: ['pendiente', 'en_proceso', 'resuelto', 'rechazado'], default: 'pendiente' },
  tipo_reporte: { type: Schema.Types.ObjectId, ref: 'TipoReporte' },
  usuario: { type: Schema.Types.ObjectId, ref: 'Usuario', required: true },
  ubicacion: { type: Schema.Types.ObjectId, ref: 'Ubicacion' },
  prioridad: { type: String, enum: ['baja', 'media', 'alta'], default: 'media' },
  is_active: { type: Boolean, default: true },
  deletedAt: { type: Date, default: null }
}, opts);

// 7. ImagenReporte
const ImagenReporteSchema = new Schema({
  reporte: { type: Schema.Types.ObjectId, ref: 'Reporte', required: true },
  url: { type: String, required: true },
  descripcion: String
}, opts);

// 8. TipoTarea
const TipoTareaSchema = new Schema({
  nombre: { type: String, required: true },
  descripcion: String
}, opts);

// 9. Crew
const CrewSchema = new Schema({
  nombre: { type: String, required: true },
  descripcion: String,
  miembros: [{ type: Schema.Types.ObjectId, ref: 'Usuario' }],
  is_active: { type: Boolean, default: true },
  deletedAt: { type: Date, default: null }
}, opts);

// 10. Tarea
const TareaSchema = new Schema({
  titulo: { type: String, required: true },
  descripcion: String,
  estado: { type: String, enum: ['pendiente', 'en_curso', 'finalizada'], default: 'pendiente' },
  tipo_tarea: { type: Schema.Types.ObjectId, ref: 'TipoTarea' },
  usuario_asignado: { type: Schema.Types.ObjectId, ref: 'Usuario' },
  crew: { type: Schema.Types.ObjectId, ref: 'Crew' },
  reporte: { type: Schema.Types.ObjectId, ref: 'Reporte' },
  prioridad: { type: String, enum: ['baja', 'media', 'alta'], default: 'media' }
}, opts);

// 11. HistorialReporte
const HistorialReporteSchema = new Schema({
  reporte: { type: Schema.Types.ObjectId, ref: 'Reporte' },
  estado_anterior: String,
  estado_nuevo: String,
  usuario: { type: Schema.Types.ObjectId, ref: 'Usuario' },
  fecha_cambio: { type: Date, default: Date.now }
});

// 12. Comentario
const ComentarioSchema = new Schema({
  reporte: { type: Schema.Types.ObjectId, ref: 'Reporte' },
  usuario: { type: Schema.Types.ObjectId, ref: 'Usuario' },
  mensaje: { type: String },
  fecha: { type: Date, default: Date.now }
}, opts);

// 13. Notificacion
const NotificacionSchema = new Schema({
  usuario: { type: Schema.Types.ObjectId, ref: 'Usuario' },
  titulo: String,
  mensaje: String,
  leida: { type: Boolean, default: false },
  fecha: { type: Date, default: Date.now }
}, opts);

module.exports = {
  Rol: model('Rol', RolSchema),
  PerfilUsuario: model('PerfilUsuario', PerfilUsuarioSchema),
  Usuario: model('Usuario', UsuarioSchema),
  TipoReporte: model('TipoReporte', TipoReporteSchema),
  Ubicacion: model('Ubicacion', UbicacionSchema),
  Reporte: model('Reporte', ReporteSchema),
  ImagenReporte: model('ImagenReporte', ImagenReporteSchema),
  TipoTarea: model('TipoTarea', TipoTareaSchema),
  Crew: model('Crew', CrewSchema),
  Tarea: model('Tarea', TareaSchema),
  HistorialReporte: model('HistorialReporte', HistorialReporteSchema),
  Comentario: model('Comentario', ComentarioSchema),
  Notificacion: model('Notificacion', NotificacionSchema)
};
