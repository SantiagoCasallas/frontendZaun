import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],

  server: {
    port: 5173,

    /*
      PROXY HACIA EL BACKEND

      El frontend corre en:
      http://localhost:5173

      El backend Spring Boot corre en:
      http://localhost:8080

      Cuando desde React hacemos una petición a:
      /api/usuarios/login

      Vite la redirige internamente a:
      http://localhost:8080/api/usuarios/login

      Esto evita problemas de CORS durante desarrollo.
    */
    proxy: {
      "/api": {
        target: "http://localhost:8080",
        changeOrigin: true,
      },
    },
  },
});
