import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

const execute = promisify(execFile);
const field = /^Row: \d+ key=([a-zA-Z0-9_]+), title=([^\r\n]{1,128}?), type=(choice|boolean), default=([^,]+), choices=([^,]+), randomAllowed=(true|false)(?:, min=\d+, max=\d+)?$/;
const saved = /^Row: \d+ key=([a-zA-Z0-9_]+), value=(.+)$/;

export function parseOptions(schema, settings) {
  const current = new Map();
  for (const line of settings.split(/\r?\n/)) {
    const row = saved.exec(line);
    if (row) current.set(row[1], row[2]);
  }
  const options = [];
  for (const line of schema.split(/\r?\n/)) {
    const row = field.exec(line);
    if (!row || /retained, inactive/i.test(row[2])) continue;
    const [, key, title, type, initial, list] = row;
    const choices = list.split('|');
    const value = current.get(key);
    if (!choices.includes(value) || !choices.includes(initial) ||
        !choices.every(item => /^[a-zA-Z0-9_.% -]{1,64}$/.test(item))) continue;
    options.push({ key, title, type, choices, value });
  }
  if (!options.length) throw new Error('No compatible controls found. Update this screensaver on the TV and try again.');
  return options;
}

export function saverSettings(adb, run = execute) {
  async function command(ip, args) {
    const { stdout } = await run(adb, ['-s', ip + ':5555', 'shell', 'content', ...args],
      { timeout: 15000, maxBuffer: 128 * 1024, windowsHide: true });
    return stdout;
  }

  return {
    async read(ip, pkg) {
      const query = path => command(ip, ['query', '--uri', 'content://' + pkg + '.settings/' + path]);
      const [schema, values] = await Promise.all([query('schema'), query('settings')]);
      return parseOptions(schema, values);
    },
    async write(ip, pkg, option, value) {
      if (!/^[a-zA-Z0-9_]+$/.test(option.key) || !option.choices.includes(value) ||
          !/^[a-zA-Z0-9_.% -]{1,64}$/.test(value)) throw new Error('Choose a listed value.');
      // ADB joins shell arguments. Keep multi-word choices together on the TV.
      await command(ip, ['update', '--uri', 'content://' + pkg + '.settings/settings',
        '--bind', 'key:s:' + option.key, '--bind', "'value:s:" + value + "'"]);
    },
  };
}
