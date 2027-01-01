import fs from 'node:fs';
import path from 'node:path';

const LOGO = [
  '.......####.......',
  '......######......',
  '.....########.....',
  '.....########.....',
  '....##########....',
  '....##########....',
  '...############...',
  '...############...',
  '...############...',
  '..##############..',
  '..#####....#####..',
  '..####......####..',
  '.#####......#####.',
  '.####........####.',
  '.###..........###.',
  '####..........####',
  '###............###',
  '##..............##',
];

const MINI_LOGO = [
  '...####...',
  '..######..',
  '.########.',
  '.########.',
  '##########',
  '###....###',
  '##......##',
  '#........#',
];

function sampleLogoColor(nx, ny) {
  const anchors = [
    { x: 0.42, y: 0.08, r: 248, g: 196, b: 36, w: 2.2 },
    { x: 0.60, y: 0.14, r: 245, g: 94, b: 72, w: 2.4 },
    { x: 0.28, y: 0.40, r: 78, g: 204, b: 122, w: 1.9 },
    { x: 0.72, y: 0.42, r: 175, g: 132, b: 235, w: 1.3 },
    { x: 0.50, y: 0.52, r: 66, g: 140, b: 248, w: 2.3 },
    { x: 0.14, y: 0.88, r: 84, g: 172, b: 252, w: 2.2 },
    { x: 0.86, y: 0.88, r: 70, g: 138, b: 250, w: 2.2 },
  ];
  let sr = 0;
  let sg = 0;
  let sb = 0;
  let sw = 0;
  for (const a of anchors) {
    const dx = nx - a.x;
    const dy = ny - a.y;
    const d2 = dx * dx + dy * dy + 0.032;
    const k = a.w / (d2 * d2);
    sr += a.r * k;
    sg += a.g * k;
    sb += a.b * k;
    sw += k;
  }
  const toHex = v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0');
  return `#${toHex(sr / sw)}${toHex(sg / sw)}${toHex(sb / sw)}`;
}

function rect(x, y, w, h, fill, extra = '') {
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}"${extra ? ' ' + extra : ''}/>`;
}

function smilWrap(inner, animXml, cls = '') {
  return `<g${cls ? ` class="${cls}"` : ''}>${animXml}${inner}</g>`;
}

function smilRise(inner, dy = -16, dur = '2.2s', begin = '0s', cls = 'rise1') {
  return smilWrap(
    inner,
    `<animateTransform attributeName="transform" type="translate" values="0 2; 0 ${dy}" dur="${dur}" begin="${begin}" repeatCount="indefinite"/><animate attributeName="opacity" values="0.95; 0.95; 0.2" dur="${dur}" begin="${begin}" repeatCount="indefinite"/>`,
    cls,
  );
}

function smilTwinkle(inner, dur = '2.6s', begin = '0s', cls = 'tw1') {
  return smilWrap(
    inner,
    `<animate attributeName="opacity" values="0.45; 1; 0.45" dur="${dur}" begin="${begin}" repeatCount="indefinite"/>`,
    cls,
  );
}

function smilSlide(inner, dx = 0, dy = 0, dur = '2.2s', begin = '0s', cls = '') {
  return smilWrap(
    inner,
    `<animateTransform attributeName="transform" type="translate" values="0 0; ${dx} ${dy}; 0 0" dur="${dur}" begin="${begin}" repeatCount="indefinite"/>`,
    cls,
  );
}

function buildLogoRects(mask, ox, oy, s) {
  const H = mask.length;
  const W = mask[0].length;
  const out = [];
  for (let r = 0; r < H; r++) {
    for (let c = 0; c < W; c++) {
      if (mask[r][c] !== '#') continue;
      const col = sampleLogoColor(c / (W - 1), r / (H - 1));
      out.push(rect(ox + c * s, oy + r * s, s, s, col));
    }
  }
  return out.join('');
}

function buildHatRects(ox, oy, s, hat) {
  if (hat === 'wizard') {
    return [
      rect(ox + 4 * s, oy - 1 * s, 10 * s, s, '#4F46E5'),
      rect(ox + 6 * s, oy - 3 * s, 6 * s, 2 * s, '#6366F1'),
      rect(ox + 7 * s, oy - 5 * s, 4 * s, 2 * s, '#4F46E5'),
      rect(ox + 9 * s, oy - 6 * s, 2 * s, s, '#818CF8'),
      rect(ox + 6 * s, oy - 2 * s, 6 * s, s, '#FACC15'),
    ].join('');
  }
  if (hat === 'pirate') {
    return [
      rect(ox + 3 * s, oy - 1 * s, 12 * s, s, '#1E293B'),
      rect(ox + 4 * s, oy - 3 * s, 10 * s, 2 * s, '#0F172A'),
      rect(ox + 6 * s, oy - 4 * s, 6 * s, s, '#1E293B'),
      rect(ox + 8 * s, oy - 3 * s, 2 * s, s, '#F8FAFC'),
      rect(ox + 7 * s, oy - 2 * s, 4 * s, s, '#EF4444'),
    ].join('');
  }
  if (hat === 'crown') {
    return [
      rect(ox + 5 * s, oy - 2 * s, 8 * s, 2 * s, '#FACC15'),
      rect(ox + 5 * s, oy - 4 * s, 2 * s, 2 * s, '#FDE047'),
      rect(ox + 8 * s, oy - 4 * s, 2 * s, 2 * s, '#FDE047'),
      rect(ox + 11 * s, oy - 4 * s, 2 * s, 2 * s, '#FDE047'),
      rect(ox + 8 * s, oy - 2 * s, 2 * s, s, '#EF4444'),
    ].join('');
  }
  if (hat === 'headphones') {
    return [
      rect(ox + 5 * s, oy - 1 * s, 8 * s, s, '#334155'),
      rect(ox + 4 * s, oy, s, 5 * s, '#475569'),
      rect(ox + 13 * s, oy, s, 5 * s, '#475569'),
      rect(ox + 2 * s, oy + 4 * s, 2 * s, 4 * s, '#38BDF8'),
      rect(ox + 14 * s, oy + 4 * s, 2 * s, 4 * s, '#38BDF8'),
    ].join('');
  }
  if (hat === 'halo') {
    return [
      rect(ox + 5 * s, oy - 3 * s, 8 * s, s, '#DBEAFE'),
      rect(ox + 4 * s, oy - 2 * s, 2 * s, s, '#93C5FD'),
      rect(ox + 12 * s, oy - 2 * s, 2 * s, s, '#93C5FD'),
      rect(ox + 6 * s, oy - 2 * s, 6 * s, s, '#FFFFFF'),
    ].join('');
  }
  return '';
}

