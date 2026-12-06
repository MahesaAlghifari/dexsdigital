import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import fs from 'node:fs'
import path from 'node:path'

const PUBLIC_SITEMAP_ROUTES = [
  { path: '/', changefreq: 'weekly', priority: '1.0' },
  { path: '/services', changefreq: 'monthly', priority: '0.9' },
  { path: '/work', changefreq: 'weekly', priority: '0.9' },
  { path: '/about', changefreq: 'monthly', priority: '0.8' },
  { path: '/insights', changefreq: 'weekly', priority: '0.8' },
  { path: '/contact', changefreq: 'monthly', priority: '0.8' },
  { path: '/privacy-policy', changefreq: 'yearly', priority: '0.3' },
  { path: '/terms', changefreq: 'yearly', priority: '0.3' },
]

function dexsSeoPagesPlugin(): Plugin {
  const siteUrl = (
    process.env.VITE_SITE_URL || 'https://mahesaalghifari.github.io/dexsdigital'
  ).replace(/\/+$/, '')
  const allowIndexing = process.env.VITE_ALLOW_INDEXING === 'true'
  let outDir = path.resolve(__dirname, 'dist')

  return {
    name: 'dexs-seo-pages',
    configResolved(config) {
      outDir = path.resolve(__dirname, config.build.outDir)
    },
    transformIndexHtml(html) {
      const robotsContent = allowIndexing ? 'index, follow' : 'noindex, nofollow'
      return html
        .replace(/__VITE_SITE_URL__/g, siteUrl)
        .replace(
          /<meta\s+name=["']robots["']\s+content=["'][^"']*["']\s*\/?>/i,
          `<meta name="robots" content="${robotsContent}" />`,
        )
    },
    closeBundle() {
      if (!fs.existsSync(outDir)) return

      const sitemapXml = [
        '<?xml version="1.0" encoding="UTF-8"?>',
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
        ...PUBLIC_SITEMAP_ROUTES.map(
          (route) =>
            `  <url>\n    <loc>${siteUrl}${route.path}</loc>\n    <changefreq>${route.changefreq}</changefreq>\n    <priority>${route.priority}</priority>\n  </url>`,
        ),
        '</urlset>',
        '',
      ].join('\n')

      const robotsTxt = allowIndexing
        ? `User-agent: *\nAllow: /\nDisallow: /admin\n\nSitemap: ${siteUrl}/sitemap.xml\n`
        : 'User-agent: *\nDisallow: /\n'

      fs.writeFileSync(path.join(outDir, 'sitemap.xml'), sitemapXml, 'utf8')
      fs.writeFileSync(path.join(outDir, 'robots.txt'), robotsTxt, 'utf8')

      const builtIndex = path.join(outDir, 'index.html')
      if (fs.existsSync(builtIndex)) {
        fs.copyFileSync(builtIndex, path.join(outDir, '404.html'))
      }
    },
  }
}

// Vite config — https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  const emitSourcemaps = mode === 'development'

  return {
    base: process.env.VITE_BASE_PATH || '/',
    build: {
      sourcemap: emitSourcemaps ? 'inline' : false,
      minify: !emitSourcemaps,
    },
    plugins: [
      react(),
      tailwindcss(),
      dexsSeoPagesPlugin(),
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, './src'),
      },
    },
    server: {
      host: true,
      port: Number(process.env.PORT) || 8443,
      strictPort: true,
    },
    preview: {
      port: Number(process.env.PORT) || 8443,
    },
  }
})
