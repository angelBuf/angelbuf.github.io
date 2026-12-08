// GitHub Pages has no server-side routing: give every route its own index.html (served with a 200) plus a 404 fallback.
import fs from 'fs'
import path from 'path'
const dist = 'dist'
const html = fs.readFileSync(path.join(dist, 'index.html'), 'utf8')
const slugs = Object.keys(JSON.parse(fs.readFileSync('src/data/media.json', 'utf8'))).map((s) => `work/${s}`)
slugs.push('about', ...['branding', 'posters', 'social', 'presentations', 'motion'].map((c) => `c/${c}`)) // keep in sync with categories in src/data/projects.js
for (const s of slugs) {
  const dir = path.join(dist, s)
  fs.mkdirSync(dir, { recursive: true })
  fs.writeFileSync(path.join(dir, 'index.html'), html)
}
fs.writeFileSync(path.join(dist, '404.html'), html)
fs.writeFileSync(path.join(dist, '.nojekyll'), '')
console.log(`postbuild: ${slugs.length} route pages + 404.html`)