function buildOrbitFront(ox, oy, s) {
  return [
    rect(ox - 2 * s, oy + 12 * s, 3 * s, s, '#93C5FD'),
    rect(ox + 0 * s, oy + 12 * s, 4 * s, s, '#DBEAFE'),
    rect(ox + 3 * s, oy + 11 * s, 4 * s, s, '#FFFFFF'),
    rect(ox + 6 * s, oy + 11 * s, 4 * s, s, '#FFFFFF'),
    rect(ox + 9 * s, oy + 10 * s, 4 * s, s, '#FFFFFF'),
    rect(ox + 12 * s, oy + 10 * s, 4 * s, s, '#DBEAFE'),
    rect(ox + 15 * s, oy + 9 * s, 4 * s, s, '#93C5FD'),
  ].join('');
}

function buildOrbitBack(ox, oy, s) {
  return [
    rect(ox - 2 * s, oy + 10 * s, s, s, '#60A5FA'),
    rect(ox - 3 * s, oy + 11 * s, s, 2 * s, '#60A5FA'),
    rect(ox - 2 * s, oy + 12 * s, s, s, '#60A5FA'),
    rect(ox + 18 * s, oy + 6 * s, 2 * s, s, '#93C5FD'),
    rect(ox + 20 * s, oy + 7 * s, s, 2 * s, '#93C5FD'),
    rect(ox + 19 * s, oy + 9 * s, s, s, '#93C5FD'),
  ].join('');
}

function buildEyes(ox, oy, s, act, glintEyes) {
  const eyeCol = '#0E1220';
  if (act === 'done' || act === 'coffee' || act === 'juggling' || act === 'music' || act === 'party') {
    return [
      rect(ox + 6 * s, oy + 6 * s, s, s, eyeCol),
      rect(ox + 7 * s, oy + 5 * s, s, s, eyeCol),
      rect(ox + 8 * s, oy + 6 * s, s, s, eyeCol),
      rect(ox + 10 * s, oy + 6 * s, s, s, eyeCol),
      rect(ox + 11 * s, oy + 5 * s, s, s, eyeCol),
      rect(ox + 12 * s, oy + 6 * s, s, s, eyeCol),
    ].join('');
  }
  if (act === 'sleeping') {
    return [
      rect(ox + 6 * s, oy + 6 * s, 2 * s, s, eyeCol),
      rect(ox + 10 * s, oy + 6 * s, 2 * s, s, eyeCol),
    ].join('');
  }
  if (act === 'error') {
    return [
      rect(ox + 6 * s, oy + 5 * s, s, s, eyeCol),
      rect(ox + 8 * s, oy + 5 * s, s, s, eyeCol),
      rect(ox + 7 * s, oy + 6 * s, s, s, eyeCol),
      rect(ox + 6 * s, oy + 7 * s, s, s, eyeCol),
      rect(ox + 8 * s, oy + 7 * s, s, s, eyeCol),
      rect(ox + 10 * s, oy + 5 * s, s, s, eyeCol),
      rect(ox + 12 * s, oy + 5 * s, s, s, eyeCol),
      rect(ox + 11 * s, oy + 6 * s, s, s, eyeCol),
      rect(ox + 10 * s, oy + 7 * s, s, s, eyeCol),
      rect(ox + 12 * s, oy + 7 * s, s, s, eyeCol),
    ].join('');
  }
  const dx = act === 'coding' || act === 'running' ? 2 : 0;
  if (glintEyes) {
    return `<g class="eyes-blink">
      ${rect(ox + 6 * s + dx, oy + 5 * s, 2 * s, 3 * s, eyeCol)}
      ${rect(ox + 6 * s + dx, oy + 5 * s, s, s, '#FFFFFF')}
      ${rect(ox + 10 * s + dx, oy + 5 * s, 2 * s, 3 * s, eyeCol)}
      ${rect(ox + 10 * s + dx, oy + 5 * s, s, s, '#FFFFFF')}
    </g>`;
  }
  return `<g class="eyes-blink">
    ${rect(ox + 6 * s + dx, oy + 5 * s, Math.round(s * 1.45), Math.round(s * 2.8), eyeCol)}
    ${rect(ox + Math.round(10.6 * s) + dx, oy + 5 * s, Math.round(s * 1.45), Math.round(s * 2.8), eyeCol)}
  </g>`;
}

