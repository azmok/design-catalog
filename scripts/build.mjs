import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';

const variants = ['Editorial Index', 'Featured Exhibition', 'Atelier Journal'];
const template = await readFile('prototype/index.html', 'utf8');

await rm('dist', { recursive: true, force: true });
await mkdir('dist', { recursive: true });
await cp('prototype/assets', 'dist/assets', { recursive: true });
for (const [index, name] of variants.entries()) {
  const variant = `v${index + 1}`;
  const directory = `dist/design-review/${variant}`;
  const page = template.replaceAll('{{variant}}', variant).replaceAll('{{name}}', name);
  await mkdir(directory, { recursive: true });
  await writeFile(`${directory}/index.html`, page);
  if (index === 0) await writeFile('dist/index.html', page.replace('<body ', '<body data-site '));
}

await mkdir('dist/design-system', { recursive: true });
await cp('prototype/design-system.html', 'dist/design-system/index.html');

const [script, fixtures, styles, font, sculpture, fontLicense, themeInit, themeModule] = await Promise.all([
  readFile('prototype/assets/app.js', 'utf8'),
  readFile('prototype/assets/fixtures.js', 'utf8'),
  readFile('prototype/assets/style.css', 'utf8'),
  readFile('prototype/assets/inter-latin.woff2', 'base64'),
  readFile('prototype/assets/prismatic.svg', 'base64'),
  readFile('prototype/assets/OFL-Inter.txt', 'utf8'),
  readFile('prototype/assets/theme-init.js', 'utf8'),
  readFile('prototype/assets/theme.js', 'utf8'),
]);
const portableScript = themeModule.replaceAll('export function ', 'function ') + '\n' + fixtures.replaceAll('export const ', 'const ') + '\n' +
  script.replace(/^import[^\n]+\n/gm, '').replaceAll('/assets/prismatic.svg', 'data:image/svg+xml;base64,' + sculpture);
const portableStyles = styles.replace('./inter-latin.woff2', 'data:font/woff2;base64,' + font);
const offlineHtml = template.replaceAll('{{variant}}', 'v1').replaceAll('{{name}}', variants[0])
  .replace('<body ', '<body data-offline ')
  .replace('<script src="/assets/theme-init.js"></script>', () => '<script>' + themeInit + '</script>')
  .replace('<link rel="stylesheet" href="/assets/style.css">', () => '<style>' + portableStyles + '</style>')
  .replace('<script type="module" src="/assets/app.js"></script>', '')
  .replace('</body>', () => '<script type="module">' + portableScript + '</script>\n</body>')
  .replace('</html>', () => '<!--\n' + fontLicense + '\n-->\n</html>');
await writeFile('dist/form-archive-review.html', offlineHtml);
