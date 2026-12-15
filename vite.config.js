import { defineConfig } from 'vite'
import ev from './src/evento.js'
export default defineConfig({
  base: './',
  build: { chunkSizeWarningLimit: 900 },
  plugins: [{
    name: 'datos-del-evento',
    transformIndexHtml: { order: 'pre', handler: (h) => h.replaceAll('%TITULO%', ev.titulo).replaceAll('%SITIO%', (ev.sitio || '').replace(/\/$/, '')) },
  }],
})
