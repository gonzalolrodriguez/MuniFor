/* app.js - frontend demo, usa fetch a los endpoints del servidor */
const API_BASE = location.origin + '/api';

const btnLogin = document.getElementById('btnLogin');
const btnReportar = document.getElementById('btnReportar');
const btnRegistro = document.getElementById('btnRegistro');
const loginPanel = document.getElementById('loginPanel');
const reportPanel = document.getElementById('reportPanel');
const registroPanel = document.getElementById('registroPanel');
const formLogin = document.getElementById('formLogin');
const formRegistro = document.getElementById('formRegistro');
const formReporte = document.getElementById('formReporte');
const statusBox = document.getElementById('status');
const tipoSelect = document.getElementById('tipoReporteSelect');
const linkRegistro = document.getElementById('linkRegistro');
const cancelRegistro = document.getElementById('cancelRegistro');

let accesoToken = null;

btnLogin.addEventListener('click', () => {
  loginPanel.hidden = false;
  registroPanel.hidden = true;
  reportPanel.hidden = true;
});
btnReportar.addEventListener('click', () => {
  reportPanel.hidden = false;
  loginPanel.hidden = true;
  registroPanel.hidden = true;
});
btnRegistro.addEventListener('click', () => {
  registroPanel.hidden = false;
  loginPanel.hidden = true;
  reportPanel.hidden = true;
});
if (linkRegistro) linkRegistro.addEventListener('click', (e) => {
  e.preventDefault();
  registroPanel.hidden = false;
  loginPanel.hidden = true;
  reportPanel.hidden = true;
});
if (cancelRegistro) cancelRegistro.addEventListener('click', () => {
  registroPanel.hidden = true;
  loginPanel.hidden = false;
});

const tiposMock = [{ _id: '1', nombre: 'Bache' }, { _id: '2', nombre: 'Alumbrado' }, { _id: '3', nombre: 'Basura' }];
function cargarTipos() {
  tipoSelect.innerHTML = tiposMock.map(t => `<option value="${t._id}">${t.nombre}</option>`).join('');
}

formLogin.addEventListener('submit', async (e) => {
  e.preventDefault();
  const fd = new FormData(formLogin);
  const body = {
    email: fd.get('email'),
    password: fd.get('password'),
    rol: fd.get('rol')
  };
  try {
    const res = await fetch(API_BASE + '/auth/login', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), credentials: 'include'
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.msg || 'Error');
    accesoToken = data.accessToken;
    statusBox.innerText = 'Ingreso exitoso';
    statusBox.className = 'status-success';
    loginPanel.hidden = true;
  } catch (err) {
    statusBox.innerText = 'No se pudo ingresar: ' + err.message;
    statusBox.className = 'status-error';
  }
});

if (formRegistro) {
  formRegistro.addEventListener('submit', async (e) => {
    e.preventDefault();
    const fd = new FormData(formRegistro);
    const body = {
      nombre: fd.get('nombre'),
      email: fd.get('email'),
      password: fd.get('password'),
      rol: 'ciudadano'
    };
    try {
      const res = await fetch(API_BASE + '/auth/registro', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), credentials: 'include'
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.msg || 'Error');
      statusBox.innerText = 'Registro exitoso, ahora puedes ingresar.';
      statusBox.className = 'status-success';
      registroPanel.hidden = true;
      loginPanel.hidden = false;
    } catch (err) {
      statusBox.innerText = 'No se pudo registrar: ' + err.message;
      statusBox.className = 'status-error';
    }
  });
}

formReporte.addEventListener('submit', async (e) => {
  e.preventDefault();
  const fd = new FormData(formReporte);
  const titulo = fd.get('titulo');
  const descripcion = fd.get('descripcion');
  const tipo_reporte_id = fd.get('tipo_reporte');
  const usarGeo = document.getElementById('usarGeo').checked;
  const fotos = document.getElementById('fotos').files;

  const body = { titulo, descripcion, tipo_reporte_id };
  if (usarGeo && navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(async pos => {
      body.lat = pos.coords.latitude; body.lng = pos.coords.longitude; body.direccion = 'Ubicación desde dispositivo';
      await enviarReporte(body, fotos);
    }, err => {
      statusBox.innerText = 'No se obtuvo ubicación: ' + err.message;
    });
  } else {
    await enviarReporte(body, fotos);
  }
});

async function enviarReporte(body, fotos) {
  try {
    const res = await fetch(API_BASE + '/reportes', {
      method: 'POST', headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + accesoToken }, body: JSON.stringify(body), credentials: 'include'
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.msg || 'Error al crear reporte');
    statusBox.innerText = 'Reporte creado. Subiendo imágenes...';

    if (fotos && fotos.length) {
      const form = new FormData();
      for (const f of fotos) form.append('fotos', f);
      const upl = await fetch(API_BASE + `/reportes/${data.reporte._id}/imagenes`, { method: 'POST', body: form, headers: { 'Authorization': 'Bearer ' + accesoToken }, credentials: 'include' });
      if (!upl.ok) console.warn('Error subiendo imágenes');
    }
    statusBox.innerText = 'Reporte enviado correctamente';
    formReporte.reset();
  } catch (err) { statusBox.innerText = 'Error: ' + err.message }
}

cargarTipos();
