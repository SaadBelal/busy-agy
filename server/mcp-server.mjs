#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import readline from 'node:readline';
import { fileURLToPath } from 'node:url';
import { startWallpaperClock } from '../lib/live-wallpaper.mjs';
import { readState, resolveStatePath, VALID_ACTS, VALID_HATS, VALID_PERCHES, writeState } from '../lib/state.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const STAGE_HTML_PATH = process.env.BUSY_AGY_HTML || path.join(ROOT_DIR, 'ui', 'stage.html');
const APP_URI = 'ui://busy-agy/stage.html';

// Parse optional --data-dir=...
const dataDirArg = process.argv.find(a => a.startsWith('--data-dir='));
const DATA_DIR = dataDirArg ? dataDirArg.slice('--data-dir='.length) : undefined;

const TOOLS = [
  {
    name: 'perch_in_chat',
    title: 'Perch Busy Agy in chat',
    description: 'Render the 1C pixel-art Antigravity mascot perched inline inside the chat stream.',
    inputSchema: {
      type: 'object',
      properties: {
        act: { type: 'string', enum: [...VALID_ACTS], description: 'Optional initial animation state.' },
        hat: { type: 'string', enum: [...VALID_HATS], description: 'Optional hat or accessory.' },
        conversationId: { type: 'string', description: 'Optional conversation ID to bind this perch to.' },
      },
    },
    _meta: {
      ui: { resourceUri: APP_URI },
    },
  },
  {
    name: 'open_stage',
    title: 'Busy Agy',
    description: 'Open the full Busy Agy side-panel stage with live hook animations and costume wardrobe.',
    inputSchema: {
      type: 'object',
      properties: {
        conversationId: { type: 'string', description: 'Optional conversation ID to track in this stage.' },
      },
    },
    _meta: {
      ui: { resourceUri: APP_URI },
      'com.google.antigravity/ui': {
        entrypoints: [
          { type: 'aux_pane', title: 'Busy Agy' },
        ],
      },
    },
  },
  {
    name: 'trigger_action',
    title: 'Trigger Busy Agy animation',
    description: 'Set Busy Agy animation state (idle, thinking, coding, reading, searching, running, swarm, done).',
    inputSchema: {
      type: 'object',
      properties: {
        act: { type: 'string', enum: [...VALID_ACTS] },
        detail: { type: 'string' },
        subagentCount: { type: 'integer', minimum: 0, maximum: 5 },
        conversationId: { type: 'string' },
      },
      required: ['act'],
    },
    _meta: {
      ui: { visibility: ['model', 'app'] },
    },
  },
  {
    name: 'set_costume',
    title: 'Dress up Busy Agy',
    description: 'Switch Busy Agy hat/accessory or toggle eye glints.',
    inputSchema: {
      type: 'object',
      properties: {
        hat: { type: 'string', enum: [...VALID_HATS] },
        glintEyes: { type: 'boolean' },
        perch: { type: 'string', enum: [...VALID_PERCHES], description: 'Where Busy Agy perches in the chat wallpaper (auto lifts above Queued Messages while working).' },
      },
    },
    _meta: {
      ui: { visibility: ['model', 'app'] },
    },
  },
  {
    name: 'get_state',
    title: 'Get Busy Agy state',
    description: 'Read current live Busy Agy animation and wardrobe state (optionally scoped to a conversationId).',
    inputSchema: {
      type: 'object',
      properties: {
        conversationId: { type: 'string' },
      },
    },
    _meta: {
      ui: { visibility: ['model', 'app'] },
    },
  },
];

function send(msg) {
  process.stdout.write(`${JSON.stringify(msg)}\n`);
}

function reply(id, result) {
  send({ jsonrpc: '2.0', id, result });
}

function replyError(id, code, message) {
  send({ jsonrpc: '2.0', id, error: { code, message } });
}