function buildStateProps(ox, oy, groundY, s, act, subagentCount) {
  if (act === 'thinking') {
    // Thought bubble up and to the left, with three dots lighting up in turn.
    const bx = ox - 15 * s;
    const by = oy - 7 * s;
    const dot = (i, color) => `<g><animateTransform attributeName="transform" type="translate" values="0 0; 0 ${-1.2 * s}; 0 0; 0 0" keyTimes="0; 0.15; 0.3; 1" dur="1.5s" begin="${i * 0.25}s" repeatCount="indefinite"/>${rect(bx + (3 + i * 3) * s, by + 3 * s, 2 * s, 2 * s, color)}</g>`;
    const bubble = smilSlide(`
      ${rect(bx + 2 * s, by, 9 * s, 8 * s, '#D3DEF0')}
      ${rect(bx + s, by + s, 11 * s, 6 * s, '#D3DEF0')}
      ${rect(bx, by + 2 * s, 13 * s, 4 * s, '#D3DEF0')}
      ${dot(0, '#4A90FA')}${dot(1, '#F95D4B')}${dot(2, '#F59E0B')}`, 0, -3, '3s', '0s', 'thought-bubble');
    return `<g class="orbit-dots">
      ${bubble}
      ${smilTwinkle(rect(ox - 3 * s, oy + 2 * s, 2 * s, 2 * s, '#D3DEF0'), '1.5s', '0s', 'tw1')}
      ${smilTwinkle(rect(ox, oy + 5 * s, s, s, '#F8FAFC'), '1.5s', '0.3s', 'tw1')}
      ${smilTwinkle(rect(ox - 5 * s, oy + 6 * s, s, s, '#FACC15'), '2.2s', '0s', 'tw1')}
      ${smilTwinkle(rect(ox + 20 * s, oy + 5 * s, s, s, '#F95D4B'), '2.2s', '0.55s', 'tw2')}
      ${smilTwinkle(rect(ox - 3 * s, oy + 12 * s, s, s, '#4ADE80'), '2.2s', '1.1s', 'tw2')}
      ${smilTwinkle(rect(ox + 19 * s, oy + 11 * s, s, s, '#60A5FA'), '2.2s', '1.65s', 'tw1')}
    </g>`;
  }
  if (act === 'coding') {
    const lx = ox - 11 * s;
    const ly = groundY - 6 * s;
    return `<g>
      ${rect(lx, ly + 4 * s, 8 * s, 2 * s, '#94A3B8')}
      ${rect(lx + 1 * s, ly, 5 * s, 5 * s, '#CBD5E1')}
      ${rect(lx + 2 * s, ly + 1 * s, 3 * s, 3 * s, '#0F172A')}
      ${smilTwinkle(rect(lx + 2 * s, ly + 1 * s, 2 * s, s, '#34D399'), '1.4s', '0s', 'tw1')}
      ${rect(lx + 2 * s, ly + 3 * s, 3 * s, s, '#38BDF8')}
      ${smilRise(rect(lx + 2 * s, ly - 3 * s, 2 * s, s, '#F87171'), -14, '2.0s', '0s', 'rise1')}
      ${smilRise(rect(lx + 4 * s, ly - 5 * s, 2 * s, s, '#4ADE80'), -16, '2.0s', '1.0s', 'rise2')}
    </g>`;
  }
  if (act === 'reading') {
    const dx = ox - 9 * s;
    const dy = oy + 5 * s;
    return smilSlide(`
      ${rect(dx, dy, 6 * s, 8 * s, '#E2E8F0')}
      ${rect(dx + s, dy + s, 4 * s, s, '#64748B')}
      ${rect(dx + s, dy + 3 * s, 3 * s, s, '#64748B')}
      ${rect(dx + s, dy + 5 * s, 4 * s, s, '#64748B')}
      ${smilSlide(rect(dx + s, dy + 2 * s, 4 * s, s, '#4A90FA'), 0, 10, '2.2s', '0s', 'scan')}
    `, 0, -3, '3.6s', '0s', 'bob-slow');
  }
  if (act === 'searching') {
    const mx = ox - 9 * s;
    const my = oy + 5 * s;
    return smilSlide(`
      ${rect(mx + s, my, 3 * s, s, '#93C5FD')}
      ${rect(mx + s, my + 4 * s, 3 * s, s, '#93C5FD')}
      ${rect(mx, my + s, s, 3 * s, '#93C5FD')}
      ${rect(mx + 4 * s, my + s, s, 3 * s, '#93C5FD')}
      ${rect(mx + s, my + s, 3 * s, 3 * s, '#60A5FA', 'opacity="0.35"')}
      ${rect(mx + 4 * s, my + 4 * s, s, s, '#CBD5E1')}
      ${rect(mx + 5 * s, my + 5 * s, s, s, '#CBD5E1')}
    `, -8, -4, '2.5s', '0s', 'search-sweep');
  }
  if (act === 'running') {
    const tx = ox - 12 * s;
    const ty = groundY - 8 * s;
    return `<g>
      ${rect(tx, ty, 10 * s, 8 * s, '#0F172A')}
      ${rect(tx, ty, 10 * s, s, '#334155')}
      ${rect(tx + s, ty + 2 * s, s, s, '#4ADE80')}
      ${rect(tx + 2 * s, ty + 3 * s, s, s, '#4ADE80')}
      ${rect(tx + s, ty + 4 * s, s, s, '#4ADE80')}
      ${smilTwinkle(rect(tx + 4 * s, ty + 4 * s, 2 * s, s, '#4ADE80'), '1.1s', '0s', 'tw1')}
      ${rect(tx + s, ty + 6 * s, 6 * s, s, '#38BDF8')}
    </g>`;
  }
  if (act === 'deepthink') {
    const bx = ox + 7 * s;
    const by = oy - 9 * s;
    return `<g class="bulb-glow">
      ${smilTwinkle(rect(bx + s, by, 2 * s, s, '#FEF08A'), '1.6s', '0s', 'tw1')}
      ${smilTwinkle(rect(bx, by + s, 4 * s, 3 * s, '#FACC15'), '1.6s', '0s', 'tw1')}
      ${rect(bx + s, by + 4 * s, 2 * s, 2 * s, '#94A3B8')}
      ${smilTwinkle(rect(bx - 2 * s, by + 2 * s, s, s, '#FACC15'), '1.6s', '0.8s', 'tw2')}
      ${smilTwinkle(rect(bx + 5 * s, by + 2 * s, s, s, '#FACC15'), '1.6s', '0.8s', 'tw2')}
    </g>`;
  }
  if (act === 'git') {
    const gx = ox - 10 * s;
    const gy = oy + 3 * s;
    return `<g class="git-tree">
      ${rect(gx + 2 * s, gy + s, s, 8 * s, '#60A5FA')}
      ${smilTwinkle(rect(gx + s, gy, 3 * s, 2 * s, '#4ADE80'), '1.8s', '0s', 'tw1')}
      ${rect(gx + 3 * s, gy + 3 * s, 3 * s, s, '#C084FC')}
      ${smilTwinkle(rect(gx + 5 * s, gy + 2 * s, 2 * s, 2 * s, '#F95D4B'), '1.8s', '0.9s', 'tw2')}
      ${rect(gx + s, gy + 7 * s, 3 * s, 2 * s, '#FACC15')}
    </g>`;
  }
  if (act === 'installing') {
    const ix = ox - 10 * s;
    const iy = groundY - 7 * s;
    return `<g class="pkg-box">
      ${rect(ix, iy + 2 * s, 6 * s, 5 * s, '#D97706')}
      ${rect(ix, iy + 2 * s, 6 * s, s, '#F59E0B')}
      ${rect(ix + 2 * s, iy + 2 * s, 2 * s, 5 * s, '#FEF08A')}
      ${smilSlide(rect(ix + 2 * s, iy - 3 * s, 2 * s, 2 * s, '#38BDF8'), 0, 8, '1.6s', '0s', 'scan')}
    </g>`;
  }
  if (act === 'deploying') {
    const rx = ox - 10 * s;
    const ry = oy + 2 * s;
    return smilSlide(`
      ${rect(rx + 2 * s, ry, 2 * s, 2 * s, '#F95D4B')}
      ${rect(rx + s, ry + 2 * s, 4 * s, 5 * s, '#F8FAFC')}
      ${rect(rx + 2 * s, ry + 3 * s, 2 * s, 2 * s, '#38BDF8')}
      ${rect(rx, ry + 5 * s, s, 2 * s, '#F95D4B')}
      ${rect(rx + 5 * s, ry + 5 * s, s, 2 * s, '#F95D4B')}
      ${smilTwinkle(rect(rx + 2 * s, ry + 7 * s, 2 * s, 2 * s, '#FACC15'), '0.6s', '0s', 'tw1')}
      ${smilTwinkle(rect(rx + 2 * s, ry + 9 * s, 2 * s, 2 * s, '#F95D4B'), '0.6s', '0.3s', 'tw2')}
    `, 0, -14, '1.8s', '0s', 'rocket-launch');
  }
  if (act === 'debugging') {
    const dx = ox - 10 * s;
    const dy = groundY - 5 * s;
    return smilSlide(`
      ${rect(dx + s, dy + s, 4 * s, 3 * s, '#EF4444')}
      ${rect(dx, dy + 2 * s, s, s, '#991B1B')}
      ${rect(dx + 5 * s, dy + 2 * s, s, s, '#991B1B')}
      ${rect(dx + 2 * s, dy, 2 * s, s, '#F87171')}
      ${smilTwinkle(rect(dx + 2 * s, dy - 4 * s, 2 * s, 4 * s, '#38BDF8', 'opacity="0.7"'), '0.9s', '0s', 'tw1')}
    `, 4, 0, '1.4s', '0s', 'bug-zap');
  }
  if (act === 'music') {
    return `<g class="music-notes">
      ${smilRise(`${rect(ox - 5 * s, oy + 2 * s, s, 5 * s, '#C084FC')}${rect(ox - 7 * s, oy + 6 * s, 3 * s, 2 * s, '#C084FC')}${rect(ox - 4 * s, oy + 2 * s, 2 * s, s, '#C084FC')}`, -16, '2.2s', '0s', 'rise1')}
      ${smilRise(`${rect(ox + 19 * s, oy, s, 5 * s, '#38BDF8')}${rect(ox + 17 * s, oy + 4 * s, 3 * s, 2 * s, '#38BDF8')}${rect(ox + 20 * s, oy, 2 * s, s, '#38BDF8')}`, -16, '2.2s', '1.1s', 'rise2')}
    </g>`;
  }
  if (act === 'gaming') {
    const px = ox - 11 * s;
    const py = groundY - 5 * s;
    return `<g class="gamepad">
      ${rect(px, py + s, 8 * s, 4 * s, '#334155')}
      ${rect(px + s, py + 2 * s, 2 * s, s, '#94A3B8')}
      ${rect(px + 2 * s, py + s, s, 3 * s, '#94A3B8')}
      ${smilTwinkle(rect(px + 5 * s, py + 2 * s, s, s, '#4ADE80'), '0.8s', '0s', 'tw1')}
      ${smilTwinkle(rect(px + 6 * s, py + 3 * s, s, s, '#F95D4B'), '0.8s', '0.4s', 'tw2')}
    </g>`;
  }
  if (act === 'party') {
    return `<g class="party-fireworks">
      ${smilRise(rect(ox - 4 * s, oy - 3 * s, 2 * s, 2 * s, '#FACC15'), -16, '1.8s', '0s', 'rise1')}
      ${smilRise(rect(ox + 19 * s, oy - 4 * s, 2 * s, 2 * s, '#F95D4B'), -16, '1.8s', '0.45s', 'rise2')}
      ${smilRise(rect(ox + 3 * s, oy - 6 * s, 2 * s, 2 * s, '#4ADE80'), -18, '1.8s', '0.9s', 'rise2')}
      ${smilRise(rect(ox + 14 * s, oy - 6 * s, 2 * s, 2 * s, '#60A5FA'), -18, '1.8s', '1.35s', 'rise1')}
      ${smilTwinkle(rect(ox + 8 * s, oy - 8 * s, 2 * s, 2 * s, '#C084FC'), '1.1s', '0s', 'tw1')}
    </g>`;
  }
  if (act === 'writing') {
    const wx = ox - 10 * s;
    const wy = oy + 4 * s;
    return smilSlide(`
      ${rect(wx, wy, 7 * s, 9 * s, '#F8FAFC')}
      ${rect(wx + s, wy + s, 5 * s, s, '#38BDF8')}
      ${rect(wx + s, wy + 3 * s, 4 * s, s, '#94A3B8')}
      ${rect(wx + s, wy + 5 * s, 5 * s, s, '#94A3B8')}
      ${smilSlide(`${rect(wx + 5 * s, wy + 6 * s, 3 * s, s, '#FACC15')}${rect(wx + 6 * s, wy + 5 * s, 2 * s, s, '#F95D4B')}`, -6, -2, '1.4s', '0s', 'search-sweep')}
    `, 0, -3, '3.6s', '0s', 'bob-slow');
  }
  if (act === 'browsing') {
    const gx = ox - 11 * s;
    const gy = oy + 4 * s;
    return smilSlide(`
      ${rect(gx + 2 * s, gy, 4 * s, s, '#38BDF8')}
      ${rect(gx + s, gy + s, 6 * s, 6 * s, '#2563EB')}
      ${rect(gx + 2 * s, gy + 7 * s, 4 * s, s, '#38BDF8')}
      ${smilSlide(rect(gx + 2 * s, gy + 2 * s, 2 * s, 2 * s, '#4ADE80'), 4, 0, '1.8s', '0s', 'wait-bar')}
      ${smilTwinkle(rect(gx + 4 * s, gy + 4 * s, 2 * s, 2 * s, '#4ADE80'), '1.8s', '0s', 'tw1')}
      ${rect(gx + s, gy + 3 * s, 6 * s, s, '#93C5FD', 'opacity="0.5"')}
    `, 0, -3, '3.6s', '0s', 'bob-slow');
  }
  if (act === 'testing') {
    const tx = ox - 11 * s;
    const ty = groundY - 8 * s;
    return `<g>
      ${rect(tx, ty, 9 * s, 8 * s, '#0F172A')}
      ${rect(tx, ty, 9 * s, s, '#334155')}
      ${smilTwinkle(rect(tx + s, ty + 2 * s, s, s, '#4ADE80'), '1.4s', '0s', 'tw1')}
      ${rect(tx + 3 * s, ty + 2 * s, 5 * s, s, '#94A3B8')}
      ${smilTwinkle(rect(tx + s, ty + 4 * s, s, s, '#4ADE80'), '1.4s', '0.45s', 'tw2')}
      ${rect(tx + 3 * s, ty + 4 * s, 4 * s, s, '#94A3B8')}
      ${smilTwinkle(rect(tx + s, ty + 6 * s, s, s, '#4ADE80'), '1.4s', '0.9s', 'tw1')}
      ${rect(tx + 3 * s, ty + 6 * s, 5 * s, s, '#4ADE80')}
    </g>`;
  }
  if (act === 'compacting') {
    const kx = ox - 10 * s;
    const ky = oy + 6 * s;
    return `<g>
      ${smilSlide(rect(kx, ky, 3 * s, 3 * s, '#60A5FA'), 5, 0, '1.6s', '0s', 'wait-bar')}
      ${smilSlide(rect(kx + 5 * s, ky, 3 * s, 3 * s, '#C084FC'), -5, 0, '1.6s', '0s', 'search-sweep')}
      ${smilTwinkle(rect(kx + 3 * s, ky + 4 * s, 2 * s, 2 * s, '#38BDF8'), '1.6s', '0s', 'tw1')}
      ${smilTwinkle(rect(kx + 2 * s, ky + 5 * s, 4 * s, s, '#E0F2FE'), '1.6s', '0.8s', 'tw2')}
    </g>`;
  }
  if (act === 'sleeping') {
    return `<g class="sleep-z">
      ${smilRise(`${rect(ox + 15 * s, oy - 2 * s, 3 * s, s, '#93C5FD')}${rect(ox + 16 * s, oy - 1 * s, s, s, '#93C5FD')}${rect(ox + 15 * s, oy, 3 * s, s, '#93C5FD')}`, -14, '2.6s', '0s', 'rise1')}
      ${smilRise(`${rect(ox + 19 * s, oy - 5 * s, 2 * s, s, '#CBD5E1')}${rect(ox + 19 * s, oy - 3 * s, 2 * s, s, '#CBD5E1')}`, -14, '2.6s', '1.3s', 'rise2')}
    </g>`;
  }
  if (act === 'coffee') {
    const cx = ox - 9 * s;
    const cy = groundY - 6 * s;
    return `<g class="coffee-mug">
      ${rect(cx, cy + s, 5 * s, 5 * s, '#F8FAFC')}
      ${rect(cx + 5 * s, cy + 2 * s, 2 * s, 3 * s, '#CBD5E1')}
      ${rect(cx + 5 * s, cy + 3 * s, s, s, '#0F172A')}
      ${rect(cx + s, cy + 2 * s, 3 * s, s, '#92400E')}
      ${smilRise(rect(cx + s, cy - 2 * s, s, 2 * s, '#E2E8F0'), -12, '2.2s', '0s', 'rise1')}
      ${smilRise(rect(cx + 3 * s, cy - 3 * s, s, 2 * s, '#E2E8F0'), -12, '2.2s', '1.1s', 'rise2')}
    </g>`;
  }
  if (act === 'juggling') {
    return `<g class="juggle-orbs">
      ${smilSlide(rect(ox + 2 * s, oy - 4 * s, 2 * s, 2 * s, '#FACC15'), 0, -10, '1.2s', '0s', 'rise1')}
      ${smilSlide(rect(ox + 8 * s, oy - 7 * s, 2 * s, 2 * s, '#F95D4B'), 0, -10, '1.2s', '0.3s', 'rise2')}
      ${smilSlide(rect(ox + 14 * s, oy - 4 * s, 2 * s, 2 * s, '#4ADE80'), 0, -10, '1.2s', '0.6s', 'rise1')}
      ${smilSlide(rect(ox + 11 * s, oy - 2 * s, 2 * s, 2 * s, '#60A5FA'), 0, -10, '1.2s', '0.9s', 'rise2')}
    </g>`;
  }
  if (act === 'error') {
    const ex = ox - 9 * s;
    const ey = oy + 3 * s;
    return smilSlide(`
      ${rect(ex + 2 * s, ey, 2 * s, s, '#EF4444')}
      ${rect(ex + s, ey + s, 4 * s, 2 * s, '#EF4444')}
      ${rect(ex, ey + 3 * s, 6 * s, 3 * s, '#EF4444')}
      ${rect(ex + 2 * s, ey + s, 2 * s, 2 * s, '#FFFFFF')}
      ${rect(ex + 2 * s, ey + 4 * s, 2 * s, s, '#FFFFFF')}
    `, 3, 0, '0.45s', '0s', 'error-shake');
  }
  if (act === 'waiting') {
    const wx = ox - 12 * s;
    const wy = groundY - 7 * s;
    return smilSlide(`
      ${rect(wx, wy, 10 * s, 6 * s, '#0F172A')}
      ${rect(wx, wy, 10 * s, s, '#334155')}
      ${rect(wx + s, wy + 2 * s, 8 * s, s, '#1E293B')}
      ${smilSlide(rect(wx + s, wy + 2 * s, 3 * s, s, '#FACC15'), 11, 0, '1.8s', '0s', 'wait-bar')}
      ${smilTwinkle(rect(wx + s, wy + 4 * s, 2 * s, s, '#38BDF8'), '1.6s', '0s', 'tw1')}
      ${smilTwinkle(rect(wx + 4 * s, wy + 4 * s, 2 * s, s, '#4ADE80'), '1.6s', '0.5s', 'tw2')}
      ${smilTwinkle(rect(wx + 7 * s, wy + 4 * s, 2 * s, s, '#F95D4B'), '1.6s', '1.0s', 'tw1')}
    `, 0, -2, '3.6s', '0s', 'bob-slow');
  }
  if (act === 'swarm') {
    const ms = 1.7;
    const count = Math.max(2, Math.min(4, subagentCount || 2));
    const caps = ['#4ADE80', '#FACC15', '#F95D4B', '#C084FC'];
    const minis = [];
    for (let i = 0; i < count; i++) {
      const mx = ox - (i + 1) * 32;
      const my = groundY - 8 * ms;
      minis.push(smilSlide(`
        ${buildLogoRects(MINI_LOGO, mx, my, ms)}
        ${rect(mx + 3 * ms, my - ms, 4 * ms, ms, caps[i % caps.length])}
        ${rect(mx + 2 * ms, my, 6 * ms, ms, caps[i % caps.length])}
        ${rect(mx + 3 * ms, my + 2 * ms, ms, 2 * ms, '#0E1220')}
        ${rect(mx + 6 * ms, my + 2 * ms, ms, 2 * ms, '#0E1220')}
      `, 0, -3, '0.7s', `${(i * 0.18).toFixed(2)}s`, i % 2 === 0 ? 'mini-bob1' : 'mini-bob2'));
    }
    const px = ox - count * 30;
    const py = groundY - 26;
    minis.push(smilWrap(`
      ${rect(px, py + 2, 8, 2, '#F8FAFC')}
      ${rect(px + 2, py, 4, 2, '#E2E8F0')}
      ${rect(px + 2, py + 4, 2, 2, '#94A3B8')}
    `, `<animateTransform attributeName="transform" type="translate" values="0 0; 42 -10; 84 0" dur="3.4s" repeatCount="indefinite"/>`, 'plane-glide'));
    return minis.join('');
  }
  if (act === 'done') {
    return `<g>
      ${smilRise(rect(ox - 2 * s, oy - 2 * s, s, s, '#FACC15'), -16, '1.9s', '0s', 'rise1')}
      ${smilRise(rect(ox + 18 * s, oy - 1 * s, s, s, '#F95D4B'), -16, '1.9s', '0.45s', 'rise2')}
      ${smilRise(rect(ox + 2 * s, oy - 4 * s, s, s, '#4ADE80'), -18, '1.9s', '0.9s', 'rise2')}
      ${smilRise(rect(ox + 15 * s, oy - 4 * s, s, s, '#60A5FA'), -18, '1.9s', '1.35s', 'rise1')}
    </g>`;
  }
  return '';
}

