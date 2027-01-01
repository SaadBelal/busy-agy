#!/usr/bin/env node
import assert from 'node:assert/strict';
import { spawn, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { VALID_ACTS, VALID_HATS, VALID_PERCHES } from '../lib/state.mjs';
import { renderMascotSvg } from '../lib/svg-mascot.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const TMP_DIR = fs.mkdtempSync(path.join(os.tmpdir(), 'busy-agy-test-'));
const STATE_FILE = path.join(TMP_DIR, 'state.json');

let passed = 0;
function check(label, fn) {
  fn();
  passed += 1;
}

async function checkAsync(label, fn) {
  await fn();
  passed += 1;
}

function runHook(eventName, payload, rawInputOverride) {
  const res = spawnSync(
    process.execPath,
    [path.join(ROOT_DIR, 'scripts', 'hook-handler.mjs'), eventName],
    {
      input:
        rawInputOverride !== undefined
          ? rawInputOverride
          : JSON.stringify({ hookEventName: eventName, ...payload }),
      env: { ...process.env, BUSY_AGY_STATE: STATE_FILE, BUSY_AGY_SVG_ROOT: TMP_DIR },
      encoding: 'utf8',
    },
  );
  assert.equal(res.status, 0, `Hook ${eventName} exited with ${res.status}: ${res.stderr}`);
  assert.equal(res.stdout.trim(), '{}', `Hook ${eventName} must fail-open with {}`);
  return JSON.parse(fs.readFileSync(STATE_FILE, 'utf8'));
}

function parseSvgRects(svg) {
  const rects = [];
  const re = /<rect\s+([^>]+?)\/>/g;
  let m;
  while ((m = re.exec(svg)) !== null) {
    const attrs = {};
    for (const am of m[1].matchAll(/(\w+)="([^"]*)"/g)) {
      attrs[am[1]] = am[2];
    }
    rects.push({
      x: Number(attrs.x),
      y: Number(attrs.y),
      w: Number(attrs.width),
      h: Number(attrs.height),
      fill: attrs.fill,
      cls: attrs.class || '',
    });
  }
  return rects;
}

