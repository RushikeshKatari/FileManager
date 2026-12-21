import {defineConfig} from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import {resolve} from 'node:path'

export default defineConfig({
  plugins:[react(),tailwindcss()],
  resolve:{alias:[
    {find:/^\.\/components\/auth\/LoginPage$/,replacement:resolve('android/Login.tsx')},
    {find:/^(?:\.\.\/|\.\/)+services\/storage$/,replacement:resolve('android/store.ts')},
    {find:/^\.\/services\/auth$/,replacement:resolve('android/session.ts')},
  ]},
  build:{outDir:'android/build/site',target:'chrome111'}
})
