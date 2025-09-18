# MuniFor - Reportes Municipales

Demo educativa para gestión de reportes ciudadanos en municipios. Permite a ciudadanos registrar incidencias, y a trabajadores/operadores/admin gestionarlas según su rol.

## Características

- Registro y login de ciudadanos.
- Roles: ciudadano, trabajador, operador, admin.
- Interfaz web moderna y responsive (HTML, CSS, JS puro).
- Backend Node.js + Express + MongoDB.
- Subida de imágenes asociadas a reportes.
- Autenticación JWT y manejo de sesiones.

## Instalación y ejecución

1. **Clona el repositorio y entra a la carpeta:**

   ```sh
   git clone <repo-url>
   cd reportes_municipales_project
   ```

2. **Instala dependencias:**

   ```sh
   npm install
   ```

3. **Configura el archivo `.env`:**

   ```env
   MONGO_URI=mongodb://localhost:27017/munifor
   JWT_SECRET=tu_clave_jwt
   REFRESH_SECRET=tu_clave_refresh
   CLIENT_ORIGIN=http://localhost:4000
   NODE_ENV=development
   ```

4. **Crea los roles iniciales:**

   ```sh
   npm run seed:roles
   ```

5. **Inicia el servidor:**

   ```sh
   npm start
   ```

6. **Accede a la app:**
   Abre [http://localhost:4000](http://localhost:4000) en tu navegador.

## Uso

- **Registro:** Los ciudadanos pueden registrarse desde la interfaz web.
- **Login:** Selecciona tu rol y accede con email/contraseña.
- **Reportar:** Crea reportes, sube fotos y usa geolocalización.
- **Gestión de reportes:** Los roles trabajador, operador y admin tienen permisos avanzados (ver código para detalles).

## Notas

- Para crear un usuario admin, registra normalmente y luego cambia el campo `rol` en MongoDB por el ObjectId del rol `admin`.
- Este proyecto es educativo. Para producción, revisa seguridad, validaciones y despliegue.

---

© Municipalidad - Demo educativa
