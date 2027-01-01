#!/usr/bin/env node
import { TOOL_HOLD_MS } from '../lib/live-wallpaper.mjs';
import { mapToolToAction, readState, writeState } from '../lib/state.mjs';

const cliEvent = process.argv[2] || '';

async function readStdin(timeoutMs = 250) {
  if (process.stdin.isTTY) return '';
  return new Promise(resolve => {
    let data = '';
    const timer = setTimeout(() => {
      cleanup();
      resolve(data);
    }, timeoutMs);

    const onData = chunk => { data += chunk; };
    const onEnd = () => {
      cleanup();
      resolve(data);
    };
    const cleanup = () => {
      clearTimeout(timer);
      process.stdin.off('data', onData);
      process.stdin.off('end', onEnd);
      process.stdin.pause();
    };

    process.stdin.setEncoding('utf8');
    process.stdin.on('data', onData);
    process.stdin.on('end', onEnd);
  });
}

function extractToolName(payload) {
  if (!payload || typeof payload !== 'object') return '';
  return (
    payload.toolCall?.name ||
    payload.tool_name ||
    payload.toolName ||
    payload.tool?.name ||
    payload.step?.toolName ||
    ''
  );
}

async function main() {
  const raw = await readStdin();
  let payload = {};
  if (raw.trim()) {
    try {
      payload = JSON.parse(raw);
    } catch {
      payload = {};
    }
  }

  const eventName = payload.hookEventName || cliEvent || 'SessionStart';
  const toolName = extractToolName(payload);
  const conversationId = String(payload.conversationId || '');

  if (eventName === 'SessionStart') {
    writeState(
      {
        act: 'idle',
        detail: 'ready on the message box',
        toolName: '',
        subagentCount: 0,
      },
      undefined,
      conversationId,
    );
  } else if (eventName === 'PreInvocation') {
    const prev = readState(undefined, conversationId);
    const ageMs = Date.now() - (prev.updatedAt || 0);
    // Keep recent tool animations visible long enough for the wallpaper watcher
    // to pick them up instead of immediately clobbering them with 'thinking'.
    const keepTool =
      prev.act &&
      prev.act !== 'idle' &&
      prev.act !== 'done' &&
      prev.act !== 'waiting' &&
      prev.act !== 'thinking' &&
      ageMs < 3000;
    if (keepTool) {
      writeState({ thinkAfter: Date.now() + TOOL_HOLD_MS }, undefined, conversationId);
    } else {
      writeState(
        {
          act: 'thinking',
          detail: 'thinking in zero-G...',
          toolName: '',
        },
        undefined,
        conversationId,
      );
    }
  } else if (eventName === 'PreToolUse') {
    const mapped = mapToolToAction(toolName, payload.toolCall?.args || {});
    const prev = readState(undefined, conversationId);
    const nextSub = mapped.bumpSubagent
      ? Math.min(5, Math.max(2, (prev.subagentCount || 0) + 1))
      : prev.subagentCount;
    writeState(
      {
        act: mapped.act,
        detail: mapped.detail,
        toolName,
        subagentCount: nextSub,
      },
      undefined,
      conversationId,
    );
  } else if (eventName === 'PostToolUse') {
    const prev = readState(undefined, conversationId);
    const isSubagent = /(subagent|swarm)/i.test(toolName);
    const hasError = Boolean(payload.error);
    writeState(
      {
        ...(hasError ? { act: 'error' } : {}),
        detail: hasError
          ? `error in ${toolName || 'tool'}`
          : (toolName ? `finished ${toolName}` : prev.detail),
        subagentCount: isSubagent ? Math.max(0, (prev.subagentCount || 1) - 1) : prev.subagentCount,
      },
      undefined,
      conversationId,
    );
  } else if (eventName === 'Stop') {
    if (payload.terminationReason === 'ERROR' || payload.error) {
      writeState(
        {
          act: 'error',
          detail: 'stopped on error',
          toolName: '',
          subagentCount: 0,
        },
        undefined,
        conversationId,
      );
    } else if (payload.fullyIdle === false) {
      writeState(
        {
          act: 'waiting',
          detail: 'background task running...',
          toolName: '',
        },
        undefined,
        conversationId,
      );
    } else {
      writeState(
        {
          act: 'done',
          detail: 'task complete!',
          toolName: '',
          subagentCount: 0,
        },
        undefined,
        conversationId,
      );
    }
  }

  // Always exit 0 with empty JSON so hooks fail open and never block Antigravity.
  process.stdout.write('{}\n');
}

main().catch(() => {
  process.stdout.write('{}\n');
  process.exit(0);
});
