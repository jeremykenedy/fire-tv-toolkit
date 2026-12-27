import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { parseOptions } from '../saver-settings.js';

const scenes = JSON.parse(fs.readFileSync(new URL('./fixtures/refreshed-savers.json', import.meta.url)));

for (const scene of scenes) {
  test(scene.name + ' exposes every supported provider control and saved value', () => {
    const controls = parseOptions(scene.schema, scene.values);
    const expected = scene.schema.split(/\r?\n/).filter(line => !/retained, inactive/.test(line));
    assert.equal(controls.length, expected.length);
    for (const line of expected) {
      const [, key, title, initial, choices] = /^Row: \d+ key=([^,]+), title=(.+?), type=.+?, default=([^,]+), choices=([^,]+),/.exec(line);
      const option = controls.find(item => item.key === key);
      assert.equal(option.title, title);
      assert.deepEqual(option.choices, choices.split('|'));
      assert.ok(option.choices.includes(initial));
      assert.ok(option.choices.includes(option.value));
      assert.ok(scene.values.split(/\r?\n/).some(value => value.endsWith('key=' + key + ', value=' + option.value)));
    }
  });
}
