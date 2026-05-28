/*
  Nombre de la clave donde se guarda la sesión en localStorage.
*/
const STORAGE_KEY = "social.session";

export const authStorage = {
  /*
    Lee la sesión guardada en localStorage.

    Si existe:
    localStorage.getItem('social.session')

    la convierte de texto JSON a objeto JavaScript.
  */
  getSession() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      /*
        Si el JSON está dañado o no se puede leer,
        eliminamos la sesión corrupta.
      */
      localStorage.removeItem(STORAGE_KEY);
      return null;
    }
  },

  /*
    Guarda la sesión en localStorage.

    El backend devuelve un objeto Usuario.
    Ese objeto se convierte a JSON y se guarda.
  */
  setSession(session) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
  },

  /*
    Elimina la sesión del navegador.
  */
  clearSession() {
    localStorage.removeItem(STORAGE_KEY);
  },
};
