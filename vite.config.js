import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  // Rutas relativas: funciona igual en Netlify, Vercel, GitHub Pages o cualquier subcarpeta
  base: './',
  // host: true -> puedes abrirlo en tu celular desde la misma red Wi-Fi
  server: { host: true },
})
