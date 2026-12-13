// The lagoon chart: a top-down sailing map, a completely different viewpoint
// from the fishing scene. Nodes, routes, currents and local weather decide
// where the glass boat fishes next, and fuel limits the day's route.

import { W, H, roundRect, pill, text, wrapText, mulberry32 } from './canvas-helpers.js';
import { NODES, nodeById, sailCost, SPECIES, speciesById } from './reef-data.js';
import { paintReefFish } from './fish-painting.js';

const ROUTE_LINES = [
  ['bay', 'grass'], ['bay', 'mangrove'], ['bay', 'hole'], ['grass', 'crown'],
  ['grass', 'mangrove'], ['grass', 'hole'], ['crown', 'mangrove'], ['crown', 'hole'],
  ['crown', 'wall'], ['hole', 'wall'], ['mangrove', 'wall'], ['grass', 'wall'],
];

function lagoonShape(ctx) {
  // One big turquoise lagoon blob ringed by sand, drawn top-down.
  ctx.save();
  ctx.fillStyle = '#f6dfae';
  ctx.beginPath();
  ctx.ellipse(545, 402, 505, 288, -0.06, 0, Math.PI * 2);
  ctx.fill();
  const water = ctx.createRadialGradient(545, 380, 60, 545, 402, 520);
  water.addColorStop(0, '#5eead4');
  water.addColorStop(0.55, '#22c3d6');
  water.addColorStop(1, '#0e8fb5');
  ctx.fillStyle = water;
  ctx.beginPath();
  ctx.ellipse(545, 402, 468, 256, -0.06, 0, Math.PI * 2);
  ctx.fill();
  // Shallow sand patches inside the lagoon.
  ctx.fillStyle = 'rgba(246,223,174,0.75)';
  [[330, 300, 120, 44], [660, 520, 150, 50], [820, 330, 105, 40], [470, 170, 95, 34]].forEach(([x, y, rx, ry]) => {
    ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0.3, 0, Math.PI * 2); ctx.fill();
  });
  // Coral heads as coloured clusters.
  const rng = mulberry32(19);
  const colours = ['#ff7a59', '#ff5d8f', '#ffb703', '#c084fc'];
  for (let c = 0; c < 26; c++) {
    let cx = 150 + rng() * 800;
    let cy = 170 + rng() * 460;
    // Keep coral heads inside the lagoon water, off the chart paper.
    if (((cx - 545) / 440) ** 2 + ((cy - 402) / 232) ** 2 > 1) { cx = 545 + (cx - 545) * 0.55; cy = 402 + (cy - 402) * 0.55; }
    ctx.fillStyle = colours[c % colours.length];
    for (let i = 0; i < 6; i++) {
      ctx.beginPath();
      ctx.arc(cx + (rng() - 0.5) * 42, cy + (rng() - 0.5) * 26, 4 + rng() * 7, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // The blue hole, darker than everything around it.
  const hole = ctx.createRadialGradient(790, 430, 8, 790, 430, 92);
  hole.addColorStop(0, '#073b73');
  hole.addColorStop(0.7, '#0b5e9e');
  hole.addColorStop(1, 'rgba(11,94,158,0)');
  ctx.fillStyle = hole;
  ctx.beginPath(); ctx.ellipse(790, 430, 96, 74, 0, 0, Math.PI * 2); ctx.fill();
  // Depth contour rings.
  ctx.strokeStyle = 'rgba(255,255,255,0.4)';
  ctx.lineWidth = 2;
  [0.82, 0.62, 0.42].forEach((k) => {
    ctx.beginPath();
    ctx.ellipse(545, 402, 468 * k, 256 * k, -0.06, 0, Math.PI * 2);
    ctx.stroke();
  });
  ctx.restore();
}

function currentArrows(ctx, t) {
  ctx.save();
  ctx.strokeStyle = 'rgba(255,255,255,0.85)';
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.lineWidth = 3.4;
  ctx.lineCap = 'round';
  const flows = [
    [250, 430, 0.5], [520, 330, -0.4], [700, 260, 0.25], [640, 480, 0.9], [380, 250, -0.9],
  ];
  flows.forEach(([x, y, a], i) => {
    const drift = Math.sin(t * 1.6 + i * 2) * 5;
    const dx = Math.cos(a) * 44; const dy = Math.sin(a) * 44;
    ctx.beginPath();
    ctx.moveTo(x - dx / 2, y - dy / 2 + drift * 0.2);
    ctx.quadraticCurveTo(x, y - 9, x + dx / 2, y + dy / 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x + dx / 2 + Math.cos(a) * 13, y + dy / 2 + Math.sin(a) * 13);
    ctx.lineTo(x + dx / 2 - Math.cos(a - 0.55) * 13, y + dy / 2 - Math.sin(a - 0.55) * 13);
    ctx.lineTo(x + dx / 2 - Math.cos(a + 0.55) * 13, y + dy / 2 - Math.sin(a + 0.55) * 13);
    ctx.closePath();
    ctx.fill();
  });
  ctx.restore();
}

function nodeMarker(ctx, node, state, t) {
  const isHere = state.nodeId === node.id;
  const isSel = state.selectedNodeId === node.id;
  const cost = sailCost(state.nodeId, node.id);
  const reachable = cost <= state.fuel;
  ctx.save();
  if (isSel) {
    ctx.strokeStyle = '#e4572e';
    ctx.lineWidth = 5;
    ctx.setLineDash([10, 8]);
    ctx.lineDashOffset = -t * 26;
    ctx.beginPath(); ctx.arc(node.x, node.y, 47, 0, Math.PI * 2); ctx.stroke();
    ctx.setLineDash([]);
  }
  ctx.fillStyle = isHere ? '#e4572e' : reachable ? '#ffffff' : 'rgba(255,255,255,0.55)';
  ctx.strokeStyle = '#0b5e73';
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(node.x, node.y, 31, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  // A signature fish inside each node.
  const signature = SPECIES.find((s) => s.nodes[0] === node.id) || SPECIES[0];
  paintReefFish(ctx, signature, node.x, node.y + 1, 46, 1, t);
  // Name plate under the marker.
  ctx.font = '800 19px "Trebuchet MS", Verdana, sans-serif';
  const label = node.name;
  const w = ctx.measureText(label).width + 26;
  pill(ctx, node.x - w / 2, node.y + 38, w, 32, isSel ? '#083344' : 'rgba(255,255,255,0.94)', 'rgba(8,80,100,0.3)');
  text(ctx, label, node.x, node.y + 55, 19, isSel ? '#ffffff' : '#083344', 'center', 800);
  if (isHere) {
    pill(ctx, node.x - 52, node.y - 66, 104, 30, '#e4572e');
    text(ctx, 'YOU ARE HERE', node.x, node.y - 50, 14.5, '#ffffff', 'center', 800);
  } else {
    const costLabel = `${cost} fuel`;
    ctx.font = '800 16px "Trebuchet MS", Verdana, sans-serif';
    const cw = ctx.measureText(costLabel).width + 22;
    pill(ctx, node.x - cw / 2, node.y - 62, cw, 28, reachable ? '#0e7490' : '#94a3b8');
    text(ctx, costLabel, node.x, node.y - 47, 16, '#ffffff', 'center', 800);
  }
  ctx.restore();
}

function detailPanel(ctx, state, t, buttons) {
  const node = nodeById[state.selectedNodeId];
  const weather = state.weatherByNode[node.id];
  const cost = sailCost(state.nodeId, node.id);
  const x = 1006; const y = 108; const w = 248; const h = 512;
  ctx.save();
  roundRect(ctx, x, y, w, h, 20);
  ctx.fillStyle = 'rgba(255,252,240,0.97)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(146,104,40,0.5)';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  text(ctx, node.name, x + 20, y + 36, 25, '#083344', 'left', 800);
  text(ctx, node.depth, x + 20, y + 66, 18, '#0e7490', 'left', 700);
  wrapText(ctx, node.note, x + 20, y + 96, w - 40, 24, 17.5, '#33565f', 'left', 600);
  // Local weather.
  pill(ctx, x + 20, y + 168, w - 40, 40, '#e0f5fb', 'rgba(14,116,144,0.35)');
  text(ctx, `Weather: ${weather.name}`, x + w / 2, y + 189, 18.5, '#075e86', 'center', 800);
  text(ctx, 'Fish that live here', x + 20, y + 236, 18, '#5b7a86', 'left', 800);
  const locals = SPECIES.filter((s) => s.nodes.includes(node.id)).slice(0, 5);
  locals.forEach((sp, i) => {
    const ry = y + 264 + i * 37;
    paintReefFish(ctx, sp, x + 40, ry, 56, 1, t + i);
    text(ctx, sp.name, x + 80, ry, 17, '#083344', 'left', 700);
  });
  const canSail = cost > 0 && cost <= state.fuel;
  const btnY = y + h - 66;
  roundRect(ctx, x + 20, btnY, w - 40, 48, 14);
  ctx.fillStyle = cost === 0 ? '#94a3b8' : canSail ? '#e4572e' : '#cbd5e1';
  ctx.fill();
  text(ctx, cost === 0 ? 'Already here' : canSail ? `Sail here · ${cost} fuel` : 'Not enough fuel',
    x + w / 2, btnY + 25, 20, '#ffffff', 'center', 800);
  if (canSail) buttons.push({ x: x + 20, y: btnY, w: w - 40, h: 48, action: 'sail' });
  ctx.restore();
}

export function paintChart(ctx, state, t, buttons) {
  // Chart paper.
  ctx.fillStyle = '#fdf6dd';
  ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = 'rgba(190,160,90,0.35)';
  ctx.lineWidth = 1.4;
  for (let x = 0; x <= W; x += 64) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
  for (let y = 0; y <= H; y += 64) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }

  text(ctx, 'LAGOON CHART', 36, 48, 40, '#083344', 'left', 800);
  text(ctx, `Day ${state.day} · choose the next reef — fuel is the day's budget`, 38, 84, 20, '#5b7a86', 'left', 700);
  // Fuel pips.
  text(ctx, 'Fuel', 806, 48, 20, '#5b7a86', 'right', 800);
  for (let i = 0; i < state.fuelCap; i++) {
    roundRect(ctx, 820 + i * 30, 34, 22, 30, 6);
    ctx.fillStyle = i < state.fuel ? '#f59e0b' : '#e2e8f0';
    ctx.fill();
    ctx.strokeStyle = 'rgba(120,80,10,0.5)';
    ctx.lineWidth = 1.6;
    ctx.stroke();
  }

  lagoonShape(ctx);
  // Routes.
  ctx.save();
  ctx.strokeStyle = 'rgba(255,255,255,0.75)';
  ctx.lineWidth = 3;
  ctx.setLineDash([9, 9]);
  ROUTE_LINES.forEach(([a, b]) => {
    const na = nodeById[a]; const nb = nodeById[b];
    ctx.beginPath();
    ctx.moveTo(na.x, na.y);
    ctx.quadraticCurveTo((na.x + nb.x) / 2, (na.y + nb.y) / 2 - 26, nb.x, nb.y);
    ctx.stroke();
  });
  // Highlighted route to the selected node.
  if (state.selectedNodeId !== state.nodeId) {
    const a = nodeById[state.nodeId]; const b = nodeById[state.selectedNodeId];
    ctx.strokeStyle = '#e4572e';
    ctx.lineWidth = 5;
    ctx.setLineDash([14, 10]);
    ctx.lineDashOffset = -t * 40;
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.quadraticCurveTo((a.x + b.x) / 2, (a.y + b.y) / 2 - 40, b.x, b.y);
    ctx.stroke();
  }
  ctx.restore();
  currentArrows(ctx, t);
  // Compass rose.
  ctx.save();
  ctx.translate(112, 182);
  ctx.fillStyle = '#0e7490';
  for (let i = 0; i < 4; i++) {
    ctx.rotate(Math.PI / 2);
    ctx.beginPath();
    ctx.moveTo(0, -42); ctx.lineTo(9, 0); ctx.lineTo(-9, 0);
    ctx.closePath(); ctx.fill();
  }
  text(ctx, 'N', 0, -56, 22, '#083344', 'center', 800);
  ctx.restore();

  NODES.forEach((node) => {
    nodeMarker(ctx, node, state, t);
    buttons.push({ x: node.x - 52, y: node.y - 52, w: 104, h: 118, action: 'select-node', id: node.id });
  });
  detailPanel(ctx, state, t, buttons);
  pill(ctx, 300, 664, 620, 40, 'rgba(8,51,68,0.88)');
  text(ctx, 'Click a reef · Enter sails · C back to fishing · A aquarium · L ledger',
    610, 685, 18.5, '#ffffff', 'center', 700);
}

export { speciesById };
