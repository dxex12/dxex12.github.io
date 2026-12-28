import { defineConfig } from 'vite'
import { tanstackStart } from '@tanstack/react-start/plugin/vite'
import viteReact from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from 'node:path'
import {
  dxexContentPlugin,
  getNewsPrerenderSlugs,
} from './plugins/vite-plugin-dxex-content.ts'

const basePath = process.env.VITE_BASE_PATH || '/'
const newsDir = path.resolve(import.meta.dirname, 'content/news')

const newsPages = getNewsPrerenderSlugs(newsDir).map((slug) => ({
  path: `/news/${slug}`,
}))

export default defineConfig({
  base: basePath,
  resolve: {
    tsconfigPaths: true,
  },
  plugins: [
    dxexContentPlugin({
      rootDir: import.meta.dirname,
    }),
    tailwindcss(),
    tanstackStart({
      prerender: {
        enabled: true,
        autoStaticPathsDiscovery: true,
        crawlLinks: true,
        autoSubfolderIndex: true,
        failOnError: true,
      },
      pages: [
        { path: '/' },
        { path: '/download' },
        { path: '/news' },
        { path: '/games' },
        ...newsPages,
      ],
    }),
    viteReact(),
  ],
})
