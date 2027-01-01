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
  if (act === 'done') {
    return [
      rect(ox + 6 * s, oy + 6 * s, s, s, eyeCol),
      rect(ox + 7 * s, oy + 5 * s, s, s, eyeCol),
      rect(ox + 8 * s, oy + 6 * s, s, s, eyeCol),
      rect(ox + 10 * s, oy + 6 * s, s, s, eyeCol),
      rect(ox + 11 * s, oy + 5 * s, s, s, eyeCol),
      rect(ox + 12 * s, oy + 6 * s, s, s, eyeCol),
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
    return `<g class="orbit-dots">
      ${rect(ox - 5 * s, oy + 6 * s, s, s, '#FACC15', 'class="tw1"')}
      ${rect(ox + 21 * s, oy + 5 * s, s, s, '#F95D4B', 'class="tw2"')}
      ${rect(ox - 3 * s, oy + 12 * s, s, s, '#4ADE80', 'class="tw2"')}
      ${rect(ox + 20 * s, oy + 11 * s, s, s, '#60A5FA', 'class="tw1"')}
    </g>`;
  }
  if (act === 'coding') {
    const lx = ox - 11 * s;
    const ly = groundY - 6 * s;
    return `<g>
      ${rect(lx, ly + 4 * s, 8 * s, 2 * s, '#94A3B8')}
      ${rect(lx + 1 * s, ly, 5 * s, 5 * s, '#CBD5E1')}
      ${rect(lx + 2 * s, ly + 1 * s, 3 * s, 3 * s, '#0F172A')}
      ${rect(lx + 2 * s, ly + 1 * s, 2 * s, s, '#34D399', 'class="tw1"')}
      ${rect(lx + 2 * s, ly + 3 * s, 3 * s, s, '#38BDF8')}
      ${rect(lx + 2 * s, ly - 3 * s, 2 * s, s, '#F87171', 'class="rise1"')}
      ${rect(lx + 4 * s, ly - 5 * s, 2 * s, s, '#4ADE80', 'class="rise2"')}
    </g>`;
  }
  if (act === 'reading') {
    const dx = ox - 9 * s;
    const dy = oy + 5 * s;
    return `<g class="bob-slow">
      ${rect(dx, dy, 6 * s, 8 * s, '#E2E8F0')}
      ${rect(dx + s, dy + s, 4 * s, s, '#64748B')}
      ${rect(dx + s, dy + 3 * s, 3 * s, s, '#64748B')}
      ${rect(dx + s, dy + 5 * s, 4 * s, s, '#64748B')}
      ${rect(dx + s, dy + 2 * s, 4 * s, s, '#4A90FA', 'class="scan"')}
    </g>`;
  }
  if (act === 'searching') {
    const mx = ox - 9 * s;
    const my = oy + 5 * s;
    return `<g class="search-sweep">
      ${rect(mx + s, my, 3 * s, s, '#93C5FD')}
      ${rect(mx + s, my + 4 * s, 3 * s, s, '#93C5FD')}
      ${rect(mx, my + s, s, 3 * s, '#93C5FD')}
      ${rect(mx + 4 * s, my + s, s, 3 * s, '#93C5FD')}
      ${rect(mx + s, my + s, 3 * s, 3 * s, '#60A5FA', 'opacity="0.35"')}
      ${rect(mx + 4 * s, my + 4 * s, s, s, '#CBD5E1')}
      ${rect(mx + 5 * s, my + 5 * s, s, s, '#CBD5E1')}
    </g>`;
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
      ${rect(tx + 4 * s, ty + 4 * s, 2 * s, s, '#4ADE80', 'class="tw1"')}
      ${rect(tx + s, ty + 6 * s, 6 * s, s, '#38BDF8')}
    </g>`;
  }
  if (act === 'waiting') {
    const wx = ox - 12 * s;
    const wy = groundY - 7 * s;
    return `<g class="bob-slow">
      ${rect(wx, wy, 10 * s, 6 * s, '#0F172A')}
      ${rect(wx, wy, 10 * s, s, '#334155')}
      ${rect(wx + s, wy + 2 * s, 8 * s, s, '#1E293B')}
      ${rect(wx + s, wy + 2 * s, 3 * s, s, '#FACC15', 'class="wait-bar"')}
      ${rect(wx + s, wy + 4 * s, 2 * s, s, '#38BDF8', 'class="tw1"')}
      ${rect(wx + 4 * s, wy + 4 * s, 2 * s, s, '#4ADE80', 'class="tw2"')}
      ${rect(wx + 7 * s, wy + 4 * s, 2 * s, s, '#F95D4B', 'class="tw1"')}
    </g>`;
  }
  if (act === 'swarm') {
    const ms = 1.7;
    const count = Math.max(2, Math.min(4, subagentCount || 2));
    const caps = ['#4ADE80', '#FACC15', '#F95D4B', '#C084FC'];
    const minis = [];
    for (let i = 0; i < count; i++) {
      const mx = ox - (i + 1) * 32;
      const my = groundY - 8 * ms;
      minis.push(`<g class="${i % 2 === 0 ? 'mini-bob1' : 'mini-bob2'}">
        ${buildLogoRects(MINI_LOGO, mx, my, ms)}
        ${rect(mx + 3 * ms, my - ms, 4 * ms, ms, caps[i % caps.length])}
        ${rect(mx + 2 * ms, my, 6 * ms, ms, caps[i % caps.length])}
        ${rect(mx + 3 * ms, my + 2 * ms, ms, 2 * ms, '#0E1220')}
        ${rect(mx + 6 * ms, my + 2 * ms, ms, 2 * ms, '#0E1220')}
      </g>`);
    }
    const px = ox - count * 30;
    const py = groundY - 26;
    minis.push(`<g class="plane-glide">
      ${rect(px, py + 2, 8, 2, '#F8FAFC')}
      ${rect(px + 2, py, 4, 2, '#E2E8F0')}
      ${rect(px + 2, py + 4, 2, 2, '#94A3B8')}
    </g>`);
    return minis.join('');
  }
  if (act === 'done') {
    return `<g>
      ${rect(ox - 2 * s, oy - 2 * s, s, s, '#FACC15', 'class="rise1"')}
      ${rect(ox + 18 * s, oy - 1 * s, s, s, '#F95D4B', 'class="rise2"')}
      ${rect(ox + 2 * s, oy - 4 * s, s, s, '#4ADE80', 'class="rise2"')}
      ${rect(ox + 15 * s, oy - 4 * s, s, s, '#60A5FA', 'class="rise1"')}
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
  let ox = 736;
  if (perch === 'top-right') {
    groundY = 96;
    ox = 748;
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
  } else if (act === 'coding' || act === 'running') {
    smilAnim = `<animateTransform attributeName="transform" type="translate" values="0 0; 0 -3; 0 0" dur="0.48s" repeatCount="indefinite" />`;
  } else if (act === 'waiting') {
    smilAnim = `<animateTransform attributeName="transform" type="translate" values="0 -2; 0 -6; 0 -2" dur="2.2s" repeatCount="indefinite" />`;
  } else if (act === 'done') {
    smilAnim = `<animateTransform attributeName="transform" type="translate" values="0 0; 0 -12; 0 0; 0 -6; 0 0" dur="1.4s" repeatCount="indefinite" />`;
  } else {
    smilAnim = `<animateTransform attributeName="transform" type="translate" values="0 0; 0 -4; 0 0" dur="2.8s" repeatCount="indefinite" />`;
  }

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 840 860" preserveAspectRatio="xMaxYMax meet" shape-rendering="crispEdges">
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
      0% { transform: translateY(4px); opacity: 0; }
      30% { opacity: 1; }
      100% { transform: translateY(-18px); opacity: 0; }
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
  <g>
    ${buildStateProps(ox, oy, groundY, s, act, state.subagentCount)}
    <g class="${bodyAnimClass}">${smilAnim}
      ${hat === 'orbit' ? buildOrbitBack(ox, oy, s) : ''}
      ${buildLogoRects(LOGO, ox, oy, s)}
      ${buildEyes(ox, oy, s, act, glintEyes)}
      ${hat === 'orbit' ? buildOrbitFront(ox, oy, s) : buildHatRects(ox, oy, s, hat)}
      <!-- Signature 1C Zero-G Pixel Stars & '+' sparkle -->
      ${rect(ox + 1 * s, oy + 2 * s, s, s, '#FACC15', 'class="tw1"')}
      ${rect(ox + 16 * s, oy + 1 * s, s, s, '#F95D4B', 'class="tw2"')}
      ${rect(ox - 2 * s, oy + 8 * s, s, s, '#4ADE80', 'class="tw2"')}
      ${rect(ox + 18 * s, oy + 10 * s, s, 3 * s, '#60A5FA', 'class="tw1"')}
      ${rect(ox + 17 * s, oy + 11 * s, 3 * s, s, '#60A5FA', 'class="tw1"')}
    </g>
  </g>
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
