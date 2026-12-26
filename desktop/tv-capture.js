import { execFile } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { promisify } from 'node:util';

const execute = promisify(execFile);

function completeRecording(bytes) {
  let offset = 0;
  let frames = false;
  let index = false;
  while (offset + 8 <= bytes.length) {
    // Fire OS uses an extended 64-bit length for the media data box.
    const extended = bytes.readUInt32BE(offset) === 1;
    const header = extended ? 16 : 8;
    if (offset + header > bytes.length) return false;
    const size = extended ? Number(bytes.readBigUInt64BE(offset + 8)) : bytes.readUInt32BE(offset);
    const box = bytes.toString('ascii', offset + 4, offset + 8);
    if (offset === 0 && box !== 'ftyp') return false;
    if (size < header || offset + size > bytes.length) return false;
    if (box === 'mdat' && size > header) frames = true;
    if (box === 'moov' && size > header) index = true;
    offset += size;
  }
  return offset === bytes.length && frames && index;
}

export async function captureScreen(adb, ip, seconds, directory, run = execute) {
  if (![0, 5, 10, 15, 30].includes(seconds))
    throw new Error('Choose a listed capture duration.');

  async function command(args, timeout = 30000) {
    const { stdout } = await run(adb, ['-s', ip + ':5555', ...args], {
      encoding: 'buffer',
      maxBuffer: 32 * 1024 * 1024,
      windowsHide: true,
      timeout,
    });
    return stdout;
  }

  const id = randomUUID();
  let bytes;
  if (seconds === 0) {
    bytes = await command(['exec-out', 'screencap', '-p']);
    if (bytes.subarray(0, 8).toString('hex') !== '89504e470d0a1a0a' ||
        bytes.subarray(-8).toString('hex') !== '49454e44ae426082')
      throw new Error('The TV did not return a complete PNG. Try again from Home.');
  } else {
    // Android needs a seekable file to finalize an MP4. Remove only our own clip.
    const remote = '/data/local/tmp/toolkit-' + id + '.mp4';
    try {
      await command(['shell', 'screenrecord', '--size', '1280x720', '--bit-rate',
        '4000000', '--time-limit', String(seconds), remote], seconds * 1000 + 15000);
      bytes = await command(['exec-out', 'cat', remote], 90000);
    } catch {
      throw new Error('Recording failed. Check that the TV supports screenrecord and has free space.');
    } finally {
      await command(['shell', 'rm', '-f', remote]).catch(() => {
        throw new Error('Could not remove the temporary recording from the TV at ' + remote);
      });
    }
    if (!completeRecording(bytes))
      throw new Error('The TV returned an incomplete recording. Try a shorter duration.');
  }
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  const name = 'TV-' + stamp + '-' + id.slice(0, 8) + (seconds ? '.mp4' : '.png');
  await fs.mkdir(directory, { recursive: true });
  const file = path.join(directory, name);
  const handle = await fs.open(file, 'wx', 0o600);
  try {
    await handle.writeFile(bytes);
  } catch (error) {
    await fs.rm(file, { force: true });
    throw error;
  } finally {
    await handle.close();
  }
  return { name, bytes };
}
