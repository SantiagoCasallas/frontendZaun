const API_URL = import.meta.env.VITE_API_URL || '';

async function request(path, options = {}) {
  const response = await fetch(`${API_URL}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  });

  const contentType = response.headers.get('content-type') || '';
  const hasJson = contentType.includes('application/json');
  const body = hasJson ? await response.json() : await response.text();

  if (!response.ok) {
    const message = typeof body === 'string' ? body : body?.message;
    throw new Error(message || `Error HTTP ${response.status}`);
  }

  return body;
}

export const api = {
  login: ({ email, celular }) =>
    request('/api/usuarios/login', {
      method: 'POST',
      body: JSON.stringify({ email, celular }),
    }),

  register: (usuario) =>
    request('/api/usuarios', {
      method: 'POST',
      body: JSON.stringify(usuario),
    }),

  getUsers: () => request('/api/usuarios'),

  getFriends: (consecUser) => request(`/api/usuarios/amigos/${consecUser}`),

  addFriend: ({ consecUser, consecUser2 }) =>
    request('/api/amigos', {
      method: 'POST',
      body: JSON.stringify({ consecUser, consecUser2 }),
    }),

  removeFriend: ({ consecUser, consecUser2 }) =>
    request(
      `/api/amigos/${encodeURIComponent(consecUser)}/${encodeURIComponent(
        consecUser2
      )}`,
      {
        method: 'DELETE',
      }
    ),

  getConversation: ({ user1, user2 }) =>
    request(
      `/api/contenidos/conversacion?user1=${encodeURIComponent(
        user1
      )}&user2=${encodeURIComponent(user2)}`
    ),

  sendMessage: (mensaje) =>
    request('/api/mensajes', {
      method: 'POST',
      body: JSON.stringify(mensaje),
    }),

  getGroups: (consecUser) => request(`/api/grupos/usuario/${consecUser}`),

  createGroup: (grupo) =>
    request('/api/grupos/crear', {
      method: 'POST',
      body: JSON.stringify(grupo),
    }),

  getUbicacionesByParent: (ubiCodUbica) =>
    request(
      `/api/ubicaciones/por-ubi-codubica?ubiCodUbica=${encodeURIComponent(
        ubiCodUbica
      )}`
    ),
};