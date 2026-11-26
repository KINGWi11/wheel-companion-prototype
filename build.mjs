// Builds the prototype into one self-contained HTML page.
//   docs/               the website (GitHub Pages serves main /docs): index.html, manifest and icons, so it can run full screen from a phone's home screen
//   dist/artifact.html  page body only, for the claude.ai Artifact viewer (it adds the document skeleton)
// Usage: node build.mjs
import { readFileSync, writeFileSync, mkdirSync, copyFileSync } from 'node:fs';

const read = p => readFileSync(new URL(p, import.meta.url), 'utf8');
const css = read('./src/styles.css');
const js = read('./src/app.js');
if (/<\/script/i.test(js) || /<\/style/i.test(css)) throw new Error('Inline source contains a closing tag');

const page = read('./src/page.html').replace('/*@@CSS@@*/', () => css).replace('/*@@JS@@*/', () => js);
mkdirSync(new URL('./dist/', import.meta.url), { recursive: true });
mkdirSync(new URL('./docs/', import.meta.url), { recursive: true });
writeFileSync(new URL('./dist/artifact.html', import.meta.url), page);

const icon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="#2453E8"/><g fill="none" stroke="#fff" stroke-width="4.2" stroke-linecap="round"><circle cx="32" cy="32" r="19"/><path d="M14.6 29.2c5.8-2.2 11.6-3.2 17.4-3.2s11.6 1 17.4 3.2"/><path d="m30 35.6-1.6 14.8M34 35.6l1.6 14.8"/></g><circle cx="32" cy="33.6" r="4" fill="#fff"/></svg>`;
writeFileSync(new URL('./docs/icon.svg', import.meta.url), icon);
copyFileSync(new URL('./src/apple-touch-icon.png', import.meta.url), new URL('./docs/apple-touch-icon.png', import.meta.url));
writeFileSync(new URL('./docs/.nojekyll', import.meta.url), ''); // serve files as-is, no Jekyll step
writeFileSync(new URL('./docs/manifest.webmanifest', import.meta.url), JSON.stringify({
  name: 'Wheel companion prototype', short_name: 'Wheel', start_url: './', display: 'standalone', orientation: 'portrait',
  background_color: '#F3F4F1', theme_color: '#F3F4F1', icons: [{ src: 'icon.svg', sizes: 'any', type: 'image/svg+xml' }],
}, null, 2));

const head = `<!doctype html>
<html lang="en-GB">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#F3F4F1">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="default">
<meta name="apple-mobile-web-app-title" content="Wheel">
<meta name="robots" content="noindex">
<link rel="icon" href="icon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="apple-touch-icon.png">
<link rel="manifest" href="manifest.webmanifest">
`;
writeFileSync(new URL('./docs/index.html', import.meta.url), head + page + '\n</html>\n');
console.log(`built: docs/index.html (${(page.length / 1024).toFixed(1)} KB) and dist/artifact.html`);
