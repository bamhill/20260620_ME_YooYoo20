// Post-build: inline JSON data for file:// compatibility
import { readFileSync, writeFileSync, existsSync, readdirSync } from 'fs';
import { join } from 'path';

var html = readFileSync('dist/index.html', 'utf8');
const site = readFileSync('data/site.json', 'utf8');
const events = readFileSync('data/events.json', 'utf8');
var works = '{}';
if (existsSync('data/works.json')) works = readFileSync('data/works.json', 'utf8');

// Inline all photo JSON data (file:// Chrome blocks fetch())
const photoDir = 'data/photos';
const photoData = {};
for (const f of readdirSync(photoDir)) {
  if (f.endsWith('.json')) {
    const key = f.replace('.json', '');
    photoData[key] = JSON.parse(readFileSync(join(photoDir, f), 'utf8'));
  }
}
const photoScript = '<script>window.__PHOTO_DATA__=' + JSON.stringify(photoData) + ';</script>';

// Inject data scripts at start of <head> (BEFORE main JS script)
const dataBlock =
  '<script type="application/json" id="site-data">' + site + '</script>\n' +
  '<script type="application/json" id="events-data">' + events + '</script>\n' +
  '<script type="application/json" id="works-data">' + works + '</script>\n' +
  photoScript;

// ── file:// compatibility ──
// 1. Inject data scripts right after <head>
html = html.replace('<head>', '<head>\n' + dataBlock);

// 2. Move main <script> from <head> to before </body>
//    (inline scripts ignore defer; must be after DOM elements)
//    First, extract the <script>...</script> block from <head>
var scriptMatch = html.match(/(<script type="module" crossorigin>[\s\S]*?<\/script>)/);
if (scriptMatch) {
  var mainScript = scriptMatch[1].replace('type="module" crossorigin', '');
  html = html.replace(scriptMatch[1], '');           // remove from head
  html = html.replace('</body>', mainScript + '\n</body>'); // append before </body>
}

writeFileSync('dist/index.html', html);
console.log('Deployed: JSON data inlined into dist/index.html');
console.log('  Photo keys: ' + Object.keys(photoData).length + ' files inlined');
