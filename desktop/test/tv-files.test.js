import test from 'node:test';
import assert from 'node:assert/strict';
import { tvFiles } from '../tv-files.js';

const ip = '192.0.2.50';
const unexpected = () => assert.fail('unexpected file access');
const signal = new AbortController().signal;

test('rejects private, hidden, malformed and parent paths before touching the TV', async () => {
  const files = tvFiles('adb', unexpected, unexpected, unexpected);
  for (const folder of [[], ['Android'], ['Movies', '..'], ['Music', 'a/b'], ['Download', '.secret']]) {
    await assert.rejects(files(ip, { operation: 'list', folder }, unexpected, signal), /shared TV folder/);
  }
  await assert.rejects(files(ip, { operation: 'get', folder: ['Download'], name: '../other' }, unexpected, signal), /listed file/);
});

test('shared folders list directories before files and skip links and unsafe names', async () => {
  const files = tvFiles('adb', unexpected, unexpected, async (_, args) => {
    assert.deepEqual(args.slice(0, 3), ['-s', ip + ':5555', 'shell']);
    return { stdout: args[3].includes('df -k')
      ? 'dev 900 100 800 12% /storage'
      : "81b4 64 200 ./Sam's music.m3u\0a1ff 1 199 ./link\0"+"41c0 0 197 ./Albums\0"+"81b4 10 190 ./hidden/name\0" };
  });
  const { items, free } = await files(ip, { operation: 'list', folder: ['Music'] }, unexpected, signal);
  assert.equal(free, 800 * 1024);
  assert.deepEqual(items.map(i => i.name), ['Albums', "Sam's music.m3u"]);
  assert.equal(items[1].bytes, 64);
});

test('a changed TV file stops the copy before any pull', async () => {
  const files = tvFiles('adb', async () => '/tmp', unexpected, async (_, args) => {
    assert.equal(args[2], 'shell');
    return { stdout: '120 202' };
  });
  await assert.rejects(files(ip, { operation: 'get', folder: ['Pictures'], name: 'test.png',
    bytes: 120, modified: 199 }, async () => ip, signal), /changed/);
});
