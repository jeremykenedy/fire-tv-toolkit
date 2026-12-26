import { execFile } from 'node:child_process';
import { createHash, randomUUID } from 'node:crypto';
import { createReadStream } from 'node:fs';
import fs from 'node:fs/promises';
import path from 'node:path';
import { promisify } from 'node:util';

const execute = promisify(execFile);
const roots = ['Download', 'Movies', 'Pictures', 'Music'];
const cancelled = { cancelled: true };

function valid(name) {
  return typeof name === 'string' && name.length > 0 && !name.startsWith('.') &&
    !/[\x00-\x1f\\/:*?"<>|\x7f]/.test(name) && !/[ .]$/.test(name) &&
    !/^(con|prn|aux|nul|com[1-9]|lpt[1-9])(\.|$)/i.test(name) && Buffer.byteLength(name) <= 255;
}

function quote(value) {
  return "'" + value.replaceAll("'", "'\\''") + "'";
}

async function digest(file) {
  const hash = createHash('sha256');
  for await (const chunk of createReadStream(file)) hash.update(chunk);
  return hash.digest('hex');
}

async function freeSpace(directory, required) {
  const { bavail, bsize } = await fs.statfs(directory);
  if (bavail * bsize < required) throw new Error('Choose a folder with more free space.');
}

export function tvFiles(adb, pick, confirm, run = execute) {
  return async function files(ip, request, verify, signal) {
    const { operation, folder, name } = request;
    if (!Array.isArray(folder) || folder.length > 32 || !roots.includes(folder[0]) ||
        !folder.every(valid)) throw new Error('Choose a shared TV folder.');
    const dir = '/sdcard/' + folder.join('/');
    const guard = folder.map((_, i) =>
      '! test -L ' + quote('/sdcard/' + folder.slice(0, i + 1).join('/'))).join(' && ');
    async function command(args, cleanup = false) {
      try {
        const { stdout } = await run(adb, ['-s', ip + ':5555', ...args], {
          windowsHide: true, maxBuffer: 4194304, timeout: args[0] === 'shell' ? 60000 : 600000,
          signal: cleanup ? undefined : signal,
        });
        return stdout;
      } catch {
        if (!cleanup && signal.aborted) throw new Error('Transfer cancelled.');
        throw new Error('Check the TV connection and folder permissions, then refresh.');
      }
    }
    const shell = (script, cleanup) => command(['shell', guard + ' && cd ' + quote(dir) +
      ' || exit 1; ' + script], cleanup);
    const available = async () => {
      const data = (await shell('df -k . | tail -1')).trim().split(/\s+/);
      const bytes = Number(data[3]) * 1024;
      if (!Number.isSafeInteger(bytes) || bytes < 0) throw new Error('Cannot read TV free space.');
      return bytes;
    };
    if (operation === 'list') {
      const free = await available();
      const listing = await shell('for f in ./*; do [ -e "$f" ] || continue; ' +
        '[ ! -L "$f" ] || continue; info=$(stat -c "%f %s %Y" "$f") || continue; ' +
        'printf "%s %s\\0" "$info" "$f"; done');
      const items = [];
      for (const row of listing.split('\0')) {
        const match = row.match(/^([0-9a-f]+) (\d+) (\d+) \.\/(.+)$/i);
        if (!match || !valid(match[4])) continue;
        const kind = parseInt(match[1], 16) & 0xf000;
        if (![0x4000, 0x8000].includes(kind)) continue;
        items.push({ name: match[4], directory: kind === 0x4000, bytes: Number(match[2]), modified: Number(match[3]) });
      }
      items.sort((a, b) => Number(b.directory) - Number(a.directory) || a.name.localeCompare(b.name, undefined, { numeric: true }));
      return { items, free };
    }
    async function check(file, remote) {
      const checksum = (await shell('sha256sum ' + quote(remote))).slice(0, 64);
      if (checksum !== await digest(file)) throw new Error('The copy did not match. Refresh and try again.');
    }
    const temp = '.toolkit-' + randomUUID();
    if (operation === 'send') {
      const file = await pick('openFile');
      if (!file) return cancelled;
      const base = path.basename(file);
      const stat = await fs.lstat(file);
      if (!stat.isFile() || !valid(base)) throw new Error('Choose a regular file with a portable name.');
      const target = quote('./' + base);
      const vacant = '[ ! -e ' + target + ' ] && [ ! -L ' + target + ' ]';
      if (!(await confirm({ ip, title: 'Send file to this TV?', detail: dir + '/' + base + '\n' + stat.size.toLocaleString() + ' bytes. Existing files are kept.' }))) return cancelled;
      await verify();
      if ((await shell(vacant + ' && echo ready || echo exists')).trim() !== 'ready')
        throw new Error('That name is already in use on the TV. Rename the source file.');
      if ((await available()) < stat.size + 64 * 1024 * 1024)
        throw new Error('Leave at least 64 MB free on the TV after transfer.');
      try {
        await command(['push', file, dir + '/' + temp]);
        await check(file, temp);
        await verify();
        await shell(vacant + ' && mv -nT ' + temp + ' ' + target + ' && [ ! -e ' + temp + ' ]');
        return { sent: base };
      } catch (error) {
        await verify();
        await shell('rm -f ' + temp, true);
        throw error;
      }
    }
    if (operation !== 'get' || !valid(name)) throw new Error('Select a listed file.');
    const dest = await pick('openDirectory');
    if (!dest) return cancelled;
    await verify();
    const source = quote('./' + name);
    const meta = await shell('[ -f ' + source + ' ] && [ ! -L ' + source + ' ] && stat -c "%s %Y" ' + source);
    if (meta.trim() !== request.bytes + ' ' + request.modified)
      throw new Error('That TV file changed. Refresh before copying.');
    await freeSpace(dest, request.bytes);
    const partial = path.join(dest, temp);
    const final = path.join(dest, name);
    try {
      await command(['pull', dir + '/' + name, partial]);
      await check(partial, './' + name);
      signal.throwIfAborted();
      await fs.link(partial, final);
      return { saved: name };
    } catch (error) {
      if (error.code === 'EEXIST') throw new Error('That file already exists. Choose another folder.');
      throw error;
    } finally {
      await fs.rm(partial, { force: true });
    }
  };
}
