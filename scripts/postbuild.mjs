#!/usr/bin/env node
// Completes out/ for GitHub Pages: 404.html, sitemap.xml and robots.txt.
import { readFileSync, rmSync, writeFileSync } from 'node:fs'

const SITE = 'https://simona-nistico.github.io'
const pages = ['/', '/publications/', '/service/', '/teaching/']

// GitHub Pages serves 404.html for every unknown address: with the empty app in it, /admin works from a direct link.
const shell = readFileSync('out/index.csr.html', 'utf8')
writeFileSync('out/404.html', shell.replace('</head>', '<meta name="robots" content="noindex"></head>'))
rmSync('out/index.csr.html')
rmSync('out/prerendered-routes.json', { force: true })

const urls = pages.map(p => `  <url><loc>${SITE}${p}</loc></url>`).join('\n')
writeFileSync('out/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`)
writeFileSync('out/robots.txt', `User-agent: *\nDisallow: /admin\n\nSitemap: ${SITE}/sitemap.xml\n`)
console.log('postbuild: 404.html, sitemap.xml and robots.txt written')
