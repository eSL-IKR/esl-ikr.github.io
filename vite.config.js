import fs from 'node:fs'
import path from 'node:path'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { shouldPrecache3dAsset, shouldPrecacheAsset } from './src/pwa/pwaManager.js'

function formatBuildStamp(date = new Date()) {
  const pad = (n) => String(n).padStart(2, '0')
  return `v${date.getUTCFullYear()}${pad(date.getUTCMonth() + 1)}${pad(date.getUTCDate())}-${pad(date.getUTCHours())}${pad(date.getUTCMinutes())}${pad(date.getUTCSeconds())}`
}

function eslPwaServiceWorkerPlugin() {
  return {
    name: 'esl-pwa-sw-stamp',
    apply: 'build',
    closeBundle() {
      const distDir = path.resolve('dist')
      const swPath = path.join(distDir, 'sw.js')
      if (!fs.existsSync(swPath)) return

      const offlineUrls = []
      const offline3dUrls = []

      const assetsDir = path.join(distDir, 'assets')
      if (fs.existsSync(assetsDir)) {
        for (const file of fs.readdirSync(assetsDir).sort()) {
          const rel = `assets/${file}`
          if (shouldPrecacheAsset(rel)) {
            offlineUrls.push(`./${rel}`)
          } else if (shouldPrecache3dAsset(rel)) {
            offline3dUrls.push(`./${rel}`)
          }
        }
      }

      const conceptDir = path.join(distDir, 'concept-art')
      if (fs.existsSync(conceptDir)) {
        for (const file of fs.readdirSync(conceptDir).sort()) {
          const rel = `concept-art/${file}`
          if (shouldPrecacheAsset(rel)) {
            offlineUrls.push(`./${rel}`)
          }
        }
      }

      for (const dirName of ['models', 'draco']) {
        const subDir = path.join(distDir, dirName)
        if (fs.existsSync(subDir)) {
          for (const file of fs.readdirSync(subDir).sort()) {
            const rel = `${dirName}/${file}`
            if (shouldPrecache3dAsset(rel)) {
              offline3dUrls.push(`./${rel}`)
            }
          }
        }
      }

      const version = formatBuildStamp()
      const template = fs.readFileSync(swPath, 'utf8')
      const stamped = template
        .replace('__ESL_CACHE_VERSION__', version)
        .replace('__ESL_OFFLINE_ASSETS__', JSON.stringify(offlineUrls))
        .replace('__ESL_OFFLINE_3D_ASSETS__', JSON.stringify(offline3dUrls))
      fs.writeFileSync(swPath, stamped, 'utf8')
    },
  }
}

export default defineConfig({
  base: './',
  plugins: [
    react(),
    tailwindcss(),
    eslPwaServiceWorkerPlugin(),
  ],
})
