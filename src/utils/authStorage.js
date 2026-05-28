const STORAGE_KEY = 'social.session';

export const authStorage = {
  getSession() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      localStorage.removeItem(STORAGE_KEY);
      return null;
    }
  },

  setSession(session) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
  },

  clearSession() {
    localStorage.removeItem(STORAGE_KEY);
  },
};