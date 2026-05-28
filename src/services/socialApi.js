/*
  API_URL define la URL base del backend.

  En desarrollo queda vacío porque usamos el proxy de Vite.
  Por eso las peticiones se hacen a rutas como:
  /api/usuarios/login

  Y Vite las redirige a:
  http://localhost:8080/api/usuarios/login

  Si algún día se despliega el backend en otro servidor,
  se puede configurar en el archivo .env:
  VITE_API_URL=http://mi-backend.com
*/
const API_URL = import.meta.env.VITE_API_URL || "";

/*
  Función genérica para hacer peticiones HTTP al backend.

  Esta función se reutiliza para:
  - Login
  - Registro
  - Consultar usuarios
  - Consultar amigos
  - Agregar amigos
  - Eliminar amigos
  - Consultar conversaciones
  - Enviar mensajes
  - Consultar grupos
  - Crear grupos

  Recibe:
  - path: ruta del endpoint, por ejemplo /api/usuarios
  - options: configuración de fetch, como method, body, headers, etc.
*/
async function request(path, options = {}) {
  /*
    fetch envía la petición HTTP al backend.

    Ejemplo:
    request('/api/usuarios')

    termina llamando a:
    fetch('/api/usuarios')
  */
  const response = await fetch(`${API_URL}${path}`, {
    headers: {
      /*
        Indicamos que enviamos y recibimos información en formato JSON.
      */
      "Content-Type": "application/json",

      /*
        Si alguna petición necesita headers adicionales,
        se mezclan aquí.
      */
      ...(options.headers || {}),
    },

    /*
      Aquí se agregan opciones como:
      method: 'POST'
      body: JSON.stringify(...)
    */
    ...options,
  });

  /*
    Revisamos si la respuesta del backend viene en formato JSON.
    Algunos endpoints pueden devolver texto plano.
  */
  const contentType = response.headers.get("content-type") || "";
  const hasJson = contentType.includes("application/json");

  /*
    Si la respuesta es JSON, la convertimos a objeto JavaScript.
    Si no, la leemos como texto.
  */
  const body = hasJson ? await response.json() : await response.text();

  /*
    Si el backend responde con error HTTP, por ejemplo:
    400, 401, 404, 500

    lanzamos un error para que el componente pueda mostrarlo en pantalla.
  */
  if (!response.ok) {
    const message = typeof body === "string" ? body : body?.message;
    throw new Error(message || `Error HTTP ${response.status}`);
  }

  /*
    Si todo sale bien, devolvemos la información recibida del backend.
  */
  return body;
}

/*
  Objeto api.

  Aquí se definen funciones más fáciles de usar desde los componentes.
  En vez de escribir fetch manualmente en cada pantalla,
  usamos api.login(), api.getFriends(), api.sendMessage(), etc.
*/
export const api = {
  /*
    LOGIN

    Envía email y celular al backend para validar el usuario.

    Endpoint del backend:
    POST /api/usuarios/login

    Body enviado:
    {
      email: "...",
      celular: "..."
    }
  */
  login: ({ email, celular }) =>
    request("/api/usuarios/login", {
      method: "POST",
      body: JSON.stringify({ email, celular }),
    }),

  /*
    REGISTRO DE USUARIO

    Envía los datos del formulario de registro al backend.

    Endpoint:
    POST /api/usuarios
  */
  register: (usuario) =>
    request("/api/usuarios", {
      method: "POST",
      body: JSON.stringify(usuario),
    }),

  /*
    CONSULTAR TODOS LOS USUARIOS

    Se usa para saber qué usuarios existen
    y poder agregarlos como amigos.

    Endpoint:
    GET /api/usuarios
  */
  getUsers: () => request("/api/usuarios"),

  /*
    CONSULTAR AMIGOS DE UN USUARIO

    Recibe el consecUser del usuario logueado.

    Ejemplo:
    getFriends("1")

    Endpoint:
    GET /api/usuarios/amigos/1
  */
  getFriends: (consecUser) => request(`/api/usuarios/amigos/${consecUser}`),

  /*
    AGREGAR AMIGO

    Envía al backend el usuario actual y el usuario que se quiere agregar.

    Body enviado:
    {
      consecUser: "1",
      consecUser2: "13"
    }

    Endpoint:
    POST /api/amigos
  */
  addFriend: ({ consecUser, consecUser2 }) =>
    request("/api/amigos", {
      method: "POST",
      body: JSON.stringify({ consecUser, consecUser2 }),
    }),

  /*
    ELIMINAR AMIGO

    Este endpoint debe existir en el backend para que funcione.

    Ejemplo:
    DELETE /api/amigos/1/13

    Significa:
    eliminar la amistad entre el usuario 1 y el usuario 13.
  */
  removeFriend: ({ consecUser, consecUser2 }) =>
    request(`/api/amigos/${consecUser}/${consecUser2}`, {
      method: "DELETE",
    }),

  removeFriend2: ({ consecUser, consecUser2 }) =>
    request("/api/amigos", {
      method: "DELETE",
      body: JSON.stringify({ consecUser, consecUser2 }),
    }),

  /*
    CONSULTAR CONVERSACIÓN ENTRE DOS USUARIOS

    Recibe:
    - user1: usuario actual
    - user2: amigo seleccionado

    Ejemplo:
    GET /api/contenidos/conversacion?user1=1&user2=12
  */
  getConversation: ({ user1, user2 }) =>
    request(
      `/api/contenidos/conversacion?user1=${encodeURIComponent(
        user1,
      )}&user2=${encodeURIComponent(user2)}`,
    ),

  /*
    ENVIAR MENSAJE

    Envía un mensaje al backend.

    Body esperado:
    {
      consecUser: "1",
      usuConsecUser: "12",
      codGrupo: null,
      idTipoContenido: "1",
      idTipoArchivo: null,
      localizaContenido: "Hola"
    }

    Endpoint:
    POST /api/mensajes
  */
  sendMessage: (mensaje) =>
    request("/api/mensajes", {
      method: "POST",
      body: JSON.stringify(mensaje),
    }),

  /*
    CONSULTAR GRUPOS DE UN USUARIO

    Endpoint:
    GET /api/grupos/usuario/{consecUser}
  */
  getGroups: (consecUser) => request(`/api/grupos/usuario/${consecUser}`),

  /*
    CREAR GRUPO

    Envía al backend el nombre del grupo, el creador y los usuarios.

    Body ejemplo:
    {
      consecUser: "1",
      nomGrupo: "Grupo prueba",
      usuarios: ["1", "12", "13"]
    }

    Endpoint:
    POST /api/grupos/crear
  */
  createGroup: (grupo) =>
    request("/api/grupos/crear", {
      method: "POST",
      body: JSON.stringify(grupo),
    }),

  /*
    CONSULTAR UBICACIONES POR PADRE

    Se usa en el registro para cargar:
    - países
    - regiones
    - ciudades

    Ejemplo:
    GET /api/ubicaciones/por-ubi-codubica?ubiCodUbica=0
  */
  getUbicacionesByParent: (ubiCodUbica) =>
    request(
      `/api/ubicaciones/por-ubi-codubica?ubiCodUbica=${encodeURIComponent(
        ubiCodUbica,
      )}`,
    ),
};
