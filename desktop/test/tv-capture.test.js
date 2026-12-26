import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import { captureScreen } from '../tv-capture.js';

async function folder(t) {
  const directory = await fs.mkdtemp(path.join(os.tmpdir(), 'capture-'));
  t.after(() => fs.rm(directory, { recursive: true, force: true }));
  return directory;
}

test('save exact screenshot bytes locally with a fresh name for each capture', async t => {
  const directory = await folder(t);
  const stdout = Buffer.from('89504e470d0a1a0a0d0a49454e44ae426082', 'hex');
  const run = async (_, args) => {
    assert.deepEqual(args, ['-s', '192.168.1.7:5555', 'exec-out', 'screencap', '-p']);
    return { stdout };
  };
  for (let i = 0; i < 2; i++) {
    const { name } = await captureScreen('adb', '192.168.1.7', 0, directory, run);
    assert.match(name, /\.png$/);
    assert.deepEqual(await fs.readFile(path.join(directory, name)), stdout);
  }
  assert.equal((await fs.readdir(directory)).length, 2);
});

test('reject bad durations and incomplete frames without saving a file', async t => {
  const directory = await folder(t);
  for (const seconds of [-1, '5', 999, null])
    await assert.rejects(captureScreen('adb', 'tv', seconds, directory, assert.fail), /duration/);
  await assert.rejects(captureScreen('adb', 'tv', 0, directory,
    async () => ({ stdout: Buffer.from('offline') })), /PNG/);
  assert.deepEqual(await fs.readdir(directory), []);
});

test('clean up exactly the recorded file even after a short read or recorder failure', async t => {
  const directory = await folder(t);
  for (const mode of ['ok', 'short', 'failed']) {
    const calls = [];
    const run = async (_, args) => {
      calls.push(args.slice(2));
      if (mode === 'failed' && args.includes('screenrecord')) throw new Error();
      const boxes = Buffer.from('0000000866747970000000096d6f6f7600000000016d646174000000000000001100', 'hex');
      return { stdout: mode === 'short' ? boxes.subarray(0, -1) : boxes };
    };
    const result = captureScreen('adb', 'tv', 15, directory, run);
    if (mode === 'ok') {
      const { name, bytes } = await result;
      assert.deepEqual(await fs.readFile(path.join(directory, name)), bytes);
    } else await assert.rejects(result, /recording|Recording/);
    const file = calls[0].at(-1);
    assert.match(file, /^\/data\/local\/tmp\/toolkit-[a-f0-9-]+\.mp4$/);
    assert.deepEqual(calls.at(-1), ['shell', 'rm', '-f', file]);
  }
  assert.equal((await fs.readdir(directory)).length, 1);
});
