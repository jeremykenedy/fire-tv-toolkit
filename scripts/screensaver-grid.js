import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { SCREENSAVERS } from '../src/screensaver-registry.js';

export function screensaverGrid(prefix = '') {
  const catalog = [...SCREENSAVERS].sort((a, b) => a.name.localeCompare(b.name, 'en'));
  const rows = ['<table>'];
  for (let i = 0; i < catalog.length; i += 3) {
    rows.push('  <tr>');
    for (const { name, repo } of catalog.slice(i, i + 3)) {
      const image = `docs/screenshots/screensaver-${name.toLowerCase().replaceAll(' ', '-')}.jpg`;
      const label = name.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;');
      rows.push(`    <td align="center" width="33%"><a href="https://github.com/${repo}">` +
        `<img src="${prefix}${image}" alt="${label} preview"><br>${label}</a></td>`);
    }
    rows.push('  </tr>');
  }
  return [...rows, '</table>', '',
    'Fireworks Bay previews adapt [film by yamayamaworld](https://github.com/jeremykenedy/fireworks-bay/blob/v1.0.0/NOTICE) under [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/).',
    'Jellyfish Tides previews use [footage by FASTILY](https://github.com/jeremykenedy/jellyfish-tides/blob/v1.0.0/NOTICE), adapted under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).'].join('\n');
}

export function galleryPage() {
  return '# Screensaver repositories\n\nSelect a screenshot or name to open the repository on GitHub.\n\n' +
    screensaverGrid('../') + '\n';
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const readme = new URL('../README.md', import.meta.url);
  const text = fs.readFileSync(readme, 'utf8');
  const block = /<!-- screensavers:start -->\n[\s\S]*?\n<!-- screensavers:end -->/;
  if (!block.test(text)) throw new Error('Missing screensaver grid markers');
  fs.writeFileSync(readme, text.replace(block, `<!-- screensavers:start -->\n${screensaverGrid()}\n<!-- screensavers:end -->`));
  fs.writeFileSync(new URL('../docs/SCREENSAVER-GALLERY.md', import.meta.url), galleryPage());
}
