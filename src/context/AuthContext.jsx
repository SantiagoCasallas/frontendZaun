import { createContext, useContext, useMemo, useState } from "react";
import { api } from "../services/socialApi.js";
import { authStorage } from "../utils/authStorage.js";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  /*
    Al cargar la aplicación, revisamos si ya existe una sesión guardada
    en localStorage.

    Si existe, el usuario sigue autenticado aunque recargue la página.
  */
  const [session, setSession] = useState(() => authStorage.getSession());

  /*
    LOGIN

    Esta función recibe las credenciales desde LoginPage.jsx:

    {
      email: "...",
      celular: "..."
    }

    Luego llama al backend usando:
    api.login(credentials)

    Esa función realmente hace:
    POST /api/usuarios/login
  */
  async function login(credentials) {
    /*
      Aquí se envía la petición al backend.

      Si el backend encuentra el usuario, devuelve el objeto Usuario.
    */
    const usuario = await api.login(credentials);

    /*
      Guardamos el usuario recibido en localStorage.

      Esto permite mantener la sesión activa aunque se recargue la página.
    */
    authStorage.setSession(usuario);

    /*
      También guardamos el usuario en el estado global de React.
      Así otros componentes pueden acceder a session.consecUser,
      session.nombre, session.email, etc.
    */
    setSession(usuario);

    return usuario;
  }

  /*
    LOGOUT

    Elimina la sesión tanto de localStorage como del estado de React.
  */
  function logout() {
    authStorage.clearSession();
    setSession(null);
  }

  /*
    Objeto que se comparte a toda la aplicación.

    isAuthenticated será true si existe session.consecUser.
  */
  const value = useMemo(
    () => ({
      session,
      isAuthenticated: Boolean(session?.consecUser),
      login,
      logout,
    }),
    [session],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth debe usarse dentro de AuthProvider");
  }

  return context;
}