function handleToolCall(name, args = {}) {
  const convId = typeof args.conversationId === 'string' ? args.conversationId : '';

  if (name === 'perch_in_chat') {
    const patch = {};
    if (args.act && VALID_ACTS.has(args.act)) patch.act = args.act;
    if (args.hat && VALID_HATS.has(args.hat)) patch.hat = args.hat;
    const st = Object.keys(patch).length
      ? writeState(patch, DATA_DIR, convId)
      : readState(DATA_DIR, convId);
    return {
      content: [{ type: 'text', text: `Busy Agy perched inline (${st.act}, hat=${st.hat}).` }],
      structuredContent: { ...st, compact: true },
    };
  }

  if (name === 'open_stage') {
    const st = readState(DATA_DIR, convId);
    return {
      content: [{ type: 'text', text: `Busy Agy stage opened (${st.act}, hat=${st.hat}).` }],
      structuredContent: { ...st, compact: false },
    };
  }

  if (name === 'trigger_action') {
    const st = writeState(
      {
        act: args.act,
        ...(args.detail !== undefined ? { detail: String(args.detail) } : {}),
        ...(args.subagentCount !== undefined ? { subagentCount: args.subagentCount } : {}),
      },
      DATA_DIR,
      convId,
    );
    return {
      content: [{ type: 'text', text: `Busy Agy is now ${st.act} (${st.detail}).` }],
      structuredContent: st,
    };
  }

  if (name === 'set_costume') {
    const patch = {};
    if (args.hat !== undefined) patch.hat = args.hat;
    if (args.glintEyes !== undefined) patch.glintEyes = Boolean(args.glintEyes);
    if (args.perch !== undefined) patch.perch = args.perch;
    const st = writeState(patch, DATA_DIR, convId);
    return {
      content: [{ type: 'text', text: `Busy Agy updated (hat=${st.hat}, glintEyes=${st.glintEyes}, perch=${st.perch}).` }],
      structuredContent: st,
    };
  }

  if (name === 'get_state') {
    const st = readState(DATA_DIR, convId);
    return {
      content: [{ type: 'text', text: JSON.stringify(st) }],
      structuredContent: st,
    };
  }

  return null;
}

if (!process.env.BUSY_AGY_SKIP_SVG && !process.env.BUSY_AGY_SVG_ROOT) {
  startWallpaperClock(ROOT_DIR, resolveStatePath(DATA_DIR), () => readState(DATA_DIR));
}

const rl = readline.createInterface({ input: process.stdin, crlfDelay: Infinity });

rl.on('line', line => {
  const trimmed = line.trim();
  if (!trimmed) return;

  let req;
  try {
    req = JSON.parse(trimmed);
  } catch {
    return;
  }

  const { id, method, params } = req;

  // Notifications have no id
  if (id === undefined || id === null) {
    return;
  }

  if (method === 'initialize') {
    return reply(id, {
      protocolVersion: params?.protocolVersion || '2025-03-26',
      serverInfo: { name: 'busy-agy-stage', version: '0.1.0' },
      capabilities: {
        tools: {},
        resources: {},
      },
    });
  }

  if (method === 'ping') {
    return reply(id, {});
  }

  if (method === 'tools/list') {
    return reply(id, { tools: TOOLS });
  }

  if (method === 'tools/call') {
    const result = handleToolCall(params?.name, params?.arguments);
    if (!result) {
      return replyError(id, -32602, `Unknown tool: ${params?.name}`);
    }
    return reply(id, result);
  }

  if (method === 'resources/list') {
    return reply(id, {
      resources: [
        {
          uri: APP_URI,
          name: 'Busy Agy Stage',
          mimeType: 'text/html;profile=mcp-app',
          _meta: { ui: { prefersBorder: false } },
        },
      ],
    });
  }

  if (method === 'resources/read') {
    if (params?.uri !== APP_URI) {
      return replyError(id, -32602, `Unknown resource: ${params?.uri}`);
    }
    const html = fs.readFileSync(STAGE_HTML_PATH, 'utf8');
    return reply(id, {
      contents: [
        {
          uri: APP_URI,
          mimeType: 'text/html;profile=mcp-app',
          text: html,
          _meta: { ui: { prefersBorder: false } },
        },
      ],
    });
  }

  return replyError(id, -32601, `Method not found: ${method}`);
});
