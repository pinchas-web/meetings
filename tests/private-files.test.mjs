import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const ws = '11111111-1111-4111-8111-111111111111';
const path = ws + '/photo.jpg';
function load() {
  const created = [], revoked = [];
  class TestURL extends URL {
    static createObjectURL(blob) { created.push(blob); return 'blob:private-image'; }
    static revokeObjectURL(url) { revoked.push(url); }
  }
  const ctx = { window: {}, URL: TestURL };
  vm.runInNewContext(readFileSync(new URL('../private-files.js', import.meta.url), 'utf8'), ctx);
  return { files: ctx.window.PRIVATE_FILES, created, revoked };
}
test('recognizes stable private references and legacy links on our own storage host', () => {
  const { files } = load();
  assert.equal(files.objectPath('storage://app-files/' + path), path);
  assert.equal(files.objectPath('https://own.supabase.co/storage/v1/object/public/app-files/' + path, 'https://own.supabase.co'), path);
  assert.equal(files.objectPath('https://other.supabase.co/storage/v1/object/public/app-files/' + path, 'https://own.supabase.co'), null);
  assert.equal(files.objectPath('storage://app-files/' + ws + '/../secrets'), null);
  assert.equal(files.objectPath('storage://app-files/invalid/photo.jpg'), null);
});
test('private images never emit public URLs into the page', () => {
  const { files } = load();
  assert.equal(files.attributes('storage://app-files/' + path), `data-private-photo="${path}"`);
  assert.equal(files.attributes('data:image/png;base64,abc'), 'src="data:image/png;base64,abc"');
  assert.ok(files.attributes('" onerror="bad').includes('&quot;'));
});
test('downloads photos using the signed-in storage client and releases blob URLs', async () => {
  const { files, created, revoked } = load();
  const image = { isConnected: true, getAttribute: () => path };
  const blob = {};
  const client = { storage: { from(bucket) { assert.equal(bucket, 'app-files'); return { async download(p) { assert.equal(p, path); return { data: blob }; } }; } } };
  await files.hydrate({ querySelectorAll: () => [image] }, client);
  assert.equal(image.src, 'blob:private-image');
  assert.equal(created[0], blob);
  files.release();
  assert.deepEqual(revoked, ['blob:private-image']);
});
test('refused downloads do not expose a public fallback or blob', async () => {
  const { files, created } = load();
  const image = { isConnected: true, getAttribute: () => path };
  await files.hydrate({ querySelectorAll: () => [image] }, { storage: { from: () => ({ download: async () => ({ error: { message: 'access denied' } }) }) } });
  assert.equal(image.src, undefined);
  assert.equal(created.length, 0);
});
test('detached images and invalid paths receive no downloaded photo', async () => {
  const { files, created } = load();
  let downloads = 0;
  const images = [{ isConnected: false, getAttribute: () => path }, { isConnected: true, getAttribute: () => '../outside' }];
  await files.hydrate({ querySelectorAll: () => images }, { storage: { from: () => ({ download: async () => { downloads++; return { data: {} }; } }) } });
  assert.equal(downloads, 1);
  assert.equal(created.length, 0);
});
