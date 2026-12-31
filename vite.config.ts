import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
// "vite build --mode app" makes the copy that goes inside the Android app
export default defineConfig(({ mode }) => ({ base: './', plugins: [react()], build: { target: ['chrome90', 'safari15'], ...(mode === 'app' ? { outDir: 'android/assets', emptyOutDir: true } : {}) } }))
