// Inline the self-contained, single-entry Vite build for use without a server.
import { readFileSync, writeFileSync, readdirSync } from 'node:fs'
import { extname } from 'node:path'
const read = (path) => readFileSync('dist/' + path, 'utf8')
const data = (path) => {
  const mime = { '.woff': 'font/woff', '.woff2': 'font/woff2', '.svg': 'image/svg+xml' }[extname(path)]
  if (!mime) throw Error('Unexpected file: ' + path)
  return 'data:' + mime + ';base64,' + readFileSync('dist/' + path).toString('base64')
}
const notices = readdirSync('dist/licenses')
  .map((file) => read('licenses/' + file))
  .join('\n')
const html = read('index.html')
  .replace(
    /<link rel="stylesheet" [^>]*href="([^"]+)"\s*\/?>/,
    (_, css) =>
      '<style>' +
      read(css).replace(
        /url\(["']?(\/assets\/[^"')]+)["']?\)/g,
        (_, font) => 'url(' + data(font) + ')',
      ) +
      '</style>',
  )
  .replace(/<link rel="icon" href="([^"]+)"\s*\/?>/, (_, svg) => '<link rel="icon" href="' + data(svg) + '">')
  .replace(
    /<script type="module" [^>]*src="([^"]+)"><\/script>/,
    (_, js) => '<script type="module">' + read(js).replaceAll('</script', '<\\/script') + '</script>',
  )
  .replace('</body>', () => '<!--\n' + notices.replaceAll('--', '—') + '\n-->\n</body>')
if (html.includes('/assets/')) throw Error('Unresolved external assets')
writeFileSync('dist/Drift.html', html)
console.log('Offline edition: dist/Drift.html')
