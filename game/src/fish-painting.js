// fish-painting.js — every fish is drawn from its species numbers: body plan
// (torpedo, deep, disc, slim, eel), tail, fins and pattern. The same painter
// serves the leaping catch, the underwater shadow, the almanac portrait and
// the silhouette of a species not yet caught.

// Draws a fish centred at (x, y), `length` px nose-to-tail, facing right
// unless flip. Options: silhouette (flat dark), shadow (translucent),
// wiggle (tail beat phase), mouthOpen, glow (night shine strength 0..1).
export function drawFish(ctx, species, x, y, length, angle, flip, opts = {}) {
  const L = length;
  // Slimmer than the raw depth number: a fish is a long body with a
  // narrow peduncle, not a tall oval. Disc fish keep most of their depth.
  const slim = species.body === 'disc' ? 0.72 : species.body === 'eel' ? 1 : species.body === 'deep' ? 0.66 : 0.7;
  const H = L * species.depth * slim;
  const wig = Math.sin(opts.wiggle ?? 0) * L * 0.05;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  if (flip) ctx.scale(-1, 1);
  if (opts.shadow) ctx.globalAlpha = opts.shadow;

  const bodyPath = () => {
    ctx.beginPath();
    if (species.body === 'eel') {
      ctx.moveTo(L * 0.5, 0);
      ctx.bezierCurveTo(L * 0.2, -H * 0.9, -L * 0.25, -H * 0.7 + wig, -L * 0.52, wig * 1.6);
      ctx.bezierCurveTo(-L * 0.25, H * 0.7 + wig, L * 0.2, H * 0.9, L * 0.5, 0);
    } else if (species.body === 'disc') {
      ctx.moveTo(L * 0.46, 0);
      ctx.bezierCurveTo(L * 0.34, -H * 0.5, -L * 0.14, -H * 0.6, -L * 0.34, -H * 0.12 + wig * 0.4);
      ctx.bezierCurveTo(-L * 0.38, H * 0.2, -L * 0.1, H * 0.58, L * 0.22, H * 0.5);
      ctx.bezierCurveTo(L * 0.42, H * 0.4, L * 0.5, H * 0.16, L * 0.46, 0);
    } else {
      // Anatomical profile: a wedge snout, the deepest point just behind
      // the gill, a long tapering flank and a narrow caudal peduncle.
      // Back and belly are deliberately asymmetric — not an oval.
      const nose = species.body === 'torpedo' ? L * 0.55 : L * 0.51;
      ctx.moveTo(nose, H * 0.02);
      ctx.bezierCurveTo(L * 0.46, -H * 0.2, L * 0.32, -H * 0.42, L * 0.12, -H * 0.52);
      ctx.bezierCurveTo(-L * 0.08, -H * 0.56, -L * 0.26, -H * 0.42, -L * 0.38, -H * 0.14 + wig * 0.5);
      ctx.lineTo(-L * 0.41, -H * 0.05 + wig * 0.55);
      ctx.lineTo(-L * 0.41, H * 0.1 + wig * 0.55);
      ctx.bezierCurveTo(-L * 0.3, H * 0.3, -L * 0.14, H * 0.46, L * 0.06, H * 0.54);
      ctx.bezierCurveTo(L * 0.26, H * 0.52, L * 0.42, H * 0.34, L * 0.49, H * 0.16);
      ctx.bezierCurveTo(L * 0.52, H * 0.09, nose, H * 0.06, nose, H * 0.02);
    }
    ctx.closePath();
  };

  const flat = opts.silhouette ? '#141c26' : (opts.shadow ? '#071826' : null);
  const finColour = flat ?? species.fin;

  // Tail first, so the body overlaps its root.
  ctx.fillStyle = finColour;
  ctx.beginPath();
  const tailX = species.body === 'disc' ? -L * 0.32 : -L * 0.4;
  const tailY = wig * 0.6;
  const tailH = Math.min(H * 0.58, L * 0.27);
  if (species.tail === 'veil') {
    ctx.moveTo(tailX, tailY);
    ctx.bezierCurveTo(-L * 0.58, -tailH * 1.15 + wig, -L * 0.64, H * 0.08 + wig * 1.4, -L * 0.56, tailH * 1.25 + wig);
    ctx.bezierCurveTo(-L * 0.48, H * 0.36, tailX - L * 0.04, H * 0.14, tailX, tailY);
  } else if (species.tail === 'fork') {
    ctx.moveTo(tailX, tailY - H * 0.04);
    ctx.quadraticCurveTo(-L * 0.54, -tailH * 0.6 + wig, -L * 0.65, -tailH * 1.22 + wig);
    ctx.quadraticCurveTo(-L * 0.55, -tailH * 0.28 + wig, -L * 0.52, tailY + H * 0.02);
    ctx.quadraticCurveTo(-L * 0.55, tailH * 0.3 + wig, -L * 0.65, tailH * 1.22 + wig);
    ctx.quadraticCurveTo(-L * 0.54, tailH * 0.62 + wig, tailX, tailY + H * 0.1);
    ctx.closePath();
  } else if (species.tail === 'fan') {
    ctx.moveTo(tailX, tailY);
    ctx.bezierCurveTo(-L * 0.52, -tailH * 0.7 + wig, -L * 0.6, -tailH * 0.35 + wig, -L * 0.6, tailY + wig * 0.4);
    ctx.bezierCurveTo(-L * 0.6, tailH * 0.4 + wig, -L * 0.52, tailH * 0.75 + wig, tailX, tailY + H * 0.08);
    ctx.closePath();
  } else {
    ctx.moveTo(tailX, tailY);
    ctx.bezierCurveTo(-L * 0.58, -tailH * 0.9 + wig, -L * 0.6, tailH * 0.9 + wig, tailX, tailY + H * 0.08);
  }
  ctx.fill();

  // Dorsal fin.
  ctx.beginPath();
  if (species.body === 'eel') {
    ctx.moveTo(L * 0.25, -H * 0.55);
    ctx.bezierCurveTo(-L * 0.05, -H * 1.05, -L * 0.35, -H * 0.75 + wig, -L * 0.5, wig * 1.5);
    ctx.bezierCurveTo(-L * 0.2, -H * 0.4 + wig * 0.6, L * 0.05, -H * 0.5, L * 0.25, -H * 0.55);
  } else {
    const spike = species.id === 'ember-perch' || species.id === 'kingfisher-bass';
    ctx.moveTo(L * 0.18, -H * 0.42);
    if (spike) {
      for (let i = 0; i < 5; i++) {
        const px = L * (0.18 - i * 0.09);
        ctx.lineTo(px - L * 0.045, -H * (0.42 + 0.34 * Math.sin((i / 5) * Math.PI)));
        ctx.lineTo(px - L * 0.09, -H * 0.46);
      }
    } else {
      ctx.bezierCurveTo(L * 0.04, -Math.min(H * 0.8, L * 0.24), -L * 0.16, -Math.min(H * 0.74, L * 0.22), -L * 0.32, -H * 0.26);
      ctx.bezierCurveTo(-L * 0.12, -H * 0.48, L * 0.05, -H * 0.46, L * 0.18, -H * 0.42);
    }
  }
  ctx.fill();

  // Anal fin under the rear belly and a small pelvic fin: the fins a
  // real fish steers with, mirrored against the dorsal.
  if (species.body !== 'eel' && species.body !== 'disc') {
    ctx.beginPath();
    ctx.moveTo(-L * 0.08, H * 0.42);
    ctx.bezierCurveTo(-L * 0.16, H * 0.68, -L * 0.28, H * 0.66, -L * 0.34, H * 0.34 + wig * 0.4);
    ctx.bezierCurveTo(-L * 0.24, H * 0.44, -L * 0.16, H * 0.44, -L * 0.08, H * 0.42);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(L * 0.14, H * 0.44);
    ctx.bezierCurveTo(L * 0.08, H * 0.66, L * 0.0, H * 0.68, -L * 0.04, H * 0.5);
    ctx.bezierCurveTo(L * 0.02, H * 0.44, L * 0.08, H * 0.42, L * 0.14, H * 0.44);
    ctx.fill();
  }

  // Body with a back-to-belly gradient.
  bodyPath();
  if (flat) {
    ctx.fillStyle = flat;
  } else {
    const grad = ctx.createLinearGradient(0, -H * 0.6, 0, H * 0.6);
    grad.addColorStop(0, species.back);
    grad.addColorStop(0.45, species.flank);
    grad.addColorStop(1, species.belly);
    ctx.fillStyle = grad;
  }
  ctx.fill();
  if (opts.shadow) {
    ctx.strokeStyle = 'rgba(190,225,240,0.55)';
    ctx.lineWidth = 2;
    bodyPath();
    ctx.stroke();
  }

  if (!flat) {
    ctx.save();
    bodyPath();
    ctx.clip();
    paintPattern(ctx, species, L, H, wig);
    // Scale lattice on every sizeable fish, lateral line, belly shade.
    if (L > 80 && species.body !== 'eel') {
      ctx.globalAlpha = species.legendary ? 0.22 : 0.17;
      ctx.strokeStyle = species.accent;
      ctx.lineWidth = Math.max(1, L * 0.006);
      for (let row = 0; row < 5; row++) {
        for (let col = 0; col < 13; col++) {
          const sx = L * (0.38 - col * 0.064) + (row % 2) * L * 0.032;
          const sy = H * (-0.42 + row * 0.21);
          ctx.beginPath();
          ctx.arc(sx, sy, L * 0.036, 0.15 * Math.PI, 0.85 * Math.PI);
          ctx.stroke();
        }
      }
      ctx.globalAlpha = 1;
    }
    ctx.strokeStyle = 'rgba(20,30,40,0.32)';
    ctx.lineWidth = Math.max(1.2, L * 0.008);
    ctx.setLineDash([L * 0.03, L * 0.022]);
    ctx.beginPath();
    ctx.moveTo(L * 0.42, H * 0.02);
    ctx.bezierCurveTo(L * 0.1, -H * 0.06, -L * 0.18, H * 0.02 + wig * 0.4, -L * 0.38, wig * 0.55);
    ctx.stroke();
    ctx.setLineDash([]);
    const shade = ctx.createLinearGradient(0, H * 0.1, 0, H * 0.62);
    shade.addColorStop(0, 'rgba(0,0,0,0)');
    shade.addColorStop(1, 'rgba(10,24,36,0.28)');
    ctx.fillStyle = shade;
    ctx.fillRect(-L * 0.55, 0, L * 1.1, H * 0.65);
    // Wet shine along the back.
    ctx.fillStyle = 'rgba(255,255,255,0.20)';
    ctx.beginPath();
    ctx.ellipse(L * 0.08, -H * 0.32, L * 0.26, H * 0.09, -0.08, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.30)';
    for (let i = 0; i < 7; i++) {
      ctx.beginPath();
      ctx.arc(L * (0.3 - i * 0.1), -H * (0.34 - (i % 3) * 0.07), Math.max(1.2, L * 0.008), 0, Math.PI * 2);
      ctx.fill();
    }
    if (species.legendary) {
      // Aurora ribbons along the flank: the legendary reads at thumbnail size.
      for (const [off, colour, alpha] of [[-0.2, '#7be8c8', 0.38], [-0.02, '#e87ab1', 0.3], [0.16, '#ffe98a', 0.3]]) {
        ctx.globalAlpha = alpha;
        ctx.strokeStyle = colour;
        ctx.lineWidth = Math.max(1.6, L * 0.013);
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(L * 0.4, H * off);
        ctx.bezierCurveTo(L * 0.12, H * (off - 0.14), -L * 0.14, H * (off + 0.12), -L * 0.38, H * off + wig * 0.5);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }
    ctx.restore();
    // Crisp body outline so the fish separates from sky and water.
    ctx.save();
    ctx.strokeStyle = 'rgba(14,26,38,0.45)';
    ctx.lineWidth = Math.max(1.4, L * 0.009);
    bodyPath();
    ctx.stroke();
    ctx.restore();
    // Tail and dorsal fin rays.
    if (L > 80) {
      ctx.save();
      ctx.strokeStyle = 'rgba(20,30,40,0.30)';
      ctx.lineWidth = Math.max(1, L * 0.006);
      for (let i = 0; i < 5; i++) {
        const ty = -tailH * 0.8 + (i / 4) * tailH * 1.6 + wig;
        ctx.beginPath();
        ctx.moveTo(tailX, tailY);
        ctx.lineTo(-L * 0.54, ty);
        ctx.stroke();
      }
      ctx.restore();
    }
    // Quality / legendary sparkle halo.
    if (opts.sparkle) {
      ctx.save();
      ctx.fillStyle = opts.sparkle;
      for (let i = 0; i < 6; i++) {
        const a = i * 2.4 + (opts.wiggle ?? 0) * 0.4;
        const sx = Math.cos(a) * L * 0.46;
        const sy = Math.sin(a) * H * 0.62;
        const r = L * 0.011 * (0.7 + 0.5 * Math.sin(a * 3));
        ctx.beginPath();
        ctx.moveTo(sx, sy - r * 2); ctx.lineTo(sx + r * 0.6, sy - r * 0.6);
        ctx.lineTo(sx + r * 2, sy); ctx.lineTo(sx + r * 0.6, sy + r * 0.6);
        ctx.lineTo(sx, sy + r * 2); ctx.lineTo(sx - r * 0.6, sy + r * 0.6);
        ctx.lineTo(sx - r * 2, sy); ctx.lineTo(sx - r * 0.6, sy - r * 0.6);
        ctx.closePath(); ctx.fill();
      }
      ctx.restore();
    }
  }

  // Pectoral fin (translucent, rayed), gill curve, eye, mouth.
  ctx.save();
  if (!flat) ctx.globalAlpha = 0.82;
  ctx.fillStyle = finColour;
  ctx.beginPath();
  ctx.moveTo(L * 0.2, H * 0.12);
  ctx.bezierCurveTo(L * 0.08, H * 0.42, -L * 0.02, H * 0.5, -L * 0.06, H * 0.44);
  ctx.bezierCurveTo(L * 0.02, H * 0.24, L * 0.1, H * 0.1, L * 0.2, H * 0.12);
  ctx.fill();
  if (!flat && L > 90) {
    ctx.strokeStyle = 'rgba(20,30,40,0.3)';
    ctx.lineWidth = Math.max(1, L * 0.006);
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo(L * 0.17, H * 0.15);
      ctx.lineTo(L * (0.06 - i * 0.035), H * (0.3 + i * 0.055));
      ctx.stroke();
    }
  }
  ctx.restore();

  if (!flat) {
    ctx.save();
    bodyPath();
    ctx.clip();
    ctx.strokeStyle = 'rgba(20,30,40,0.42)';
    ctx.lineWidth = Math.max(1.2, L * 0.013);
    ctx.beginPath();
    ctx.arc(L * 0.27, 0, H * 0.4, -1.0, 1.0);
    ctx.stroke();
    // Gill plate shading and a jaw line, so the head reads as a head.
    ctx.fillStyle = 'rgba(255,255,255,0.13)';
    ctx.beginPath();
    ctx.ellipse(L * 0.3, -H * 0.08, L * 0.09, H * 0.3, 0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(20,30,40,0.4)';
    ctx.lineWidth = Math.max(1, L * 0.009);
    ctx.beginPath();
    ctx.moveTo(L * 0.47, H * 0.14);
    ctx.quadraticCurveTo(L * 0.38, H * 0.24, L * 0.3, H * 0.2);
    ctx.stroke();
    ctx.restore();

    const eyeX = L * 0.39, eyeY = -H * 0.13, eyeR = Math.max(1.8, L * 0.0105);
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(eyeX, eyeY, eyeR * 1.12, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#16202b';
    ctx.beginPath(); ctx.arc(eyeX + eyeR * 0.25, eyeY, eyeR * 0.72, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(eyeX + eyeR * 0.5, eyeY - eyeR * 0.3, eyeR * 0.28, 0, Math.PI * 2); ctx.fill();

    ctx.strokeStyle = 'rgba(20,30,40,0.55)';
    ctx.lineWidth = Math.max(1.4, L * 0.014);
    ctx.beginPath();
    if (opts.mouthOpen) {
      ctx.ellipse(L * 0.485, H * 0.07, L * 0.017, H * 0.055, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#4a2226';
      ctx.fill();
    } else {
      ctx.arc(L * 0.44, H * 0.1, L * 0.05, 0.4, 2.2);
      ctx.stroke();
    }

    if (species.whiskers) {
      ctx.strokeStyle = species.accent;
      ctx.lineWidth = Math.max(1.2, L * 0.01);
      for (const s of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(L * 0.46, H * 0.06);
        ctx.bezierCurveTo(L * 0.58, H * (0.06 + 0.22 * s), L * 0.62, H * (0.1 + 0.4 * s), L * 0.56, H * (0.16 + 0.52 * s));
        ctx.stroke();
      }
    }

    if (opts.glow > 0 && species.pattern === 'glowdots') {
      ctx.save();
      ctx.globalAlpha = opts.glow;
      ctx.shadowColor = species.accent;
      ctx.shadowBlur = 18;
      ctx.fillStyle = species.accent;
      for (let i = 0; i < 6; i++) {
        ctx.beginPath();
        ctx.arc(L * (0.34 - i * 0.15), Math.sin(i * 1.7) * H * 0.16 + wig * (i / 6), L * 0.028, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }
  ctx.restore();
}

function paintPattern(ctx, species, L, H, wig) {
  ctx.fillStyle = species.accent;
  ctx.strokeStyle = species.accent;
  switch (species.pattern) {
    case 'bars':
      ctx.globalAlpha = 0.55;
      for (let i = 0; i < 5; i++) {
        const x = L * (0.26 - i * 0.14);
        ctx.beginPath();
        ctx.moveTo(x, -H * 0.6);
        ctx.lineTo(x - L * 0.05, H * 0.55);
        ctx.lineTo(x - L * 0.11, H * 0.55);
        ctx.lineTo(x - L * 0.06, -H * 0.6);
        ctx.fill();
      }
      break;
    case 'stripe':
      ctx.globalAlpha = 0.7;
      ctx.beginPath();
      ctx.moveTo(L * 0.48, -H * 0.05);
      ctx.bezierCurveTo(L * 0.1, -H * 0.16, -L * 0.2, -H * 0.05 + wig * 0.4, -L * 0.38, wig * 0.5);
      ctx.lineTo(-L * 0.38, H * 0.16 + wig * 0.5);
      ctx.bezierCurveTo(-L * 0.1, H * 0.08, L * 0.2, H * 0.12, L * 0.48, H * 0.1);
      ctx.fill();
      break;
    case 'spots':
    case 'speckle': {
      const n = species.pattern === 'spots' ? 14 : 30;
      const r = species.pattern === 'spots' ? L * 0.028 : L * 0.009;
      ctx.globalAlpha = species.pattern === 'spots' ? 0.45 : 0.5;
      for (let i = 0; i < n; i++) {
        const fx = ((i * 37) % 70) / 70 - 0.5;
        const fy = (((i * 53) % 60) / 60 - 0.5) * 0.95;
        ctx.beginPath();
        ctx.arc(fx * L * 0.85, fy * H, r * (0.7 + ((i * 29) % 10) / 16), 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }
    case 'mottle':
      ctx.globalAlpha = 0.4;
      for (let i = 0; i < 9; i++) {
        const fx = ((i * 41) % 80) / 80 - 0.5;
        const fy = (((i * 31) % 50) / 50 - 0.5) * 0.8;
        ctx.beginPath();
        ctx.ellipse(fx * L * 0.85, fy * H, L * 0.07, H * 0.16, i * 0.7, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    case 'scales':
      ctx.globalAlpha = 0.35;
      ctx.lineWidth = Math.max(1, L * 0.008);
      for (let row = 0; row < 4; row++) {
        for (let col = 0; col < 8; col++) {
          const x = L * (0.32 - col * 0.1) + (row % 2) * L * 0.05;
          const y = H * (-0.34 + row * 0.22);
          ctx.beginPath();
          ctx.arc(x, y, L * 0.055, 0.15 * Math.PI, 0.85 * Math.PI);
          ctx.stroke();
        }
      }
      break;
    case 'patch': {
      // Koi patches over a faint scale lattice, so a big leaping fish
      // reads as a fish and not a balloon.
      ctx.globalAlpha = 0.3;
      ctx.strokeStyle = species.back;
      ctx.lineWidth = Math.max(1, L * 0.007);
      for (let row = 0; row < 5; row++) {
        for (let col = 0; col < 9; col++) {
          const x = L * (0.34 - col * 0.09) + (row % 2) * L * 0.045;
          const y = H * (-0.4 + row * 0.2);
          ctx.beginPath();
          ctx.arc(x, y, L * 0.05, 0.15 * Math.PI, 0.85 * Math.PI);
          ctx.stroke();
        }
      }
      ctx.globalAlpha = 0.5;
      ctx.fillStyle = species.accent;
      for (const [fx, fy, fr] of [[0.14, -0.26, 0.055], [-0.04, 0.18, 0.065], [-0.22, -0.14, 0.045], [0.3, 0.22, 0.04]]) {
        ctx.beginPath();
        ctx.ellipse(fx * L, fy * H, fr * L, fr * H * 1.3, 0.5, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }
    case 'glowdots':
      ctx.globalAlpha = 0.9;
      for (let i = 0; i < 6; i++) {
        ctx.beginPath();
        ctx.arc(L * (0.34 - i * 0.15), Math.sin(i * 1.7) * H * 0.16, L * 0.026, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    default:
      break;
  }
  ctx.globalAlpha = 1;
}

// The mouth point in canvas space, for tying the line to a hooked fish.
export function fishMouthPoint(species, x, y, length, angle, flip) {
  const local = length * 0.53;
  const dir = flip ? -1 : 1;
  return {
    x: x + Math.cos(angle) * local * dir,
    y: y + Math.sin(angle) * local * dir,
  };
}
