import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { viteSingleFile } from 'vite-plugin-singlefile'

// ARTIFACT=1 genera un solo HTML (sin descarga .xlsx) para publicarlo como artefacto de claude.ai.
const artefacto = process.env.ARTIFACT === '1'

export default defineConfig({
  base: './',
  plugins: [react(), ...(artefacto ? [viteSingleFile()] : [])],
  define: { 'import.meta.env.VITE_ARTIFACT': JSON.stringify(artefacto ? '1' : '0') },
  build: artefacto ? { outDir: 'dist-artefacto', copyPublicDir: false } : {},
  test: { environment: 'node', include: ['src/**/*.test.ts'] },
} as any)