export function renderMascotSvg(state) {
  const act = state.act || 'idle';
  const hat = state.hat || 'none';
  const perch = state.perch || 'auto';
  const glintEyes = Boolean(state.glintEyes);

  // ViewBox sized to match Antigravity's chatColumn (~840px wide x 860px tall).
  // In 'auto' mode, Busy Agy lifts ~54px higher while actively working so it
  // stays visible above any Queued Messages bar or photo attachment, then lands
  // right back on the top border of the message box when idle or done!
  const s = 2.2;
  let groundY = 760;
  let ox = 696;
  if (perch === 'top-right') {
    groundY = 96;
    ox = 716;
  } else if (perch === 'above-queue') {
    groundY = 660;
  }
  const oy = Math.round(groundY - 18 * s);

  const bodyAnimClass =
    act === 'done'
      ? 'mascot-done'
      : act === 'thinking'
        ? 'mascot-think'
        : act === 'coding' || act === 'running'
          ? 'mascot-type'
          : 'mascot-idle';

  // Native SVG SMIL animation (works reliably inside <img src="data:image/svg+xml,...">
  // even when CSS transform-box or reduced-motion quirks occur) at a cozy 65% speed.
  const cx = Math.round(ox + 9 * s);
  const cy = Math.round(oy + 9 * s);
  let smilAnim = '';
  if (act === 'idle') {
    smilAnim = `
      <animateTransform attributeName="transform" type="translate"
        values="0 0; -14 -4; -28 0; -28 -10; -28 0; -14 -14; 0 0; 10 -4; 10 0; 4 -8; 0 0"
        keyTimes="0; 0.10; 0.20; 0.28; 0.36; 0.48; 0.60; 0.72; 0.80; 0.90; 1"
        dur="13s" repeatCount="indefinite" />
      <animateTransform attributeName="transform" type="rotate" additive="sum"
        values="0 ${cx} ${cy}; 0 ${cx} ${cy}; -360 ${cx} ${cy}; -360 ${cx} ${cy}"
        keyTimes="0; 0.38; 0.56; 1"
        dur="13s" repeatCount="indefinite" />`;
  } else if (act === 'thinking') {
    smilAnim = `<animateTransform attributeName="transform" type="translate" values="0 -6; 0 -13; 0 -6" dur="2.6s" repeatCount="indefinite" />`;
  } else if (act === 'coding' || act === 'running' || act === 'writing' || act === 'testing' || act === 'debugging' || act === 'gaming') {
    smilAnim = `<animateTransform attributeName="transform" type="translate" values="0 0; 0 -3; 0 0" dur="0.48s" repeatCount="indefinite" />`;
  } else if (act === 'deploying') {
    smilAnim = `<animateTransform attributeName="transform" type="translate" values="0 -2; 0 -9; 0 -2" dur="1.3s" repeatCount="indefinite" />`;
  } else if (act === 'music') {
    smilAnim = `<animateTransform attributeName="transform" type="translate" values="-3 0; 0 -5; 3 0; 0 -5; -3 0" dur="1.5s" repeatCount="indefinite" />`;
  } else if (act === 'party') {
    smilAnim = `<animateTransform attributeName="transform" type="translate" values="0 0; -4 -12; 0 0; 4 -12; 0 0" dur="1.3s" repeatCount="indefinite" />`;
  } else if (act === 'deepthink') {
    smilAnim = `<animateTransform attributeName="transform" type="translate" values="0 -5; 0 -11; 0 -5" dur="2.2s" repeatCount="indefinite" />`;
  } else if (act === 'sleeping') {
    smilAnim = `<animateTransform attributeName="transform" type="translate" values="0 1; 0 3; 0 1" dur="3.4s" repeatCount="indefinite" />`;
  } else if (act === 'error') {
    smilAnim = `<animateTransform attributeName="transform" type="translate" values="-3 0; 3 0; -2 0; 2 0; 0 0" dur="0.65s" repeatCount="indefinite" />`;
  } else if (act === 'juggling') {
    smilAnim = `<animateTransform attributeName="transform" type="translate" values="0 0; 0 -5; 0 0" dur="1.1s" repeatCount="indefinite" />`;
  } else if (act === 'waiting') {
    smilAnim = `<animateTransform attributeName="transform" type="translate" values="0 -2; 0 -6; 0 -2" dur="2.2s" repeatCount="indefinite" />`;
  } else if (act === 'done') {
    smilAnim = `<animateTransform attributeName="transform" type="translate" values="0 0; 0 -12; 0 0; 0 -6; 0 0" dur="1.4s" repeatCount="indefinite" />`;
  } else {
    smilAnim = `<animateTransform attributeName="transform" type="translate" values="0 0; 0 -4; 0 0" dur="2.8s" repeatCount="indefinite" />`;
  }

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" shape-rendering="crispEdges">
  <style>
    @keyframes idleFloat {
      0%, 100% { transform: translateY(0px); }
      50% { transform: translateY(-2px); }
    }
    @keyframes planeGlide {
      0% { transform: translate(0px, 0px); opacity: 0; }
      15% { opacity: 1; }
      50% { transform: translate(42px, -10px); opacity: 1; }
      85% { opacity: 1; }
      100% { transform: translate(84px, 0px); opacity: 0; }
    }
    @keyframes typeTap {
      0%, 100% { transform: translateY(0px); }
      50% { transform: translateY(-3px); }
    }
    @keyframes idleEyesLook {
      0%, 40%, 100% { transform: translateX(0px); opacity: 1; }
      45%, 52% { transform: translateX(-2px); opacity: 1; }
      58%, 65% { transform: translateX(2px); opacity: 1; }
      88%, 91% { transform: translateX(0px); opacity: 0.15; }
    }
    @keyframes twinkle {
      0%, 100% { opacity: 0.45; }
      50% { opacity: 1; }
    }
    @keyframes rise {
      0% { transform: translateY(2px); opacity: 0.95; }
      75% { opacity: 0.95; }
      100% { transform: translateY(-16px); opacity: 0.2; }
    }
    @keyframes scanMove {
      0%, 100% { transform: translateY(0px); }
      50% { transform: translateY(14px); }
    }
    @keyframes waitSlide {
      0%, 100% { transform: translateX(0px); }
      50% { transform: translateX(11px); }
    }
    @keyframes sweep {
      0%, 100% { transform: translate(0px, 0px); }
      50% { transform: translate(-8px, -4px); }
    }
    .mascot-idle { animation: idleFloat 3.6s ease-in-out infinite; }
    .plane-glide { animation: planeGlide 3.4s linear infinite; }
    .mascot-think { animation: idleFloat 2.6s ease-in-out infinite; }
    .mascot-type { animation: typeTap 0.48s steps(2, end) infinite; }
    .mascot-done { animation: idleFloat 1.4s ease-in-out infinite; }
    .mini-bob1 { animation: typeTap 0.56s steps(2, end) infinite; }
    .mini-bob2 { animation: typeTap 0.56s steps(2, end) 0.28s infinite; }
    .eyes-blink { animation: idleEyesLook 6.2s ease-in-out infinite; }
    .tw1 { animation: twinkle 2.8s ease-in-out infinite; }
    .tw2 { animation: twinkle 2.8s ease-in-out 1.4s infinite; }
    .rise1 { animation: rise 1.9s linear infinite; }
    .rise2 { animation: rise 1.9s linear 0.95s infinite; }
    .scan { animation: scanMove 2.2s ease-in-out infinite; }
    .search-sweep { animation: sweep 2.5s ease-in-out infinite; }
    .wait-bar { animation: waitSlide 1.8s ease-in-out infinite; }
    .bob-slow { animation: idleFloat 3.8s ease-in-out infinite; }
  </style>
  <!-- Real pixels from the corner, so he stays on the message box at any window size. -->
  <svg x="100%" y="${perch === 'top-right' ? '0' : '100%'}" overflow="visible">
  <g transform="translate(-840 ${perch === 'top-right' ? 0 : -860})">
    ${buildStateProps(ox, oy, groundY, s, act, state.subagentCount)}
    <g class="${bodyAnimClass}">${smilAnim}
      ${hat === 'orbit' ? buildOrbitBack(ox, oy, s) : ''}
      ${buildLogoRects(LOGO, ox, oy, s)}
      ${buildEyes(ox, oy, s, act, glintEyes)}
      ${hat === 'orbit' ? buildOrbitFront(ox, oy, s) : buildHatRects(ox, oy, s, hat)}
      <!-- Signature 1C Zero-G Pixel Stars & '+' sparkle -->
      ${smilTwinkle(rect(ox + 1 * s, oy + 2 * s, s, s, '#FACC15'), '2.8s', '0s', 'tw1')}
      ${smilTwinkle(rect(ox + 16 * s, oy + 1 * s, s, s, '#F95D4B'), '2.8s', '1.4s', 'tw2')}
      ${smilTwinkle(rect(ox - 2 * s, oy + 8 * s, s, s, '#4ADE80'), '2.8s', '1.4s', 'tw2')}
      ${smilTwinkle(`${rect(ox + 18 * s, oy + 10 * s, s, 3 * s, '#60A5FA')}${rect(ox + 17 * s, oy + 11 * s, 3 * s, s, '#60A5FA')}`, '2.8s', '0s', 'tw1')}
    </g>
  </g>
  </svg>
</svg>
`;
}

export function writeMascotSvg(state, pluginRootDir) {
  if (!pluginRootDir) return;
  const assetsDir = path.join(pluginRootDir, 'assets');
  const svgPath = path.join(assetsDir, 'chat-mascot.svg');
  try {
    fs.mkdirSync(assetsDir, { recursive: true });
    const svg = renderMascotSvg(state);
    const tmpPath = `${svgPath}.${process.pid}.tmp`;
    fs.writeFileSync(tmpPath, svg, 'utf8');
    fs.renameSync(tmpPath, svgPath);
  } catch {
    // Never fail hook execution if plugin directory is read-only.
  }
}
