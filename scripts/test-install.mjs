#!/usr/bin/env node
// Installs into a throwaway home folder and uses the installed copy the way
// Antigravity does: same hook commands, same stage server command.
import assert from 'node:assert/strict';
import { spawn, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import readline from 'node:readline';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
// Spaces and accents on purpose: real home folders have them.
const home = fs.mkdtempSync(path.join(os.tmpdir(), 'busy agy hömé '));
const env = { ...process.env, HOME: home, USERPROFILE: home };
for (const key of Object.keys(env)) if (/^(BUSY_AGY_|PLUGIN_)/.test(key)) delete env[key];
const plugin = path.join(home, '.gemini', 'config', 'plugins', 'busy-agy');
const data = path.join(home, '.gemini', 'busy-agy');
const sleep = ms => new Promise(r => setTimeout(r, ms));
const readJson = file => JSON.parse(fs.readFileSync(file, 'utf8'));
const shownPicture = () => readJson(path.join(plugin, 'themes', 'busy-agy-dark.json')).wallpapers.chatColumn.src;

async function waitFor(what, test, ms = 8000) {
  const end = Date.now() + ms;
  while (Date.now() < end) {
    try { if (test()) return; } catch { /* not there yet */ }
    await sleep(50);
  }
  assert.fail(`Timed out waiting for ${what}`);
}

function nativeInstall() {
  const [cmd, args] = process.platform === 'win32' ? ['cmd.exe', ['/d', '/c', '.\\install.bat']] : ['./install.sh', []];
  const r = spawnSync(cmd, args, { cwd: ROOT, env, encoding: 'utf8', input: '\n' });
  assert.equal(r.status, 0, `${cmd} failed: ${r.error || ''}${r.stdout}${r.stderr}`);
  assert.match(r.stdout, /Installed busy-agy/);
}

const hooks = Object.values(readJson(path.join(ROOT, 'hooks.json')))[0];
function hook(event, payload = {}) {
  const entry = hooks[event][0];
  const { command } = entry.hooks ? entry.hooks[0] : entry;
  const r = spawnSync(command, { cwd: plugin, env, shell: true, encoding: 'utf8', input: JSON.stringify({ hookEventName: event, conversationId: 'install-test', ...payload }) });
  assert.equal(r.status, 0, `${event}: ${r.stderr}`);
  assert.equal(r.stdout.trim(), '{}');
  assert.equal(r.stderr, '');
}

let server;
try {
  nativeInstall();
  assert.ok(plugin.startsWith(home) && fs.existsSync(path.join(plugin, 'plugin.json')), 'installed in the home folder');

  // Hooks alone, as when the stage server is not running.
  hook('SessionStart');
  hook('PreInvocation');
  assert.match(shownPicture(), /live\/thinking-/);
  assert.ok(fs.existsSync(path.join(plugin, shownPicture())), 'the picture exists');
  assert.equal(readJson(path.join(data, 'state.json')).act, 'thinking');

  // Stage server and hooks together.
  const stage = readJson(path.join(plugin, 'mcp_config.json')).mcpServers.stage;
  server = spawn(stage.command, stage.args.map(a => a.replace('${PLUGIN_ROOT}', plugin)), { cwd: home, env, stdio: ['pipe', 'pipe', 'inherit'] });
  const replies = new Map();
  readline.createInterface({ input: server.stdout }).on('line', line => { const m = JSON.parse(line); replies.set(m.id, m); });
  const call = async (id, method, params = {}) => {
    server.stdin.write(`${JSON.stringify({ jsonrpc: '2.0', id, method, params })}\n`);
    await waitFor(`reply to ${method}`, () => replies.has(id));
    return replies.get(id).result;
  };
  assert.equal((await call(1, 'initialize')).serverInfo.name, 'busy-agy-stage');
  assert.ok((await call(2, 'tools/list')).tools.length >= 5);
  assert.match((await call(3, 'resources/read', { uri: 'ui://busy-agy/stage.html' })).contents[0].text, /<canvas/);
  await waitFor('the server to take over the wallpaper', () => readJson(path.join(data, 'wallpaper-owner.json')).pid === server.pid);

  hook('PreToolUse', { toolCall: { id: '1', name: 'run_command', args: { CommandLine: 'ls' } } });
  await waitFor('the terminal picture', () => /live\/running-/.test(shownPicture()));
  hook('PostToolUse', { toolCall: { id: '1', name: 'run_command' } });
  hook('PreInvocation');
  await waitFor('the return to thinking', () => /live\/thinking-/.test(shownPicture()));
  await call(4, 'tools/call', { name: 'set_costume', arguments: { hat: 'wizard' } });
  hook('Stop', { fullyIdle: true });
  await waitFor('the done picture', () => /live\/done-/.test(shownPicture()));
  assert.equal(readJson(path.join(data, 'state.json')).hat, 'wizard');
  const gone = new Promise(r => server.once('exit', r));
  server.kill();
  await gone;
  server = null;

  // Updating is installing again; it keeps the outfit.
  nativeInstall();
  assert.equal(readJson(path.join(data, 'state.json')).hat, 'wizard');

  const r = spawnSync(process.execPath, [path.join(plugin, 'scripts', 'install.mjs'), '--uninstall'], { cwd: home, env, encoding: 'utf8' });
  assert.equal(r.status, 0, r.stderr);
  assert.ok(!fs.existsSync(plugin) && !fs.existsSync(data), 'nothing is left behind');
  console.log(`✓ Clean install, hooks, stage server, update and uninstall passed (${process.platform}, Node ${process.versions.node})`);
} finally {
  server?.kill();
  fs.rmSync(home, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
}
