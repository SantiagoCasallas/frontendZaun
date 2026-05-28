# Social Frontend React

Frontend en React para una aplicación social tipo chat, conectado a un backend en Spring Boot y una base de datos PostgreSQL.

La interfaz principal está inspirada en WhatsApp Web: una barra lateral izquierda para chats y amigos, y una sección derecha para mostrar la conversación activa, los mensajes y el campo para escribir.

---

## Tabla de contenido

* [Tecnologías](#tecnologías)
* [Requisitos previos](#requisitos-previos)
* [Instalación](#instalación)
* [Variables de entorno](#variables-de-entorno)
* [Configuración de Vite](#configuración-de-vite)
* [Configuración de Tailwind CSS](#configuración-de-tailwind-css)
* [Scripts disponibles](#scripts-disponibles)
* [Estructura del proyecto](#estructura-del-proyecto)
* [Cómo funciona la aplicación](#cómo-funciona-la-aplicación)
* [Autenticación y sesión](#autenticación-y-sesión)
* [Conexión con el backend](#conexión-con-el-backend)
* [Funcionalidades principales](#funcionalidades-principales)
* [Endpoints usados](#endpoints-usados)
* [Flujo de trabajo para colaboradores](#flujo-de-trabajo-para-colaboradores)
* [Convenciones de código](#convenciones-de-código)
* [Problemas conocidos](#problemas-conocidos)
* [Troubleshooting](#troubleshooting)

---

## Tecnologías

Este proyecto usa:

* React
* Vite
* React Router DOM
* Tailwind CSS
* Fetch API nativo
* LocalStorage para mantener sesión
* Backend Spring Boot
* Base de datos PostgreSQL

---

## Requisitos previos

Antes de correr el frontend, asegúrate de tener instalado:

```bash
node -v
npm -v
```

Versiones recomendadas:

```txt
Node.js 18 o superior
npm 9 o superior
```

También debes tener corriendo el backend en:

```txt
http://localhost:8080
```

El frontend corre por defecto en:

```txt
http://localhost:5173
```

---

## Instalación

Clona el repositorio:

```bash
git clone https://github.com/SantiagoCasallas/frontendZaun.git
cd social-frontend
```

Instala dependencias:

```bash
npm install
```

Instala Tailwind CSS si todavía no está instalado:

```bash
npm install tailwindcss @tailwindcss/vite
```

Ejecuta el proyecto en modo desarrollo:

```bash
npm run dev
```

Abre el navegador en:

```txt
http://localhost:5173
```

---

## Variables de entorno

Crea un archivo `.env` en la raíz del proyecto.

```env
VITE_API_URL=
VITE_DEFAULT_TIPO_CONTENIDO=1
VITE_DEFAULT_TIPO_ARCHIVO=
```

Explicación:

```txt
VITE_API_URL=
```

Se deja vacío en desarrollo porque se usa el proxy de Vite. Así el frontend llama a rutas como `/api/usuarios/login` y Vite las redirige al backend.

```txt
VITE_DEFAULT_TIPO_CONTENIDO=1
```

El valor `1` representa contenido de tipo texto en la base de datos.

```txt
VITE_DEFAULT_TIPO_ARCHIVO=
```

Se deja vacío porque actualmente solo se manejan mensajes de texto.

---

## Configuración de Vite

El archivo `vite.config.js` debe quedar así:

```js
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:8080',
        changeOrigin: true,
      },
    },
  },
});
```

El proxy permite que el frontend haga una petición a:

```txt
/api/usuarios/login
```

y Vite la redirija internamente a:

```txt
http://localhost:8080/api/usuarios/login
```

Esto evita problemas de CORS durante desarrollo.

---

## Configuración de Tailwind CSS

El archivo `src/styles.css` debe contener:

```css
@import "tailwindcss";
```

Y debe estar importado en `src/main.jsx`:

```jsx
import './styles.css';
```

Los estilos principales están escritos directamente en los componentes con clases de Tailwind.

Ejemplo:

```jsx
<div className="grid h-screen w-screen grid-cols-7 gap-5 p-5">
  ...
</div>
```

---

## Scripts disponibles

Ejecutar en desarrollo:

```bash
npm run dev
```

Generar versión de producción:

```bash
npm run build
```

Previsualizar build de producción:

```bash
npm run preview
```

---

## Estructura del proyecto

```txt
src/
├─ App.jsx
├─ main.jsx
├─ styles.css
├─ services/
│  └─ api.js
├─ utils/
│  └─ authStorage.js
├─ context/
│  └─ AuthContext.jsx
├─ components/
│  ├─ AppLayout.jsx
│  └─ ProtectedRoute.jsx
└─ pages/
   ├─ LoginPage.jsx
   ├─ RegisterPage.jsx
   └─ HomePage.jsx
```

---

## Descripción de carpetas

### `src/services`

Contiene la conexión con el backend.

Archivo principal:

```txt
src/services/api.js
```

Aquí se centralizan todas las peticiones HTTP.

Funciones principales:

```js
api.login()
api.register()
api.getUsers()
api.getFriends()
api.addFriend()
api.removeFriend()
api.getConversation()
api.sendMessage()
api.getGroups()
api.createGroup()
api.getUbicacionesByParent()
```

---

### `src/context`

Contiene el contexto global de autenticación.

Archivo principal:

```txt
src/context/AuthContext.jsx
```

Este archivo maneja:

* Login
* Logout
* Sesión actual
* Verificación de usuario autenticado

---

### `src/utils`

Contiene utilidades generales.

Archivo principal:

```txt
src/utils/authStorage.js
```

Este archivo maneja la persistencia de sesión en `localStorage`.

La sesión se guarda con la clave:

```txt
social.session
```

---

### `src/components`

Contiene componentes reutilizables.

Archivos actuales:

```txt
AppLayout.jsx
ProtectedRoute.jsx
```

`ProtectedRoute.jsx` protege las rutas privadas para que solo puedan acceder usuarios autenticados.

---

### `src/pages`

Contiene las vistas principales de la aplicación.

Archivos actuales:

```txt
LoginPage.jsx
RegisterPage.jsx
HomePage.jsx
```

`HomePage.jsx` contiene la interfaz principal tipo WhatsApp Web.

---

## Cómo funciona la aplicación

Flujo general:

```txt
Usuario abre el frontend
  → si no hay sesión, va a login
  → usuario inicia sesión
  → backend valida email y celular
  → frontend guarda usuario en localStorage
  → usuario entra a la interfaz principal
  → frontend carga usuarios, amigos y grupos
  → usuario selecciona chat
  → frontend consulta mensajes al backend
  → usuario envía mensaje
  → backend guarda mensaje en base de datos
  → frontend recarga conversación
```

---

## Autenticación y sesión

El login se realiza con:

```txt
Email
Celular
```

El frontend llama al endpoint:

```http
POST /api/usuarios/login
```

Body enviado:

```json
{
  "email": "usuario@email.com",
  "celular": "3001234567"
}
```

Si el backend encuentra el usuario, responde con un objeto `Usuario`.

Ese objeto se guarda en `localStorage`:

```js
localStorage.setItem('social.session', JSON.stringify(usuario));
```

La sesión se puede revisar desde el navegador:

```txt
F12
Application
Local Storage
http://localhost:5173
social.session
```

Cuando el usuario recarga la página, el frontend intenta recuperar la sesión desde `localStorage`.

---

## Conexión con el backend

La conexión al backend está centralizada en:

```txt
src/services/api.js
```

El frontend no debe hacer `fetch` directamente desde los componentes. En su lugar, debe usar las funciones del objeto `api`.

Ejemplo:

```js
await api.addFriend({
  consecUser: session.consecUser,
  consecUser2: selectedUserToAdd,
});
```

Internamente eso hace una petición:

```http
POST /api/amigos
```

Con body:

```json
{
  "consecUser": "1",
  "consecUser2": "13"
}
```

En desarrollo, Vite redirige `/api` hacia el backend en `http://localhost:8080`.

---

## Funcionalidades principales

### Login

Vista:

```txt
/login
```

Permite iniciar sesión con email y celular.

---

### Registro

Vista:

```txt
/registro
```

El formulario registra un nuevo usuario usando los campos esperados por el backend.

Body aproximado enviado:

```json
{
  "usuConsecUser": null,
  "codUbica": "206",
  "nombre": "Juan",
  "apellido": "Pérez",
  "username": "JPerez",
  "fechaRegistro": "2026-05-27",
  "email": "juan@email.com",
  "celular": "3001234567",
  "imageUser": null,
  "temaUser": null,
  "huellaUser": null
}
```

Notas:

* `usuConsecUser` se envía como `null` si no hay referido o usuario padre.
* `codUbica` se selecciona desde país, región y ciudad.
* `fechaRegistro` se genera automáticamente desde el frontend.

---

### Ubicaciones

El registro carga ubicaciones usando:

```http
GET /api/ubicaciones/por-ubi-codubica?ubiCodUbica=...
```

Flujo:

```txt
Mundo
  → Países
    → Regiones
      → Ciudades
```

Ejemplo:

```txt
0   = Mundo
57  = Colombia
106 = Cundinamarca
206 = Bogotá
```

Si se selecciona Bogotá, el frontend envía:

```json
{
  "codUbica": "206"
}
```

---

### Interfaz principal

Vista:

```txt
/
```

La pantalla principal se divide en dos columnas:

```txt
Izquierda: barra lateral
Derecha: ventana de chat
```

Proporción del layout:

```txt
Sidebar izquierda: 2/7
Panel derecho:     5/7
```

La barra lateral tiene dos pestañas:

```txt
Chats
Amigos
```

---

### Pestaña Chats

La pestaña `Chats` muestra:

* Chats con amigos
* Grupos
* Barra de búsqueda por nombre
* Diferenciación visual entre contacto y grupo

Al seleccionar un chat privado, el frontend consulta la conversación al backend.

---

### Pestaña Amigos

La pestaña `Amigos` permite:

* Ver amigos actuales
* Agregar nuevos amigos
* Eliminar amigos

La opción de eliminar amigos requiere que el backend tenga implementado el endpoint `DELETE /api/amigos/{consecUser}/{consecUser2}`.

---

### Agregar amigo

Flujo:

```txt
Usuario selecciona persona en la pestaña Amigos
  → frontend toma session.consecUser
  → frontend toma selectedUserToAdd
  → frontend llama POST /api/amigos
  → backend guarda relación en tabla AMIGO
  → frontend recarga usuarios, amigos y grupos
```

Body enviado:

```json
{
  "consecUser": "1",
  "consecUser2": "13"
}
```

---

### Eliminar amigo

Flujo esperado:

```txt
Usuario presiona eliminar amigo
  → frontend llama DELETE /api/amigos/{usuario}/{amigo}
  → backend elimina relación en tabla AMIGO
  → frontend recarga usuarios, amigos y grupos
```

Endpoint esperado:

```http
DELETE /api/amigos/{consecUser}/{consecUser2}
```

Ejemplo:

```http
DELETE /api/amigos/1/13
```

---

### Abrir chat privado

Cuando el usuario selecciona un contacto, el frontend llama:

```http
GET /api/contenidos/conversacion?user1={usuarioActual}&user2={amigo}
```

Ejemplo:

```http
GET /api/contenidos/conversacion?user1=1&user2=12
```

La respuesta se guarda en el estado `messages` y se muestra en el panel derecho.

---

### Enviar mensaje

Cuando el usuario escribe y envía un mensaje, el frontend llama:

```http
POST /api/mensajes
```

Body enviado:

```json
{
  "consecUser": "1",
  "usuConsecUser": "12",
  "codGrupo": null,
  "idTipoContenido": "1",
  "idTipoArchivo": null,
  "localizaContenido": "Hola"
}
```

Notas:

* `consecUser` es el usuario que envía.
* `usuConsecUser` es el usuario que recibe.
* `codGrupo` va en `null` porque es chat privado.
* `idTipoContenido` es `"1"` porque representa texto.
* `idTipoArchivo` va en `null` porque no se envían archivos.
* `localizaContenido` contiene el texto del mensaje.

---

### Grupos

La aplicación actualmente permite:

* Listar grupos del usuario
* Mostrar grupos en la pestaña Chats
* Crear grupos desde la API, si se usa `api.createGroup()`

Body esperado para crear grupo:

```json
{
  "consecUser": "1",
  "nomGrupo": "Grupo prueba",
  "usuarios": ["1", "12", "13"]
}
```

Actualmente el chat grupal aparece como pendiente porque falta conectar o implementar endpoints específicos para leer y enviar mensajes por grupo.

---

## Endpoints usados

### Usuarios

```http
POST /api/usuarios/login
POST /api/usuarios
GET  /api/usuarios
GET  /api/usuarios/amigos/{consecUser}
```

### Amigos

```http
POST   /api/amigos
DELETE /api/amigos/{consecUser}/{consecUser2}
```

### Conversaciones y mensajes

```http
GET  /api/contenidos/conversacion?user1={user1}&user2={user2}
POST /api/mensajes
```

### Grupos

```http
GET  /api/grupos/usuario/{consecUser}
POST /api/grupos/crear
```

### Ubicaciones

```http
GET /api/ubicaciones/por-ubi-codubica?ubiCodUbica={codUbica}
```

---

## Flujo de trabajo para colaboradores

Antes de empezar una tarea:

```bash
git pull origin main
```

Crear una rama nueva:

```bash
git checkout -b feature/nombre-de-la-funcionalidad
```

Ejemplos de nombres de rama:

```txt
feature/chat-grupal
feature/mejoras-ui
fix/login-error
fix/agregar-amigo
```

Instalar dependencias si es la primera vez:

```bash
npm install
```

Correr el proyecto:

```bash
npm run dev
```

Al terminar cambios:

```bash
git status
git add .
git commit -m "feat: descripción corta del cambio"
git push origin feature/nombre-de-la-funcionalidad
```

Luego crear Pull Request hacia `main`.

---

## Convenciones de código

### Componentes

Los componentes deben usar PascalCase.

Ejemplo:

```txt
LoginPage.jsx
RegisterPage.jsx
HomePage.jsx
```

---

### Funciones

Las funciones deben usar camelCase.

Ejemplo:

```js
handleAddFriend()
handleSendMessage()
loadMainData()
openChat()
```

---

### Estados de React

Usar nombres claros:

```js
const [friends, setFriends] = useState([]);
const [selectedChat, setSelectedChat] = useState(null);
const [loadingMain, setLoadingMain] = useState(true);
const [error, setError] = useState('');
```

---

### Conexión al backend

No hacer `fetch` directamente dentro de los componentes nuevos.

Usar siempre `api.js`.

Correcto:

```js
const users = await api.getUsers();
```

Evitar:

```js
const response = await fetch('/api/usuarios');
```

---

### Estilos

Los estilos deben escribirse con Tailwind CSS directamente en los componentes.

Ejemplo:

```jsx
<button className="rounded-xl bg-[#00a884] px-4 py-3 font-black text-white">
  Añadir
</button>
```

Evitar crear clases CSS custom si no es necesario.

---

## Problemas conocidos

### Chat grupal pendiente

Los grupos aparecen en la lista de chats, pero todavía no está conectada la funcionalidad de mensajes grupales.

Falta endpoint para:

```txt
Consultar mensajes por grupo
Enviar mensajes a grupo
```

---

### Eliminar amigo depende del backend

El frontend espera este endpoint:

```http
DELETE /api/amigos/{consecUser}/{consecUser2}
```

Si el backend no lo tiene, el botón de eliminar amigo mostrará error.

---

### No hay JWT

Actualmente el backend no entrega JWT ni token de autenticación.

La sesión se maneja guardando el objeto `Usuario` en `localStorage`.

Esto sirve para desarrollo académico, pero no es una solución segura para producción.

---

### No hay subida de imágenes

Aunque el modelo de base de datos tiene campos para imágenes, el frontend todavía no implementa subida ni visualización real de imágenes de usuario o grupo.

---

## Troubleshooting

### Tailwind no carga

Verificar instalación:

```bash
npm list tailwindcss @tailwindcss/vite
```

Verificar `vite.config.js`:

```js
plugins: [react(), tailwindcss()]
```

Verificar `src/styles.css`:

```css
@import "tailwindcss";
```

Verificar `src/main.jsx`:

```jsx
import './styles.css';
```

Reiniciar servidor:

```bash
Ctrl + C
npm run dev
```

---

### Error de CORS

Verificar que el proxy esté configurado en `vite.config.js`:

```js
proxy: {
  '/api': {
    target: 'http://localhost:8080',
    changeOrigin: true,
  },
}
```

También confirmar que las peticiones usen rutas relativas:

```txt
/api/usuarios/login
```

y no:

```txt
http://localhost:8080/api/usuarios/login
```

---

### El login no funciona

Revisar:

* Que el backend esté corriendo.
* Que la base de datos tenga usuarios.
* Que el email y celular coincidan.
* Que el endpoint `POST /api/usuarios/login` exista.

Ejemplo de body:

```json
{
  "email": "jforero367@gmail.com",
  "celular": "3212188887"
}
```

---

### No aparecen amigos

Revisar:

* Que existan registros en la tabla `AMIGO`.
* Que el endpoint `GET /api/usuarios/amigos/{consecUser}` responda correctamente.
* Que el usuario logueado tenga `consecUser`.

---

### No aparecen grupos

Revisar:

* Que el usuario pertenezca al grupo.
* Que exista relación en la tabla `PERTENECE`.
* Que el endpoint `GET /api/grupos/usuario/{consecUser}` responda correctamente.

---

### No se envían mensajes

Revisar:

* Que `VITE_DEFAULT_TIPO_CONTENIDO=1`.
* Que exista el tipo de contenido `1` en la base de datos.
* Que el usuario receptor exista.
* Que el endpoint `POST /api/mensajes` esté funcionando.

---

## Estado actual del proyecto

Actualmente el frontend soporta:

* Login
* Registro
* Sesión persistente en localStorage
* Interfaz principal tipo WhatsApp Web
* Listado de chats
* Búsqueda de chats
* Listado de amigos
* Agregar amigos
* Eliminar amigos, si el backend tiene endpoint DELETE
* Listado de grupos
* Chat privado
* Envío de mensajes de texto

Pendiente:

* Chat grupal completo
* Subida de imágenes
* Autenticación con JWT
* Manejo avanzado de errores
* Tests automatizados
* Validaciones más estrictas de formularios
* Mejoras responsive para móvil

---

## Notas para colaboradores

Antes de modificar lógica relacionada con backend, revisar primero:

```txt
src/services/api.js
```

Antes de modificar sesión o autenticación, revisar:

```txt
src/context/AuthContext.jsx
src/utils/authStorage.js
```

Antes de modificar la interfaz principal, revisar:

```txt
src/pages/HomePage.jsx
```

Antes de modificar estilos globales o Tailwind, revisar:

```txt
src/styles.css
vite.config.js
```