// ---------------------------------------------------------------------------
// 1. Plugin & Theme Manifest Validation (Antigravity spec compliance)
// ---------------------------------------------------------------------------
function testManifestsAndThemes() {
  check('plugin.json allowed top-level keys & logo path', () => {
    const allowed = new Set([
      'name', 'displayName', 'version', 'description', 'logo',
      'suggestedPrompts', 'author', 'homepage', 'repository', 'disabled',
    ]);
    const manifest = JSON.parse(fs.readFileSync(path.join(ROOT_DIR, 'plugin.json'), 'utf8'));
    for (const key of Object.keys(manifest)) {
      assert.ok(allowed.has(key), `Unexpected plugin.json key: ${key}`);
    }
    assert.ok(fs.existsSync(path.join(ROOT_DIR, manifest.logo)), 'logo file must exist');
    assert.ok(manifest.suggestedPrompts.length <= 3, 'at most 3 suggestedPrompts');
  });

  check('themes JSON compliance (hex seeds, valid chatColumn wallpaper)', () => {
    const hex6 = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i;
    for (const file of ['busy-agy-dark.json', 'busy-agy-light.json']) {
      const themePath = path.join(ROOT_DIR, 'themes', file);
      const raw = fs.readFileSync(themePath, 'utf8');
      assert.ok(Buffer.byteLength(raw, 'utf8') <= 64 * 1024, `${file} <= 64 KiB`);
      const theme = JSON.parse(raw);
      assert.ok(['dark', 'light'].includes(theme.mode));
      for (const k of ['background', 'foreground', 'primary', 'primaryForeground', 'codeForeground']) {
        assert.match(theme.seeds[k], hex6, `${file} seed ${k} must be opaque #rgb/#rrggbb`);
      }
      const wp = theme.wallpapers?.chatColumn;
      assert.ok(wp, `${file} must define wallpapers.chatColumn`);
      assert.equal(wp.src, 'assets/chat-mascot.svg');
      assert.equal(wp.rendering, 'pixelated');
      assert.ok(wp.opacity > 0 && wp.opacity <= 1);
    }
  });

  check('ui/stage.html is CSP-safe (no external scripts/stylesheets)', () => {
    const html = fs.readFileSync(path.join(ROOT_DIR, 'ui', 'stage.html'), 'utf8');
    assert.ok(!/<script[^>]+src=/i.test(html), 'stage.html must not load external scripts');
    assert.ok(!/<link[^>]+rel=["']stylesheet["']/i.test(html), 'stage.html must not load external CSS');
    assert.ok(Buffer.byteLength(html, 'utf8') < 10 * 1024 * 1024);
  });

  console.log('✓ Manifest, theme & CSP checks passed (3/3)');
}

// ---------------------------------------------------------------------------
// 2. SVG Geometry, Grounding, Animation Props & Wardrobe Matrix
// ---------------------------------------------------------------------------
function testSvgGeometryAndAnimations() {
  const expectedMarkers = {
    idle: 'mascot-idle',
    thinking: 'orbit-dots',
    deepthink: 'bulb-glow',
    coding: 'rise1',
    writing: '#F8FAFC',
    reading: 'scan',
    searching: 'search-sweep',
    browsing: '#2563EB',
    running: '#4ADE80',
    testing: '#4ADE80',
    debugging: 'bug-zap',
    git: 'git-tree',
    installing: 'pkg-box',
    deploying: 'rocket-launch',
    waiting: 'wait-bar',
    swarm: 'mini-bob1',
    compacting: '#C084FC',
    sleeping: 'sleep-z',
    coffee: 'coffee-mug',
    juggling: 'juggle-orbs',
    music: 'music-notes',
    gaming: 'gamepad',
    party: 'party-fireworks',
    error: 'error-shake',
    done: 'mascot-done',
  };

  for (const act of VALID_ACTS) {
    check(`SVG state "${act}" is valid XML, grounded at y=760, and has distinct visual prop`, () => {
      const svg = renderMascotSvg({ act, hat: 'none', perch: 'box', subagentCount: 3 });
      assert.ok(svg.startsWith('<?xml version="1.0"'));
      assert.ok(svg.includes('<svg xmlns="http://www.w3.org/2000/svg"'));
      assert.ok(!svg.includes('<script'), 'SVG must not contain scripts');
      assert.ok(!svg.includes('<!DOCTYPE'), 'SVG must not contain DTD');
      assert.ok(!svg.includes('NaN') && !svg.includes('undefined'), `NaN/undefined in ${act} SVG`);
      assert.ok(Buffer.byteLength(svg, 'utf8') <= 512 * 1024, 'SVG <= 512 KiB');
      assert.ok(svg.includes(expectedMarkers[act]), `Expected marker ${expectedMarkers[act]} in ${act}`);

      const rects = parseSvgRects(svg);
      assert.ok(rects.length > 50, `Expected full pixel grid for ${act}`);
      const maxBottom = Math.max(...rects.map(r => r.y + r.h));
      assert.ok(
        maxBottom >= 758 && maxBottom <= 764,
        `State "${act}" must stay grounded near y=760 (got ${maxBottom})`,
      );
      for (const r of rects) {
        assert.ok(r.x >= 0 && r.x + r.w <= 840, `Rect x out of viewBox in ${act}: ${r.x}`);
        assert.ok(r.y >= 0 && r.y + r.h <= 860, `Rect y out of viewBox in ${act}: ${r.y}`);
      }
    });
  }

  check('SVG perch="auto" never floats into mid-air during busy states', () => {
    const svg = renderMascotSvg({ act: 'coding', hat: 'none', perch: 'auto' });
    const rects = parseSvgRects(svg);
    const maxBottom = Math.max(...rects.map(r => r.y + r.h));
    assert.ok(maxBottom >= 758 && maxBottom <= 764, `auto perch must stay grounded (got ${maxBottom})`);
  });

  check('SVG explicit perch modes (above-queue & top-right) move to expected heights', () => {
    const highRects = parseSvgRects(renderMascotSvg({ act: 'idle', perch: 'above-queue' }));
    const highBottom = Math.max(...highRects.map(r => r.y + r.h));
    assert.ok(highBottom >= 658 && highBottom <= 664, `above-queue expected ~660, got ${highBottom}`);

    const topRects = parseSvgRects(renderMascotSvg({ act: 'idle', perch: 'top-right' }));
    const topBottom = Math.max(...topRects.map(r => r.y + r.h));
    assert.ok(topBottom >= 94 && topBottom <= 100, `top-right expected ~96, got ${topBottom}`);
  });

  check('All hats and glintEyes combinations render cleanly', () => {
    for (const hat of VALID_HATS) {
      for (const glintEyes of [false, true]) {
        const svg = renderMascotSvg({ act: 'idle', hat, glintEyes, perch: 'box' });
        assert.ok(!svg.includes('NaN') && !svg.includes('undefined'), `Invalid SVG for hat=${hat}`);
      }
    }
  });

  console.log(`✓ SVG geometry, grounding & wardrobe tests passed (${VALID_ACTS.size + 3}/${VALID_ACTS.size + 3})`);
}

// ---------------------------------------------------------------------------
// 3. Hook Lifecycle, Hold-Window & Resilience Tests
// ---------------------------------------------------------------------------
function testHooksAndHoldWindow() {
  check('SessionStart -> idle, PreInvocation -> thinking', () => {
    let st = runHook('SessionStart', {});
    assert.equal(st.act, 'idle');
    st = runHook('PreInvocation', {});
    assert.equal(st.act, 'thinking');
  });

  check('PreToolUse maps all Antigravity toolCall.name categories', () => {
    const cases = [
      ['edit_file', {}, 'coding'],
      ['apply_edits', {}, 'coding'],
      ['write_file', {}, 'writing'],
      ['read_file', {}, 'reading'],
      ['quick_outline', {}, 'reading'],
      ['batch_search', {}, 'searching'],
      ['search_web', {}, 'browsing'],
      ['run_command', { CommandLine: 'npm run build' }, 'running'],
      ['run_command', { CommandLine: 'npm test' }, 'testing'],
      ['run_command', { CommandLine: 'git status' }, 'git'],
      ['run_command', { CommandLine: 'git push origin main' }, 'deploying'],
      ['run_command', { CommandLine: 'npm install' }, 'installing'],
      ['run_command', { CommandLine: 'npx eslint .' }, 'debugging'],
      ['run_checks', {}, 'running'],
      ['invoke_subagent', {}, 'swarm'],
    ];
    for (const [tool, args, expectedAct] of cases) {
      const st = runHook('PreToolUse', { toolCall: { id: `id_${tool}`, name: tool, args } });
      assert.equal(st.act, expectedAct, `${tool} should map to ${expectedAct}`);
    }
  });

  check('Hold-window prevents PreInvocation from immediately clobbering tool animations', () => {
    runHook('PreToolUse', { toolCall: { id: 't_read', name: 'read_file', args: {} } });
    // Immediate PreInvocation (< 3s) must keep 'reading'
    let st = runHook('PreInvocation', {});
    assert.equal(st.act, 'reading', 'PreInvocation must not clobber recent tool animation');

    // Backdate updatedAt by 4s -> now PreInvocation should transition to 'thinking'
    st.updatedAt = Date.now() - 4000;
    fs.writeFileSync(STATE_FILE, JSON.stringify(st, null, 2), 'utf8');
    st = runHook('PreInvocation', {});
    assert.equal(st.act, 'thinking', 'Expired tool animation should return to thinking');
  });

  check('Subagent count increments, clamps at 5, and decrements on PostToolUse', () => {
    runHook('SessionStart', {});
    let st;
    for (let i = 0; i < 8; i++) {
      st = runHook('PreToolUse', { toolCall: { id: `sub_${i}`, name: 'invoke_subagent', args: {} } });
    }
    assert.equal(st.subagentCount, 5, 'subagentCount must clamp at 5');
    st = runHook('PostToolUse', { toolCall: { id: 'sub_0', name: 'invoke_subagent' } });
    assert.equal(st.subagentCount, 4);
  });

  check('Stop with fullyIdle=false switches to waiting (background task running)', () => {
    const st = runHook('Stop', { fullyIdle: false });
    assert.equal(st.act, 'waiting');
    const svg = fs.readFileSync(path.join(TMP_DIR, 'assets', 'chat-mascot.svg'), 'utf8');
    assert.ok(svg.includes('wait-bar'));
  });

  check('Stop with fullyIdle=true resets subagents, triggers done, and writes grounded SVG', () => {
    const st = runHook('Stop', { fullyIdle: true });
    assert.equal(st.act, 'done');
    assert.equal(st.subagentCount, 0);
    const svg = fs.readFileSync(path.join(TMP_DIR, 'assets', 'chat-mascot.svg'), 'utf8');
    assert.ok(svg.includes('mascot-done'));
  });

  check('PostToolUse error and Stop(ERROR) switch to error animation', () => {
    let st = runHook('PostToolUse', { toolCall: { id: 'e1', name: 'run_command' }, error: 'exit 1' });
    assert.equal(st.act, 'error');
    st = runHook('Stop', { terminationReason: 'ERROR', error: 'boom' });
    assert.equal(st.act, 'error');
  });

  check('Separate state per chat isolates conv-A and conv-B independently', () => {
    runHook('PreToolUse', { conversationId: 'conv-A', toolCall: { id: 'a1', name: 'edit_file', args: {} } });
    runHook('PreToolUse', { conversationId: 'conv-B', toolCall: { id: 'b1', name: 'read_file', args: {} } });
    runHook('Stop', { conversationId: 'conv-B', fullyIdle: true });

    const store = JSON.parse(fs.readFileSync(STATE_FILE, 'utf8'));
    assert.equal(store.chats['conv-A'].act, 'coding', 'conv-A must remain coding when conv-B stops');
    assert.equal(store.chats['conv-B'].act, 'done', 'conv-B must be done');
  });

  check('Malformed or empty stdin fails open gracefully (exit 0)', () => {
    runHook('PreToolUse', {}, '{not valid json');
    runHook('SessionStart', {}, '');
  });

  console.log('✓ Hook lifecycle, hold-window & resilience tests passed (6/6)');
}

// ---------------------------------------------------------------------------
// 4. MCP Server Protocol & Error-Handling Tests
// ---------------------------------------------------------------------------
async function testMcpServer() {
  const child = spawn(
    process.execPath,
    [path.join(ROOT_DIR, 'server', 'mcp-server.mjs'), `--data-dir=${TMP_DIR}`],
    {
      env: { ...process.env, BUSY_AGY_STATE: STATE_FILE, BUSY_AGY_SVG_ROOT: TMP_DIR },
      stdio: ['pipe', 'pipe', 'pipe'],
    },
  );

  const responses = new Map();
  let buf = '';
  child.stdout.setEncoding('utf8');
  child.stdout.on('data', chunk => {
    buf += chunk;
    const lines = buf.split('\n');
    buf = lines.pop() || '';
    for (const line of lines) {
      if (!line.trim()) continue;
      const msg = JSON.parse(line);
      if (msg.id !== undefined && responses.has(msg.id)) {
        responses.get(msg.id)(msg);
        responses.delete(msg.id);
      }
    }
  });

  function rpc(id, method, params) {
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error(`Timeout on ${method}`)), 3000);
      responses.set(id, msg => {
        clearTimeout(timer);
        resolve(msg);
      });
      child.stdin.write(`${JSON.stringify({ jsonrpc: '2.0', id, method, params })}\n`);
    });
  }

  try {
    await checkAsync('initialize & ping', async () => {
      const init = await rpc(1, 'initialize', { protocolVersion: '2025-03-26' });
      assert.equal(init.result.serverInfo.name, 'busy-agy-stage');
      const pong = await rpc(2, 'ping', {});
      assert.deepEqual(pong.result, {});
    });

    await checkAsync('tools/list & resources/list/read', async () => {
      const tools = await rpc(3, 'tools/list', {});
      assert.equal(tools.result.tools.length, 5);
      const resList = await rpc(4, 'resources/list', {});
      assert.equal(resList.result.resources[0].uri, 'ui://busy-agy/stage.html');
      const resRead = await rpc(5, 'resources/read', { uri: 'ui://busy-agy/stage.html' });
      assert.equal(resRead.result.contents[0].mimeType, 'text/html;profile=mcp-app');
    });

    await checkAsync('set_costume, trigger_action, perch_in_chat, open_stage, get_state', async () => {
      const costume = await rpc(6, 'tools/call', {
        name: 'set_costume',
        arguments: { hat: 'wizard', glintEyes: true, perch: 'box' },
      });
      assert.equal(costume.result.structuredContent.hat, 'wizard');
      assert.equal(costume.result.structuredContent.glintEyes, true);
      assert.equal(costume.result.structuredContent.perch, 'box');

      const actRes = await rpc(7, 'tools/call', {
        name: 'trigger_action',
        arguments: { act: 'swarm', subagentCount: 4 },
      });
      assert.equal(actRes.result.structuredContent.act, 'swarm');
      assert.equal(actRes.result.structuredContent.subagentCount, 4);

      const perch = await rpc(8, 'tools/call', { name: 'perch_in_chat', arguments: { act: 'coding' } });
      assert.equal(perch.result.structuredContent.compact, true);

      const stage = await rpc(9, 'tools/call', { name: 'open_stage', arguments: {} });
      assert.equal(stage.result.structuredContent.compact, false);

      const stateRes = await rpc(10, 'tools/call', { name: 'get_state', arguments: {} });
      assert.equal(stateRes.result.structuredContent.hat, 'wizard');
    });

    await checkAsync('unknown tool & method return proper JSON-RPC errors', async () => {
      const badTool = await rpc(11, 'tools/call', { name: 'does_not_exist', arguments: {} });
      assert.equal(badTool.error.code, -32602);
      const badMethod = await rpc(12, 'nonexistent/method', {});
      assert.equal(badMethod.error.code, -32601);
    });

    console.log('✓ MCP server protocol & error tests passed (4/4)');
  } finally {
    child.kill();
  }
}

try {
  testManifestsAndThemes();
  testSvgGeometryAndAnimations();
  testHooksAndHoldWindow();
  await testMcpServer();
  console.log(`\nALL ${passed} CHECKS PASSED!`);
} finally {
  fs.rmSync(TMP_DIR, { recursive: true, force: true });
}
