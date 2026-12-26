import assert from 'node:assert/strict';
import test from 'node:test';
import { parseOptions, saverSettings } from '../saver-settings.js';

const schema = [
  'Row: 0 key=sky, title=Sky, type=choice, default=local time, choices=local time|sun|night|random, randomAllowed=true',
  'Row: 1 key=old, title=Legacy (retained, inactive), type=choice, default=on, choices=on|off, randomAllowed=false',
  'Row: 2 key=randomize_all, title=Randomize all, type=boolean, default=false, choices=false|true, randomAllowed=false',
].join('\r\n');

test('match available settings by key, preserving multi-word and random choices', () => {
  const rows = parseOptions(schema, 'Row: 0 key=randomize_all, value=true\nRow: 1 key=old, value=on\nRow: 2 key=sky, value=local time');
  assert.deepEqual(rows.map(row => [row.key, row.value]), [['sky','local time'],['randomize_all','true']]);
  assert.deepEqual(rows[0].choices, ['local time','sun','night','random']);
  assert.throws(() => parseOptions(schema, 'Row: 0 key=sky, value=unknown'), /compatible/);
  assert.throws(() => parseOptions(schema.replace('night', 'night;exit'), 'Row: 0 key=sky, value=sun'), /compatible/);
});

test('block unlisted and unsafe TV choices before calling ADB', async () => {
  const controls = saverSettings('adb', assert.fail);
  for (const value of ['absent', 'sun;echo', "sun'"]) {
    await assert.rejects(controls.write('tv', 'pkg', {key:'sky',choices:['sun','sun;echo',"sun'"]}, value), /listed/);
  }
});
