\
/**
 * seedRoles.js - crea roles por defecto
 */
require('dotenv').config();
const mongoose = require('mongoose');
const { Rol } = require('./models');

async function seed(){
  await mongoose.connect(process.env.MONGO_URI);
  const roles = [
    { nombre: 'ciudadano', descripcion: 'Usuario ciudadano (puede crear reportes)', permisos: [] },
    { nombre: 'trabajador', descripcion: 'Usuario trabajador - puede completar tareas', permisos: [] },
    { nombre: 'operador', descripcion: 'Operador - asigna tareas y revisa reportes', permisos: [] },
    { nombre: 'admin', descripcion: 'Administrador - permisos totales', permisos: [] }
  ];
  for (const r of roles){
    const exist = await Rol.findOne({ nombre: r.nombre });
    if (!exist) await Rol.create(r);
  }
  console.log('Roles iniciales creados (si no existían).');
  await mongoose.disconnect();
}
seed().catch(err => { console.error(err); process.exit(1); });
