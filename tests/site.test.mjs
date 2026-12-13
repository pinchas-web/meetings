import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import vm from 'node:vm';

const dist = new URL('../dist/', import.meta.url);
const read = (f) => readFileSync(new URL(f, dist), 'utf8');

test('the site files are all in the build', () => {
  for (const f of ['index.html', 'app.js', 'private-files.js', 'app.css', 'blueprint.js', 'config.js', 'sw.js', 'manifest.webmanifest', 'icon.svg']) {
    assert.ok(existsSync(new URL(f, dist)), f + ' is missing');
  }
});

test('index.html loads the app', () => {
  const html = read('index.html');
  for (const src of ['app.js', 'private-files.js', 'blueprint.js', 'config.js', 'app.css']) assert.match(html, new RegExp(src.replace('.', '\.')));
});

test('the scripts have no syntax errors', () => {
  for (const f of ['app.js', 'private-files.js', 'blueprint.js', 'config.js', 'custom.js', 'sw.js']) {
    if (existsSync(new URL(f, dist))) new vm.Script(read(f), { filename: f });
  }
});

test('config points at the cloud with a public key only', () => {
  const ctx = { window: {} };
  vm.runInNewContext(read('config.js'), ctx);
  assert.match(ctx.window.APP_CONFIG.supabaseUrl, /^https:\/\/.+\.supabase\.co$/);
  assert.doesNotMatch(ctx.window.APP_CONFIG.supabaseKey, /service_role|^sb_secret_/);
});

test('the server sends the security headers and runs as a regular user', () => {
  const caddy = readFileSync(new URL('../Caddyfile', import.meta.url), 'utf8');
  for (const h of ['Strict-Transport-Security', 'X-Content-Type-Options "nosniff"', 'Content-Security-Policy', "frame-ancestors 'none'"]) {
    assert.ok(caddy.includes(h), h + ' is missing from the Caddyfile');
  }
  assert.match(caddy, /:\{\$PORT:8080\}/);
  const docker = readFileSync(new URL('../Dockerfile', import.meta.url), 'utf8');
  assert.match(docker, /^USER web$/m);
  for (const from of docker.match(/^FROM \S+/gm).filter(l => !/^FROM (build|test)$/.test(l))) {
    assert.match(from, /@sha256:[0-9a-f]{64}$/, from + ' is not pinned');
  }
});

test('the content policy allows every outside address the site loads', () => {
  const caddy = readFileSync(new URL('../Caddyfile', import.meta.url), 'utf8');
  const ctx = { window: {} };
  vm.runInNewContext(read('config.js'), ctx);
  assert.ok(caddy.includes(ctx.window.APP_CONFIG.supabaseUrl), 'the Supabase address is not allowed in the policy');
  for (const host of ['https://cdn.jsdelivr.net', 'https://fonts.googleapis.com', 'https://fonts.gstatic.com']) {
    assert.ok(caddy.includes(host), host + ' is not allowed in the policy');
  }
});

test('blueprint defines the meetings system', () => {
  const ctx = { window: {} };
  vm.runInNewContext(read('blueprint.js'), ctx);
  assert.ok(ctx.window.BLUEPRINT && ctx.window.BLUEPRINT.name);
});

