import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { SCREENSAVERS } from '../src/screensaver-registry.js';

export function screensaverGrid() {
  const catalog = [...SCREENSAVERS].sort((a, b) => a.name.localeCompare(b.name, 'en'));
  const rows = ['<table>'];
  for (let i = 0; i < catalog.length; i += 3) {
    rows.push('  <tr>');
    for (const { name, repo } of catalog.slice(i, i + 3)) {
      const image = `docs/screenshots/screensaver-${name.toLowerCase().replaceAll(' ', '-')}.jpg`;
      const label = name.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;');
      rows.push(`    <td align="center" width="33%"><a href="https://github.com/${repo}">` +
        `<img src="${image}" alt="${label} preview"><br>${label}</a></td>`);
    }
    rows.push('  </tr>');
  }
  return [...rows, '</table>'].join('\n');
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const readme = new URL('../README.md', import.meta.url);
  const text = fs.readFileSync(readme, 'utf8');
  const block = /<!-- screensavers:start -->\n[\s\S]*?\n<!-- screensavers:end -->/;
  if (!block.test(text)) throw new Error('Missing screensaver grid markers');
  fs.writeFileSync(readme, text.replace(block, `<!-- screensavers:start -->\n${screensaverGrid()}\n<!-- screensavers:end -->`));
}
