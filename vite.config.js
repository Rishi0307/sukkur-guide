import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig, loadEnv } from 'vite'

// Lets /api/plan-trip work during `npm run dev` too (Vercel runs it in production).
function localApi() {
  return {
    name: 'local-api',
    configureServer(server) {
      const env = loadEnv('development', process.cwd(), '')
      for (const k of ['GROQ_API_KEY', 'LLM_PROVIDER', 'LLM_MODEL']) {
        if (env[k] && !process.env[k]) process.env[k] = env[k]
      }
      server.middlewares.use('/api/plan-trip', async (req, res) => {
        let raw = ''
        for await (const chunk of req) raw += chunk
        try {
          req.body = raw ? JSON.parse(raw) : {}
        } catch {
          req.body = null
        }
        res.status = (code) => {
          res.statusCode = code
          return res
        }
        res.json = (obj) => {
          res.setHeader('Content-Type', 'application/json')
          res.end(JSON.stringify(obj))
        }
        const mod = await server.ssrLoadModule('/api/plan-trip.js')
        await mod.default(req, res)
      })
    },
  }
}

export default defineConfig({
  plugins: [react(), tailwindcss(), localApi()],
})
