import { fileURLToPath, URL } from 'node:url'
import { defineConfig, type ViteDevServer } from 'vite'
import vue from '@vitejs/plugin-vue'
import vueJsx from '@vitejs/plugin-vue-jsx'
import vueDevTools from 'vite-plugin-vue-devtools'
import tailwindcss from '@tailwindcss/vite'
import { WebSocketServer, WebSocket } from 'ws'
import type { Server as HttpServer } from 'node:http'

function viteWebSocketPlugin() {
  let wss: WebSocketServer | null = null
  let ultimoEstado: string | null = null

  return {
    name: 'vite-plugin-trivia-websocket',
    configureServer(server: ViteDevServer) {
      if (!server.httpServer) return

      const httpServer = server.httpServer as unknown as HttpServer

      // Crear servidor WebSocket desacoplado del puerto principal
      wss = new WebSocketServer({ noServer: true })

      // Interceptar únicamente las peticiones HTTP Upgrade dirigidas a /ws-trivia
      httpServer.on('upgrade', (request, socket, head) => {
        if (request.url === '/ws-trivia') {
          wss?.handleUpgrade(request, socket, head, (ws) => {
            wss?.emit('connection', ws, request)
          })
        }
        // Si no es /ws-trivia, dejamos que Vite procese su propio WebSocket HMR
      })

      wss.on('connection', (ws) => {
        ws.on('error', (err) => {
          console.warn('Error leve en socket de Trivia:', err.message)
        })

        if (ultimoEstado) {
          ws.send(ultimoEstado)
        }

        ws.on('message', (message) => {
          ultimoEstado = message.toString()
          wss?.clients.forEach((client) => {
            if (client !== ws && client.readyState === WebSocket.OPEN) {
              client.send(ultimoEstado!)
            }
          })
        })
      })
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [vue(), vueJsx(), vueDevTools(), tailwindcss(), viteWebSocketPlugin()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
})
