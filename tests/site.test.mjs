import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import vm from 'node:vm';

const dist = new URL('../dist/', import.meta.url);
const read = (f) => readFileSync(new URL(f, dist), 'utf8');

test('the site files are all in the build', () => {
  for (const f of ['index.html', 'app.js', 'app.css', 'blueprint.js', 'config.js', 'sw.js', 'manifest.webmanifest', 'icon.svg']) {
    assert.ok(existsSync(new URL(f, dist)), f + ' is missing');
  }
});

test('index.html loads the app', () => {
  const html = read('index.html');
  for (const src of ['app.js', 'blueprint.js', 'config.js', 'app.css']) assert.match(html, new RegExp(src.replace('.', '\.')));
});

test('the scripts have no syntax errors', () => {
  for (const f of ['app.js', 'blueprint.js', 'config.js', 'custom.js', 'sw.js']) {
    if (existsSync(new URL(f, dist))) new vm.Script(read(f), { filename: f });
  }
});

test('config points at the cloud with a public key only', () => {
  const ctx = { window: {} };
  vm.runInNewContext(read('config.js'), ctx);
  assert.match(ctx.window.APP_CONFIG.supabaseUrl, /^https:\/\/.+\.supabase\.co$/);
  assert.doesNotMatch(ctx.window.APP_CONFIG.supabaseKey, /service_role|^sb_secret_/);
});

test('blueprint defines the meetings system', () => {
  const ctx = { window: {} };
  vm.runInNewContext(read('blueprint.js'), ctx);
  assert.ok(ctx.window.BLUEPRINT && ctx.window.BLUEPRINT.name);
});
