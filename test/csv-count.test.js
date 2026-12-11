import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import test from 'node:test';

const cli = fileURLToPath(new URL('../csv-count.js', import.meta.url));
function run(column, input) {
  const result = spawnSync(process.execPath, [cli, column], { input, encoding: 'utf8' });
  assert.ifError(result.error);
  return result;
}

test('counts quoted values in first-seen order, including an empty field', () => {
  const result = run('city', 'id,city\n1,"Paris, TX"\n2,Paris\n3,"Paris, TX"\n4,\n');
  assert.equal(result.status, 0, result.stderr);
  assert.deepEqual(JSON.parse(result.stdout), [
    { value: 'Paris, TX', count: 2 },
    { value: 'Paris', count: 1 },
    { value: '', count: 1 },
  ]);
});

test('returns an empty result for a header-only file', () => {
  const result = run('city', 'id,city\n');
  assert.equal(result.status, 0, result.stderr);
  assert.deepEqual(JSON.parse(result.stdout), []);
});

test('rejects a missing column', () => {
  const result = run('city', 'id,country\n1,France\n');
  assert.equal(result.status, 1);
  assert.equal(result.stdout, '');
  assert.match(result.stderr, /Column not found: city/);
});

test('ignores a UTF-8 BOM on the first header', () => {
  const result = run('city', '\uFEFFcity,score\nParis,1\nParis,2\n');
  assert.equal(result.status, 0, result.stderr);
  assert.deepEqual(JSON.parse(result.stdout), [{ value: 'Paris', count: 2 }]);
});

test('preserves U+FEFF in CSV values after stripping a leading BOM', () => {
  const result = run('city', '\uFEFF"city",score\r\nParis,1\r\n\uFEFFParis,2\r\nParis,3\r\n');
  assert.equal(result.status, 0, result.stderr);
  assert.deepEqual(JSON.parse(result.stdout), [
    { value: 'Paris', count: 2 },
    { value: '\uFEFFParis', count: 1 },
  ]);
});
