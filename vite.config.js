import { defineConfig, normalizePath } from 'vite'
import { resolve } from 'node:path'
import react from '@vitejs/plugin-react'
import tailwind from '@tailwindcss/vite'

// 限制项目自己的存档和交付目录，允许项目本身安装在 /var/www 等同名父目录中。
const privateDirs = ['var', 'backups', 'server', '.qa', 'delivery', 'database', 'docs', 'deploy']
const privatePaths = privateDirs.map((dir) => normalizePath(resolve(import.meta.dirname, dir)) + '/**')

export default defineConfig({
  base: './',
  plugins: [react(), tailwind()],
  server: {
    fs: {
      deny: [
        '.env',
        '.env.*',
        '*.{crt,pem,key}',
        '**/.git/**',
        '**/*.sqlite*',
        '**/*.db*',
        ...privatePaths,
      ],
    },
  },
  build: {
    license: { fileName: 'third-party-licenses.txt' },
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            { name: 'three-core', test: /three[\\/]build[\\/]three\.core\.js/ },
            { name: 'three-webgl', test: /three[\\/]build[\\/]three\.module\.js/ },
            {
              name: 'animation',
              test: /node_modules[\\/](gsap|@gsap|framer-motion|motion-dom|motion-utils)[\\/]/,
            },
          ],
        },
      },
    },
  },
})
