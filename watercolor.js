/**
 * PaintCraft — 4-Medium Procedural Fine-Art Canvas Engine v2
 *
 * Supports:
 *  - watercolor : Cold-press 300g/m² cotton rag, wet-on-wet blooms, cauliflowers, drips & splatters
 *  - oil        : Woven linen canvas, thick directional impasto strokes with specular highlight & shadow ridge
 *  - ink        : Mulberry washi paper, Sumi-e charcoal/indigo washes, calligraphic sweeps & subtle accent wash
 *  - pastel     : Laid Ingres paper, velvety chalk-grain stippled clouds & smudged edges
 *
 * Includes deckle-edge hand-torn paper clipping (for authentic 3D shadow casting via CSS drop-shadow),
 * porcelain well renderer, 30-day continuous watercolor horizon ribbon, and framed archival PNG export.
 */

window.WatercolorEngine = (function () {
  'use strict';

  function createRNG(seed) {
    let a = (seed >>> 0) || 1337;
    return function () {
      a |= 0;
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function gaussian(rng) {
    let u = 0, v = 0;
    while (u === 0) u = rng();
    while (v === 0) v = rng();
    return Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v);
  }

  function hexToRgb(hex) {
    const clean = (hex || '#6c7a96').replace('#', '');
    const n = parseInt(clean.length === 3
      ? clean.split('').map(c => c + c).join('')
      : clean, 16);
    return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
  }

  function rgbaStr(rgb, alpha) {
    return `rgba(${rgb.r},${rgb.g},${rgb.b},${Math.max(0, Math.min(1, alpha)).toFixed(4)})`;
  }

  function mixRgb(a, b, t) {
    return {
      r: Math.round(a.r + (b.r - a.r) * t),
      g: Math.round(a.g + (b.g - a.g) * t),
      b: Math.round(a.b + (b.b - a.b) * t)
    };
  }

  function jitterColor(rgb, rng, spread) {
    const d = spread || 12;
    return {
      r: Math.max(0, Math.min(255, Math.round(rgb.r + gaussian(rng) * d))),
      g: Math.max(0, Math.min(255, Math.round(rgb.g + gaussian(rng) * d))),
      b: Math.max(0, Math.min(255, Math.round(rgb.b + gaussian(rng) * d)))
    };
  }

  // Transform emotion pigment subtly for each artistic medium
  function adaptColorForMedium(rgb, medium, emotionIdx) {
    if (medium === 'ink') {
      // Sumi-e: deep graphite/indigo ink washes with subtle warm mineral tint on primary accent
      const sumiDark = { r: 34, g: 38, b: 46 };
      const sumiSlate = { r: 78, g: 86, b: 96 };
      if (emotionIdx === 0) return mixRgb(sumiDark, rgb, 0.34);
      if (emotionIdx === 1) return mixRgb(sumiSlate, rgb, 0.22);
      return mixRgb(sumiDark, rgb, 0.14);
    }
    if (medium === 'pastel') {
      // Chalky luminous tint lifted gently toward warm white
      return mixRgb(rgb, { r: 248, g: 244, b: 236 }, 0.16);
    }
    if (medium === 'oil') {
      // Richer mineral saturation
      const avg = (rgb.r + rgb.g + rgb.b) / 3;
      return {
        r: Math.max(0, Math.min(255, Math.round(avg + (rgb.r - avg) * 1.16))),
        g: Math.max(0, Math.min(255, Math.round(avg + (rgb.g - avg) * 1.16))),
        b: Math.max(0, Math.min(255, Math.round(avg + (rgb.b - avg) * 1.16)))
      };
    }
    return rgb;
  }

  /**
   * Hand-torn deckle-edge paper path (leaves a clean inset so CSS drop-shadow hugs the torn edge)
   */
  function buildDecklePath(width, height, inset, seed) {
    const rng = createRNG(seed || 4401);
    const pts = [];
    const x0 = inset, y0 = inset;
    const x1 = width - inset, y1 = height - inset;
    const segLen = Math.max(6, Math.round(Math.min(width, height) / 72));
    const amp = Math.max(1.6, Math.min(3.4, inset * 0.42));

    function addEdge(ax, ay, bx, by, nx, ny) {
      const dist = Math.hypot(bx - ax, by - ay);
      const steps = Math.max(12, Math.floor(dist / segLen));
      let drift = 0;
      for (let i = 0; i < steps; i++) {
        const t = i / steps;
        const cornerFade = Math.sin(Math.min(1, Math.min(t, 1 - t) * 12) * (Math.PI / 2));
        drift = drift * 0.55 + (rng() - 0.5) * amp * 1.45;
        const micro = (rng() - 0.5) * amp * 0.65;
        const off = (drift + micro) * (0.35 + 0.65 * cornerFade);
        pts.push({
          x: ax + (bx - ax) * t + nx * off,
          y: ay + (by - ay) * t + ny * off
        });
      }
    }

    addEdge(x0, y0, x1, y0, 0, -1); // Top
    addEdge(x1, y0, x1, y1, 1, 0);  // Right
    addEdge(x1, y1, x0, y1, 0, 1);  // Bottom
    addEdge(x0, y1, x0, y0, -1, 0); // Left
    return pts;
  }

  function tracePolygon(ctx, pts) {
    if (!pts.length) return;
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
    ctx.closePath();
  }

  /**
   * Procedural paper/canvas texture cached per (medium, width, height)
   */
  const paperCache = new Map();

  function getPaperTexture(width, height, medium) {
    const med = medium || 'watercolor';
    const key = `${med}:${width}x${height}`;
    if (paperCache.has(key)) return paperCache.get(key);

    const off = document.createElement('canvas');
    off.width = width;
    off.height = height;
    const ctx = off.getContext('2d');

    const baseBg = {
      watercolor: '#f2eee4',
      oil: '#ede7d8',
      ink: '#f4f0e6',
      pastel: '#efe9dc'
    }[med] || '#f2eee4';

    ctx.fillStyle = baseBg;
    ctx.fillRect(0, 0, width, height);

    const imgData = ctx.getImageData(0, 0, width, height);
    const data = imgData.data;
    const rng = createRNG(med === 'oil' ? 3030 : med === 'ink' ? 5050 : med === 'pastel' ? 7070 : 90210);
    const grainStrength = med === 'pastel' ? 14 : med === 'oil' ? 9 : 11;

    for (let i = 0; i < data.length; i += 4) {
      const g = (rng() - 0.5) * grainStrength;
      data[i] = Math.max(0, Math.min(255, data[i] + g));
      data[i + 1] = Math.max(0, Math.min(255, data[i + 1] + g * 0.96));
      data[i + 2] = Math.max(0, Math.min(255, data[i + 2] + g * 0.9));
    }
    ctx.putImageData(imgData, 0, 0);

    ctx.save();
    if (med === 'oil') {
      // Subtle woven linen canvas threads
      ctx.strokeStyle = 'rgba(132, 118, 96, 0.055)';
      ctx.lineWidth = 1;
      for (let x = 0; x < width; x += 6) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, height); ctx.stroke();
      }
      for (let y = 0; y < height; y += 6) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(width, y); ctx.stroke();
      }
    } else if (med === 'pastel') {
      // Laid Ingres paper subtle horizontal tooth ridges
      ctx.strokeStyle = 'rgba(138, 126, 108, 0.065)';
      ctx.lineWidth = 0.8;
      for (let y = 0; y < height; y += 4) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(width, y); ctx.stroke();
      }
    } else if (med === 'ink') {
      // Long delicate mulberry washi fibers
      for (let i = 0; i < 240; i++) {
        const x = rng() * width;
        const y = rng() * height;
        const len = 14 + rng() * 38;
        const ang = rng() * Math.PI * 2;
        ctx.strokeStyle = rng() > 0.45 ? 'rgba(255,254,249,0.28)' : 'rgba(155,143,122,0.08)';
        ctx.lineWidth = 0.7 + rng() * 0.6;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.quadraticCurveTo(
          x + Math.cos(ang + 0.3) * len * 0.5,
          y + Math.sin(ang + 0.3) * len * 0.5,
          x + Math.cos(ang) * len,
          y + Math.sin(ang) * len
        );
        ctx.stroke();
      }
    } else {
      // Cold-press 300g/m² cotton dimples & short fibers
      for (let i = 0; i < 460; i++) {
        const x = rng() * width;
        const y = rng() * height;
        const r = 4 + rng() * 20;
        ctx.fillStyle = rng() > 0.5 ? 'rgba(255,253,248,0.11)' : 'rgba(164,152,132,0.045)';
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Soft gallery paper luminance gradient
    const vig = ctx.createRadialGradient(
      width * 0.48, height * 0.44, Math.min(width, height) * 0.25,
      width * 0.5, height * 0.5, Math.max(width, height) * 0.74
    );
    vig.addColorStop(0, 'rgba(255,253,248,0.12)');
    vig.addColorStop(1, 'rgba(138,124,104,0.08)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, width, height);
    ctx.restore();

    paperCache.set(key, off);
    return off;
  }

  function createBasePolygon(cx, cy, rx, ry, sides, rng) {
    const pts = [];
    const n = sides || 9;
    const rot = rng() * Math.PI * 2;
    for (let i = 0; i < n; i++) {
      const a = rot + (i / n) * Math.PI * 2;
      const jitter = 0.76 + rng() * 0.46;
      pts.push({
        x: cx + Math.cos(a) * rx * jitter,
        y: cy + Math.sin(a) * ry * jitter,
        v: 0.45 + rng() * 0.85
      });
    }
    return pts;
  }

  function deformPolygon(pts, rng, depth, variance) {
    let curr = pts;
    let scale = variance || 0.32;
    for (let d = 0; d < depth; d++) {
      const next = [];
      for (let i = 0; i < curr.length; i++) {
        const p1 = curr[i];
        const p2 = curr[(i + 1) % curr.length];
        next.push(p1);
        const mx = (p1.x + p2.x) * 0.5;
        const my = (p1.y + p2.y) * 0.5;
        const dx = p2.x - p1.x;
        const dy = p2.y - p1.y;
        const len = Math.hypot(dx, dy) || 1;
        const nx = -dy / len;
        const ny = dx / len;
        const avgV = (p1.v + p2.v) * 0.5;
        const disp = gaussian(rng) * len * scale * avgV;
        next.push({
          x: mx + nx * disp + gaussian(rng) * len * 0.08,
          y: my + ny * disp + gaussian(rng) * len * 0.08,
          v: Math.max(0.2, avgV * (0.85 + rng() * 0.3))
        });
      }
      curr = next;
      scale *= 0.62;
    }
    return curr;
  }

  /**
   * Build the full timeline of artistic operations calibrated to medium + intensity
   */
  function buildPaintingPlan(analysis, width, height, options) {
    const opts = options || {};
    const medium = opts.medium || 'watercolor';
    const intensity = Math.max(0.25, Math.min(1.0, Number(opts.intensity ?? 0.74)));
    const rng = createRNG((analysis.seed || 2026) + (medium === 'oil' ? 11 : medium === 'ink' ? 23 : medium === 'pastel' ? 37 : 0));
    const emotions = analysis.emotions || [];
    const ops = [];
    const alphaScale = 0.62 + intensity * 0.58;

    // Keep artwork nicely centered with generous gallery breathing margins inside the torn paper
    const padX = width * 0.13;
    const padY = height * 0.15;
    const innerW = width - padX * 2;
    const innerH = height - padY * 2;

    function scheduleBloom(cx, cy, rx, ry, rgb, layers, baseAlpha, tStart, tDuration, edgeTint, emoIdx) {
      const basePoly = createBasePolygon(cx, cy, rx, ry, 8 + Math.floor(rng() * 4), rng);
      for (let i = 0; i < layers; i++) {
        const progress = i / Math.max(1, layers - 1);
        const poly = deformPolygon(basePoly, rng, 3, 0.28 + progress * 0.15);
        const layerRgb = jitterColor(rgb, rng, 10);
        const t = tStart + progress * tDuration;
        const expand = 0.60 + 0.46 * Math.pow(progress, 0.65);
        ops.push({
          time: t,
          emoIdx,
          type: 'wash',
          cx, cy, expand, poly,
          rgb: layerRgb,
          alpha: baseAlpha * alphaScale * (0.82 + rng() * 0.38),
          edgeRing: edgeTint && (i === layers - 1 || i === Math.floor(layers * 0.72))
        });
      }
    }

    function scheduleDrip(startX, startY, length, rgb, undertoneRgb, tStart, tDuration, emoIdx) {
      const poolR = 7 + rng() * 13;
      scheduleBloom(startX, startY, poolR * 1.15, poolR * 0.95, rgb, 10, 0.032, tStart, tDuration * 0.4, true, emoIdx);

      const steps = 24 + Math.floor(rng() * 14);
      const path = [];
      let x = startX, y = startY, drift = (rng() - 0.5) * 0.65;
      for (let s = 0; s <= steps; s++) {
        const p = s / steps;
        drift = (drift + (rng() - 0.5) * 0.42) * 0.86;
        x += drift * 1.5;
        y = startY + p * length;
        const w = (1 - p * 0.6) * (1.7 + rng() * 1.1) + (p > 0.88 ? (p - 0.88) * 13 : 0);
        path.push({ x, y, w });
      }
      for (let s = 1; s < path.length; s++) {
        const p = s / path.length;
        ops.push({
          time: tStart + 0.22 + p * tDuration,
          emoIdx,
          type: 'drip_seg',
          x1: path[s - 1].x, y1: path[s - 1].y,
          x2: path[s].x, y2: path[s].y,
          w: path[s].w,
          rgb: p > 0.7 ? undertoneRgb : rgb,
          alpha: (0.20 + (1 - p) * 0.16) * alphaScale,
          isTip: s === path.length - 1
        });
      }
    }

    function scheduleSplatter(cx, cy, radius, count, rgb, undertoneRgb, tStart, tDuration, emoIdx) {
      const scaledCount = Math.round(count * (0.55 + intensity * 0.65));
      for (let i = 0; i < scaledCount; i++) {
        const p = i / Math.max(1, scaledCount - 1);
        const angle = rng() * Math.PI * 2;
        const dist = Math.pow(rng(), 0.74) * radius;
        const x = cx + Math.cos(angle) * dist;
        const y = cy + Math.sin(angle) * dist;
        const dotR = (0.7 + Math.pow(rng(), 2.4) * 4.8) * (1 - dist / (radius * 1.65));
        ops.push({
          time: tStart + p * tDuration + rng() * 0.22,
          emoIdx,
          type: 'splatter_dot',
          x, y,
          r: Math.max(0.65, dotR),
          stretch: 1 + rng() * 0.72,
          angle: angle + (rng() - 0.5) * 0.5,
          rgb: rng() > 0.35 ? jitterColor(rgb, rng, 13) : jitterColor(undertoneRgb, rng, 11),
          alpha: (0.14 + rng() * 0.34) * alphaScale
        });
      }
    }

    function scheduleOrganicSweep(x0, y0, x1, y1, rgb, undertoneRgb, thickness, tStart, tDuration, emoIdx) {
      const cx1 = (x0 + x1) * 0.5 + (rng() - 0.5) * innerW * 0.30;
      const cy1 = (y0 + y1) * 0.5 + (rng() - 0.5) * innerH * 0.34;
      const steps = 16;
      for (let s = 0; s <= steps; s++) {
        const t = s / steps;
        const px = (1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * cx1 + t * t * x1;
        const py = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * cy1 + t * t * y1;
        const pressure = Math.pow(Math.sin(Math.max(0.06, Math.min(0.94, t)) * Math.PI), 0.7);
        const r = Math.max(7, thickness * (0.45 + pressure * 0.72));
        scheduleBloom(
          px + (rng() - 0.5) * 6,
          py + (rng() - 0.5) * 6,
          r * (1.1 + rng() * 0.32),
          r * (0.75 + rng() * 0.32),
          s % 3 === 0 ? jitterColor(undertoneRgb, rng, 10) : jitterColor(rgb, rng, 10),
          6,
          0.024 + pressure * 0.012,
          tStart + t * tDuration,
          0.28,
          s % 4 === 0,
          emoIdx
        );
      }
    }

    // OIL IMPASTO: thick opaque directional palette-knife & bristle paint ridges
    function scheduleOilImpasto(cx, cy, radius, count, rgb, undertoneRgb, tStart, tDuration, emoIdx) {
      const n = Math.round(count * (0.65 + intensity * 0.55));
      for (let i = 0; i < n; i++) {
        const p = i / Math.max(1, n - 1);
        const a = rng() * Math.PI * 2;
        const d = Math.pow(rng(), 0.65) * radius;
        const sx = cx + Math.cos(a) * d;
        const sy = cy + Math.sin(a) * d;
        const len = 28 + rng() * 68;
        const thick = 10 + rng() * 22;
        const dir = (rng() - 0.5) * 1.15 - 0.35; // dynamic diagonal painterly brushwork
        const col = i % 3 === 0 ? jitterColor(undertoneRgb, rng, 16) : jitterColor(rgb, rng, 18);
        ops.push({
          time: tStart + p * tDuration,
          emoIdx,
          type: 'oil_dab',
          x: sx, y: sy, len, thick, angle: dir,
          rgb: col,
          alpha: (0.42 + rng() * 0.42) * Math.min(1.15, alphaScale),
          seed: Math.floor(rng() * 100000)
        });
      }
    }

    // SUMI-E INK: fluid calligraphic strokes with natural dry-bristle taper
    function scheduleSumiStroke(x0, y0, x1, y1, rgb, thickness, tStart, tDuration, emoIdx) {
      const cx1 = (x0 + x1) * 0.5 + (rng() - 0.5) * innerW * 0.35;
      const cy1 = (y0 + y1) * 0.5 + (rng() - 0.5) * innerH * 0.38;
      const steps = 28;
      for (let s = 1; s <= steps; s++) {
        const t0 = (s - 1) / steps;
        const t1 = s / steps;
        const pt = t => ({
          x: (1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * cx1 + t * t * x1,
          y: (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * cy1 + t * t * y1
        });
        const p0 = pt(t0);
        const p1 = pt(t1);
        const pressure = Math.sin(Math.pow(t1, 0.78) * Math.PI);
        ops.push({
          time: tStart + t1 * tDuration,
          emoIdx,
          type: 'sumi_seg',
          x1: p0.x, y1: p0.y, x2: p1.x, y2: p1.y,
          w: Math.max(2, thickness * (0.15 + pressure * 0.92)),
          dryness: t1 > 0.65 ? (t1 - 0.65) * 2.4 : 0.15,
          rgb,
          alpha: (0.22 + pressure * 0.38) * alphaScale,
          seed: Math.floor(rng() * 100000)
        });
      }
    }

    // DRY PASTEL: velvety chalk-grain stippled sweeps letting paper tooth breathe through
    function schedulePastelCloud(cx, cy, rx, ry, rgb, undertoneRgb, tStart, tDuration, emoIdx) {
      const clusters = Math.round(14 + intensity * 14);
      const tilt = (rng() - 0.5) * 0.9;
      for (let c = 0; c < clusters; c++) {
        const p = c / Math.max(1, clusters - 1);
        const ox = cx + gaussian(rng) * rx * 0.42;
        const oy = cy + gaussian(rng) * ry * 0.42;
        ops.push({
          time: tStart + p * tDuration,
          emoIdx,
          type: 'pastel_smudge',
          x: ox, y: oy,
          rx: rx * (0.32 + rng() * 0.36),
          ry: ry * (0.24 + rng() * 0.30),
          angle: tilt + (rng() - 0.5) * 0.35,
          grains: Math.round(95 + intensity * 110),
          rgb: c % 3 === 0 ? jitterColor(undertoneRgb, rng, 14) : jitterColor(rgb, rng, 14),
          alpha: (0.18 + rng() * 0.24) * alphaScale,
          seed: Math.floor(rng() * 100000)
        });
      }
    }

    // Balanced focal anchors clustered organically around center-of-paper (like museum watercolors)
    const anchorCount = Math.max(4, emotions.length * 2);
    const anchors = [];
    for (let i = 0; i < anchorCount; i++) {
      const frac = (i + 0.5) / anchorCount;
      anchors.push({
        x: padX + innerW * (0.12 + frac * 0.76) + (rng() - 0.5) * innerW * 0.16,
        y: padY + innerH * (0.22 + rng() * 0.56)
      });
    }
    for (let i = anchors.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [anchors[i], anchors[j]] = [anchors[j], anchors[i]];
    }

    // Stage 0: Atmospheric underwash
    emotions.slice(0, 2).forEach((emo, idx) => {
      const rgb = adaptColorForMedium(hexToRgb(emo.color), medium, idx);
      const cx = padX + innerW * (idx === 0 ? 0.34 + rng() * 0.18 : 0.56 + rng() * 0.20);
      const cy = padY + innerH * (0.36 + rng() * 0.26);
      if (medium === 'pastel') {
        schedulePastelCloud(cx, cy, innerW * 0.28, innerH * 0.28, rgb, rgb, idx * 0.2, 1.1, idx);
      } else {
        scheduleBloom(
          cx, cy,
          innerW * (0.26 + emo.weight * 0.16),
          innerH * (0.28 + emo.weight * 0.16),
          rgb, medium === 'oil' ? 8 : 12,
          medium === 'oil' ? 0.022 : 0.015,
          idx * 0.22, 1.2, false, idx
        );
      }
    });

    // Stage 1 & 2: Medium-specific emotional brushwork
    emotions.forEach((emo, idx) => {
      const rgb = adaptColorForMedium(hexToRgb(emo.color), medium, idx);
      const undertoneRgb = adaptColorForMedium(hexToRgb(emo.undertone || emo.color), medium, idx);
      const weight = Math.max(0.14, emo.weight || 0.25);
      const tOffset = 0.28 + idx * 0.55;
      const anchor = anchors[idx % anchors.length];
      const anchor2 = anchors[(idx + emotions.length) % anchors.length];

      if (medium === 'oil') {
        // Thick overlapping impasto brushwork
        const radius = Math.min(innerW, innerH) * (0.22 + weight * 0.24);
        scheduleOilImpasto(anchor.x, anchor.y, radius, 16 + Math.round(weight * 26), rgb, undertoneRgb, tOffset, 1.8, idx);
        scheduleOilImpasto(anchor2.x, anchor2.y, radius * 0.85, 10 + Math.round(weight * 16), undertoneRgb, rgb, tOffset + 0.65, 1.5, idx);
      } else if (medium === 'ink') {
        // Misty sumi-e ink washes + sweeping calligraphic strokes
        const bloomCount = Math.max(2, Math.round(2 + weight * 3));
        for (let b = 0; b < bloomCount; b++) {
          const useA = b % 2 === 0 ? anchor : anchor2;
          const bx = useA.x + (rng() - 0.5) * innerW * 0.28;
          const by = useA.y + (rng() - 0.5) * innerH * 0.28;
          const rad = Math.min(innerW, innerH) * (0.14 + weight * 0.17);
          scheduleBloom(bx, by, rad * 1.25, rad * 0.85, rgb, 14, 0.018 + weight * 0.014, tOffset + b * 0.3, 1.25, true, idx);
        }
        const strokes = Math.max(2, Math.round(2 + weight * 3));
        for (let s = 0; s < strokes; s++) {
          const x0 = padX + innerW * (0.08 + rng() * 0.42);
          const y0 = padY + innerH * (0.14 + rng() * 0.70);
          const x1 = x0 + innerW * (0.24 + rng() * 0.36);
          const y1 = y0 + (rng() - 0.5) * innerH * 0.42;
          scheduleSumiStroke(x0, y0, Math.min(padX + innerW * 0.94, x1), y1, idx === 0 ? rgb : undertoneRgb, 12 + weight * 18, tOffset + 0.4 + s * 0.4, 1.15, idx);
        }
        if (emo.stroke === 'drip' || emo.stroke === 'splatter') {
          scheduleSplatter(anchor.x, anchor.y, Math.min(innerW, innerH) * 0.34, 42, undertoneRgb, rgb, tOffset + 1.0, 1.3, idx);
        }
      } else if (medium === 'pastel') {
        // Velvety chalk clouds & soft powdery highlights
        const clouds = Math.max(2, Math.round(2 + weight * 4));
        for (let c = 0; c < clouds; c++) {
          const useA = c % 2 === 0 ? anchor : anchor2;
          const cx = useA.x + (rng() - 0.5) * innerW * 0.28;
          const cy = useA.y + (rng() - 0.5) * innerH * 0.28;
          const rad = Math.min(innerW, innerH) * (0.16 + weight * 0.18);
          schedulePastelCloud(cx, cy, rad * 1.15, rad * 0.92, rgb, undertoneRgb, tOffset + c * 0.35, 1.45, idx);
        }
      } else {
        // WATERCOLOR (Signature medium): rich blooms + expressive emotion-mapped strokes
        const bloomCount = Math.max(2, Math.round(2 + weight * 5));
        for (let b = 0; b < bloomCount; b++) {
          const useA = b % 2 === 0 ? anchor : anchor2;
          const bx = Math.max(padX, Math.min(padX + innerW, useA.x + (rng() - 0.5) * innerW * 0.34));
          const by = Math.max(padY, Math.min(padY + innerH, useA.y + (rng() - 0.5) * innerH * 0.34));
          const rad = Math.min(innerW, innerH) * (0.12 + weight * 0.18) * (0.65 + rng() * 0.62);
          scheduleBloom(
            bx, by,
            rad * (0.88 + rng() * 0.34),
            rad * (0.80 + rng() * 0.34),
            b === 0 ? rgb : jitterColor(b % 2 ? rgb : undertoneRgb, rng, 12),
            Math.round(16 + weight * 20),
            0.017 + weight * 0.015,
            tOffset + b * 0.32,
            1.35 + rng() * 0.6,
            true,
            idx
          );
        }

        const stroke = emo.stroke || 'bloom';
        if (stroke === 'drip') {
          const dripCount = Math.max(5, Math.round(5 + weight * 13));
          for (let d = 0; d < dripCount; d++) {
            const dx = padX + innerW * (0.04 + rng() * 0.92);
            const dy = padY + innerH * (0.05 + rng() * 0.42);
            const len = innerH * (0.24 + rng() * 0.46) * (0.75 + weight * 0.5);
            scheduleDrip(dx, dy, len, rgb, undertoneRgb, tOffset + 0.45 + rng() * 1.25, 1.35 + rng() * 0.9, idx);
          }
        } else if (stroke === 'splatter') {
          const bursts = Math.max(2, Math.round(2 + weight * 3));
          for (let b = 0; b < bursts; b++) {
            scheduleSplatter(
              padX + innerW * (0.12 + rng() * 0.76),
              padY + innerH * (0.14 + rng() * 0.72),
              Math.min(innerW, innerH) * (0.26 + weight * 0.24),
              Math.round(55 + weight * 110),
              rgb, undertoneRgb, tOffset + 0.5 + b * 0.5, 1.55, idx
            );
          }
        } else if (stroke === 'sweep') {
          const sweeps = Math.max(2, Math.round(2 + weight * 3));
          for (let s = 0; s < sweeps; s++) {
            const x0 = padX + innerW * (0.06 + rng() * 0.44);
            const y0 = padY + innerH * (0.18 + rng() * 0.64);
            const x1 = x0 + innerW * (0.24 + rng() * 0.34);
            const y1 = y0 + (rng() - 0.5) * innerH * 0.44;
            scheduleOrganicSweep(x0, y0, Math.min(padX + innerW * 0.96, x1), y1, rgb, undertoneRgb, 16 + weight * 20, tOffset + 0.4 + s * 0.45, 1.25, idx);
          }
          scheduleSplatter(anchor.x, anchor.y, Math.min(innerW, innerH) * 0.28, 28, rgb, undertoneRgb, tOffset + 1.1, 1.25, idx);
        } else if (stroke === 'mist') {
          const veils = Math.max(2, Math.round(2 + weight * 4));
          for (let v = 0; v < veils; v++) {
            scheduleBloom(
              padX + innerW * (0.14 + rng() * 0.72),
              padY + innerH * (0.16 + rng() * 0.68),
              innerW * (0.22 + rng() * 0.20),
              innerH * (0.09 + rng() * 0.11),
              jitterColor(rgb, rng, 10),
              14, 0.015, tOffset + 0.3 + v * 0.38, 1.4, false, idx
            );
          }
        } else if (stroke === 'drybrush') {
          for (let d = 0; d < 4; d++) {
            const x0 = padX + innerW * (0.08 + rng() * 0.48);
            const y0 = padY + innerH * (0.16 + rng() * 0.68);
            scheduleSumiStroke(x0, y0, Math.min(padX + innerW * 0.94, x0 + innerW * 0.32), y0 + (rng() - 0.5) * innerH * 0.3, rgb, 12 + weight * 14, tOffset + 0.4 + d * 0.32, 0.9, idx);
          }
          scheduleSplatter(anchor.x, anchor.y, Math.min(innerW, innerH) * 0.34, 48, undertoneRgb, rgb, tOffset + 0.8, 1.2, idx);
        } else {
          // 'petal' or 'bloom'
          const petals = Math.max(3, Math.round(3 + weight * 4));
          for (let p = 0; p < petals; p++) {
            const rad = Math.min(innerW, innerH) * (0.08 + rng() * 0.09);
            scheduleBloom(
              padX + innerW * (0.12 + rng() * 0.76),
              padY + innerH * (0.14 + rng() * 0.72),
              rad, rad * (0.85 + rng() * 0.3),
              rgb, 18, 0.023, tOffset + 0.35 + p * 0.3, 1.15, true, idx
            );
          }
          scheduleSplatter(anchor.x, anchor.y, Math.min(innerW, innerH) * 0.34, 42, rgb, undertoneRgb, tOffset + 0.95, 1.4, idx);
        }
      }
    });

    // Stage 3: Delicate finishing flecks (watercolor & ink)
    if (medium === 'watercolor' || medium === 'ink') {
      const p0 = adaptColorForMedium(hexToRgb(emotions[0]?.color || '#6c7a96'), medium, 0);
      const p1 = adaptColorForMedium(hexToRgb(emotions[1]?.color || emotions[0]?.undertone || '#8c7a6b'), medium, 1);
      scheduleSplatter(width * 0.5, height * 0.5, Math.max(innerW, innerH) * 0.52, 56, p0, p1, 2.5, 1.6, 0);
    }

    ops.sort((a, b) => a.time - b.time);
    const totalDuration = Math.max(3.8, (ops[ops.length - 1]?.time || 4.0) + 0.3);
    return { ops, totalDuration, medium };
  }

  function executeOp(ctx, op, highlightEmoIdx) {
    // When user hovers/focuses a porcelain pigment well, gently emphasize that emotion
    const focusBoost = (highlightEmoIdx !== null && highlightEmoIdx !== undefined)
      ? (op.emoIdx === highlightEmoIdx ? 1.22 : 0.42)
      : 1.0;

    ctx.save();

    if (op.type === 'wash') {
      ctx.globalCompositeOperation = 'multiply';
      ctx.translate(op.cx, op.cy);
      ctx.scale(op.expand, op.expand);
      ctx.translate(-op.cx, -op.cy);
      tracePolygon(ctx, op.poly);
      ctx.fillStyle = rgbaStr(op.rgb, op.alpha * focusBoost);
      ctx.fill();
      if (op.edgeRing) {
        ctx.strokeStyle = rgbaStr(op.rgb, op.alpha * 1.45 * focusBoost);
        ctx.lineWidth = 1.2;
        ctx.stroke();
      }
    } else if (op.type === 'drip_seg') {
      ctx.globalCompositeOperation = 'multiply';
      ctx.lineCap = 'round';
      ctx.strokeStyle = rgbaStr(op.rgb, op.alpha * focusBoost);
      ctx.lineWidth = op.w;
      ctx.beginPath();
      ctx.moveTo(op.x1, op.y1);
      ctx.lineTo(op.x2, op.y2);
      ctx.stroke();
      ctx.strokeStyle = rgbaStr(op.rgb, op.alpha * 0.24 * focusBoost);
      ctx.lineWidth = op.w * 2.6;
      ctx.stroke();
      if (op.isTip) {
        ctx.fillStyle = rgbaStr(op.rgb, op.alpha * 0.85 * focusBoost);
        ctx.beginPath();
        ctx.arc(op.x2, op.y2, op.w * 1.35, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (op.type === 'splatter_dot') {
      ctx.globalCompositeOperation = 'multiply';
      ctx.translate(op.x, op.y);
      ctx.rotate(op.angle);
      ctx.scale(op.stretch, 1);
      ctx.fillStyle = rgbaStr(op.rgb, op.alpha * focusBoost);
      ctx.beginPath();
      ctx.arc(0, 0, op.r, 0, Math.PI * 2);
      ctx.fill();
    } else if (op.type === 'oil_dab') {
      const rng = createRNG(op.seed);
      ctx.translate(op.x, op.y);
      ctx.rotate(op.angle);

      // Warm underside impasto shadow ridge
      ctx.fillStyle = rgbaStr({ r: 30, g: 24, b: 18 }, op.alpha * 0.20 * focusBoost);
      ctx.beginPath();
      ctx.ellipse(2, 2.5, op.len * 0.5, op.thick * 0.48, 0, 0, Math.PI * 2);
      ctx.fill();

      // Main thick oil pigment body
      ctx.fillStyle = rgbaStr(op.rgb, Math.min(0.92, op.alpha * focusBoost));
      ctx.beginPath();
      ctx.ellipse(0, 0, op.len * 0.5, op.thick * 0.48, 0, 0, Math.PI * 2);
      ctx.fill();

      // Textured oil bristle grooves + specular top-left impasto highlight
      const grooves = 7;
      for (let g = 0; g < grooves; g++) {
        const gy = ((g / (grooves - 1)) - 0.5) * op.thick * 0.74;
        const isLight = g < 2;
        ctx.strokeStyle = isLight
          ? rgbaStr({ r: 255, g: 250, b: 238 }, op.alpha * 0.28 * focusBoost)
          : rgbaStr(jitterColor(op.rgb, rng, 18), op.alpha * 0.45 * focusBoost);
        ctx.lineWidth = 1.0 + rng() * 1.8;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(-op.len * (0.42 - rng() * 0.08), gy);
        ctx.quadraticCurveTo(0, gy + (rng() - 0.5) * 3, op.len * (0.42 - rng() * 0.08), gy);
        ctx.stroke();
      }
    } else if (op.type === 'sumi_seg') {
      ctx.globalCompositeOperation = 'multiply';
      ctx.lineCap = 'round';
      const rng = createRNG(op.seed);
      const dx = op.x2 - op.x1;
      const dy = op.y2 - op.y1;
      const len = Math.hypot(dx, dy) || 1;
      const nx = -dy / len;
      const ny = dx / len;

      // Soft ink bleed halo
      ctx.strokeStyle = rgbaStr(op.rgb, op.alpha * 0.25 * focusBoost);
      ctx.lineWidth = op.w * 1.45;
      ctx.beginPath();
      ctx.moveTo(op.x1, op.y1);
      ctx.lineTo(op.x2, op.y2);
      ctx.stroke();

      // Organic sumi bristles (some break open as brush goes dry)
      const strands = 9;
      for (let i = 0; i < strands; i++) {
        if (rng() < op.dryness * 0.45) continue;
        const off = ((i / (strands - 1)) - 0.5) * op.w;
        ctx.strokeStyle = rgbaStr(op.rgb, op.alpha * (0.55 + rng() * 0.5) * focusBoost);
        ctx.lineWidth = Math.max(0.8, (op.w / strands) * (0.9 + rng() * 0.8));
        ctx.beginPath();
        ctx.moveTo(op.x1 + nx * off, op.y1 + ny * off);
        ctx.lineTo(op.x2 + nx * off, op.y2 + ny * off);
        ctx.stroke();
      }
    } else if (op.type === 'pastel_smudge') {
      const rng = createRNG(op.seed);
      ctx.translate(op.x, op.y);
      ctx.rotate(op.angle);

      // Soft chalk base glow
      ctx.fillStyle = rgbaStr(op.rgb, op.alpha * 0.16 * focusBoost);
      ctx.beginPath();
      ctx.ellipse(0, 0, op.rx * 0.95, op.ry * 0.95, 0, 0, Math.PI * 2);
      ctx.fill();

      // Granular dry chalk stippling catching paper ridges
      for (let i = 0; i < op.grains; i++) {
        const gx = gaussian(rng) * op.rx * 0.46;
        const gy = gaussian(rng) * op.ry * 0.46;
        const gr = 0.8 + rng() * 2.1;
        ctx.fillStyle = rgbaStr(jitterColor(op.rgb, rng, 10), op.alpha * (0.35 + rng() * 0.65) * focusBoost);
        ctx.fillRect(gx, gy, gr * 1.35, gr);
      }
    }

    ctx.restore();
  }

  /**
   * Draw paper + deckle-edge clip + subtle inner paper rim highlight
   */
  function beginDecklePaper(ctx, width, height, medium, inset, seed) {
    const decklePts = buildDecklePath(width, height, inset, seed);
    ctx.clearRect(0, 0, width, height);
    ctx.save();
    tracePolygon(ctx, decklePts);
    ctx.clip();

    const paper = getPaperTexture(width, height, medium);
    ctx.drawImage(paper, 0, 0);
    return { decklePts, paper };
  }

  function finishDecklePaper(ctx, decklePts, paper, medium) {
    // Re-embed delicate paper grain over pigment so ink/watercolor lives inside the fibers
    ctx.save();
    ctx.globalAlpha = medium === 'oil' ? 0.06 : 0.15;
    ctx.drawImage(paper, 0, 0);
    ctx.restore();

    // Subtle sunlit cotton edge rim along the deckle perimeter
    ctx.save();
    tracePolygon(ctx, decklePts);
    ctx.strokeStyle = 'rgba(255, 253, 248, 0.55)';
    ctx.lineWidth = 1.4;
    ctx.stroke();
    ctx.restore();

    ctx.restore(); // release deckle clip
  }

  /**
   * Main animated canvas controller
   */
  function createPainter(canvas) {
    let rafId = null;

    function stop() {
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    }

    function paint(analysis, options) {
      stop();
      const opts = options || {};
      const medium = opts.medium || 'watercolor';
      const intensity = Number(opts.intensity ?? 0.74);
      const highlightEmoIdx = opts.highlightEmoIdx ?? null;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const cssW = canvas.clientWidth || 620;
      const cssH = canvas.clientHeight || 410;
      const width = Math.round(cssW * dpr);
      const height = Math.round(cssH * dpr);

      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }

      const ctx = canvas.getContext('2d');
      ctx.setTransform(1, 0, 0, 1, 0, 0);

      const inset = Math.round(8 * dpr);
      const { decklePts, paper } = beginDecklePaper(ctx, width, height, medium, inset, 4401);

      // Empty blank paper state
      if (!analysis || !analysis.emotions || !analysis.emotions.length) {
        finishDecklePaper(ctx, decklePts, paper, medium);
        if (opts.onComplete) opts.onComplete();
        return;
      }

      const plan = buildPaintingPlan(analysis, width, height, { medium, intensity });

      if (opts.instant) {
        for (let i = 0; i < plan.ops.length; i++) {
          executeOp(ctx, plan.ops[i], highlightEmoIdx);
        }
        finishDecklePaper(ctx, decklePts, paper, medium);
        if (opts.onComplete) opts.onComplete();
        return;
      }

      // Animated progressive painting at 60fps
      const speedMult = opts.fast ? 2.1 : 1.0;
      const startTs = performance.now();
      let cursor = 0;

      function tick(now) {
        const elapsed = ((now - startTs) / 1000) * speedMult;

        while (cursor < plan.ops.length && plan.ops[cursor].time <= elapsed) {
          executeOp(ctx, plan.ops[cursor], highlightEmoIdx);
          cursor++;
        }

        if (cursor < plan.ops.length) {
          rafId = requestAnimationFrame(tick);
        } else {
          finishDecklePaper(ctx, decklePts, paper, medium);
          rafId = null;
          if (opts.onComplete) opts.onComplete();
        }
      }

      rafId = requestAnimationFrame(tick);
    }

    return { paint, stop };
  }

  /**
   * Hand-painted organic watercolor swatch blotch (for "O QUE EU OUVI")
   */
  function renderSwatch(canvas, colorHex, undertoneHex, seed) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const size = 38;
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, size, size);

    const rng = createRNG(seed || 777);
    const rgb = hexToRgb(colorHex);
    const under = hexToRgb(undertoneHex || colorHex);
    const cx = size * 0.5;
    const cy = size * 0.5;
    const basePoly = createBasePolygon(cx, cy, 11, 10, 8, rng);

    ctx.globalCompositeOperation = 'multiply';
    for (let i = 0; i < 16; i++) {
      const poly = deformPolygon(basePoly, rng, 3, 0.24);
      const col = i % 3 === 0 ? jitterColor(under, rng, 8) : jitterColor(rgb, rng, 8);
      tracePolygon(ctx, poly);
      ctx.fillStyle = rgbaStr(col, 0.095 + rng() * 0.045);
      ctx.fill();
      if (i === 15) {
        ctx.strokeStyle = rgbaStr(under, 0.22);
        ctx.lineWidth = 0.8;
        ctx.stroke();
      }
    }
    for (let s = 0; s < 3; s++) {
      const a = rng() * Math.PI * 2;
      const dist = 11.5 + rng() * 4.5;
      ctx.fillStyle = rgbaStr(rgb, 0.30 + rng() * 0.22);
      ctx.beginPath();
      ctx.arc(cx + Math.cos(a) * dist, cy + Math.sin(a) * dist, 0.8 + rng() * 1.1, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  /**
   * Render a glossy wet watercolor puddle inside a ceramic porcelain palette well
   */
  function renderPorcelainWell(canvas, colorHex, undertoneHex, seed) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const size = 44;
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, size, size);

    if (!colorHex) return;

    const rng = createRNG(seed || 515);
    const rgb = hexToRgb(colorHex);
    const under = hexToRgb(undertoneHex || colorHex);
    const cx = size * 0.5;
    const cy = size * 0.5;

    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, 18, 0, Math.PI * 2);
    ctx.clip();

    // Soft watery base pooling toward perimeter
    const baseGrad = ctx.createRadialGradient(cx - 3, cy - 3, 2, cx, cy, 19);
    baseGrad.addColorStop(0, rgbaStr(mixRgb(rgb, { r: 255, g: 252, b: 246 }, 0.35), 0.72));
    baseGrad.addColorStop(0.65, rgbaStr(rgb, 0.84));
    baseGrad.addColorStop(1, rgbaStr(under, 0.95));
    ctx.fillStyle = baseGrad;
    ctx.fillRect(0, 0, size, size);

    // Organic pigment cloud inside the well
    const poly = deformPolygon(createBasePolygon(cx + 1, cy + 1, 13, 12, 7, rng), rng, 2, 0.25);
    tracePolygon(ctx, poly);
    ctx.fillStyle = rgbaStr(under, 0.28);
    ctx.fill();

    // Wet liquid porcelain crescent sheen
    ctx.fillStyle = 'rgba(255, 255, 255, 0.42)';
    ctx.beginPath();
    ctx.ellipse(cx - 5, cy - 6, 5.5, 2.8, -0.55, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  /**
   * Render the continuous "30 Dias em Aquarela" watercolor horizon ribbon along the footer
   */
  function renderHorizonRibbon(canvas, slots) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const cssW = canvas.clientWidth || 960;
    const cssH = canvas.clientHeight || 22;
    canvas.width = Math.round(cssW * dpr);
    canvas.height = Math.round(cssH * dpr);
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, cssW, cssH);

    const total = slots.length || 30;
    const slotW = cssW / total;
    const rng = createRNG(30303);

    ctx.globalCompositeOperation = 'multiply';
    for (let i = 0; i < total; i++) {
      const slot = slots[i];
      if (!slot || !slot.color) continue;
      const rgb = hexToRgb(slot.color);
      const under = hexToRgb(slot.undertone || slot.color);
      const cx = (i + 0.5) * slotW;
      const cy = cssH * 0.52;

      // Overlapping wet-on-wet washes so adjacent days blend gently like a painted horizon
      for (let layer = 0; layer < 8; layer++) {
        const poly = deformPolygon(
          createBasePolygon(cx + (rng() - 0.5) * slotW * 0.22, cy + (rng() - 0.5) * 3, slotW * 0.72, cssH * 0.38, 7, rng),
          rng, 2, 0.24
        );
        tracePolygon(ctx, poly);
        ctx.fillStyle = rgbaStr(layer % 3 === 0 ? under : jitterColor(rgb, rng, 10), 0.12 + rng() * 0.06);
        ctx.fill();
      }
    }
  }

  /**
   * Render high-res static PNG (gallery thumbnail or archival museum print with deckle-edge paper)
   */
  function renderStaticDataURL(analysis, width, height, opts) {
    const o = typeof opts === 'boolean' ? { withFrame: opts } : (opts || {});
    const medium = o.medium || analysis.medium || 'watercolor';
    const intensity = Number(o.intensity ?? analysis.intensity ?? 0.74);
    const withFrame = Boolean(o.withFrame);
    const darkFrame = Boolean(o.darkFrame);

    const off = document.createElement('canvas');
    off.width = width;
    off.height = height;
    const ctx = off.getContext('2d');

    if (!withFrame) {
      const inset = Math.max(2, Math.round(width * 0.014));
      const { decklePts, paper } = beginDecklePaper(ctx, width, height, medium, inset, 4401);
      const plan = buildPaintingPlan(analysis, width, height, { medium, intensity });
      for (let i = 0; i < plan.ops.length; i++) executeOp(ctx, plan.ops[i], null);
      finishDecklePaper(ctx, decklePts, paper, medium);
      return off.toDataURL('image/png');
    }

    // Museum archival print card (light Atelier or dark MoMA)
    ctx.fillStyle = darkFrame ? '#111115' : '#ede8dc';
    ctx.fillRect(0, 0, width, height);

    if (darkFrame) {
      const spot = ctx.createRadialGradient(width * 0.5, height * 0.16, 40, width * 0.5, height * 0.36, width * 0.68);
      spot.addColorStop(0, 'rgba(255, 244, 224, 0.14)');
      spot.addColorStop(1, 'rgba(17, 17, 21, 0)');
      ctx.fillStyle = spot;
      ctx.fillRect(0, 0, width, height);
    }

    const padX = Math.round(width * 0.09);
    const padTop = Math.round(height * 0.08);
    const artW = width - padX * 2;
    const artH = Math.round(artW * 0.64);

    // Paint artwork onto sub-canvas with torn deckle edges
    const artCanvas = document.createElement('canvas');
    artCanvas.width = artW;
    artCanvas.height = artH;
    const artCtx = artCanvas.getContext('2d');
    const inset = Math.round(artW * 0.015);
    const { decklePts, paper } = beginDecklePaper(artCtx, artW, artH, medium, inset, 4401);
    const plan = buildPaintingPlan(analysis, artW, artH, { medium, intensity });
    for (let i = 0; i < plan.ops.length; i++) executeOp(artCtx, plan.ops[i], null);
    finishDecklePaper(artCtx, decklePts, paper, medium);

    ctx.save();
    ctx.shadowColor = darkFrame ? 'rgba(0, 0, 0, 0.65)' : 'rgba(54, 44, 34, 0.22)';
    ctx.shadowBlur = 44;
    ctx.shadowOffsetY = 18;
    ctx.drawImage(artCanvas, padX, padTop);
    ctx.restore();

    const textY = padTop + artH + Math.round(height * 0.068);
    ctx.fillStyle = darkFrame ? '#f4efe6' : '#26221f';
    ctx.font = `italic 400 ${Math.round(width * 0.036)}px Georgia, "Newsreader", serif`;
    ctx.fillText(analysis.title || '', padX, textY);

    ctx.fillStyle = darkFrame ? '#aba396' : '#5e564e';
    ctx.font = `italic 400 ${Math.round(width * 0.0175)}px Georgia, "Newsreader", serif`;
    wrapCanvasText(ctx, analysis.description || '', padX, textY + Math.round(height * 0.04), artW, Math.round(height * 0.03));

    const emos = analysis.emotions || [];
    emos.forEach((e, idx) => {
      const cx = width - padX - (emos.length - 1 - idx) * 26;
      const cy = height - Math.round(height * 0.055);
      ctx.fillStyle = e.color;
      ctx.globalAlpha = 0.88;
      ctx.beginPath();
      ctx.arc(cx, cy, 7.5, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.globalAlpha = 1;

    const metaStr = [analysis.dateLabel, medium.toUpperCase(), 'PAINTCRAFT'].filter(Boolean).join('  ·  ');
    ctx.fillStyle = darkFrame ? '#7b756c' : '#8a8076';
    ctx.font = `500 ${Math.round(width * 0.012)}px Inter, -apple-system, sans-serif`;
    ctx.fillText(metaStr, padX, height - Math.round(height * 0.048));

    return off.toDataURL('image/png');
  }

  function wrapCanvasText(ctx, text, x, y, maxW, lineH) {
    const words = text.split(/\s+/);
    let line = '';
    let currY = y;
    for (let i = 0; i < words.length; i++) {
      const test = line ? line + ' ' + words[i] : words[i];
      if (ctx.measureText(test).width > maxW && line) {
        ctx.fillText(line, x, currY);
        line = words[i];
        currY += lineH;
      } else {
        line = test;
      }
    }
    if (line) ctx.fillText(line, x, currY);
  }

  return {
    createPainter,
    renderSwatch,
    renderPorcelainWell,
    renderHorizonRibbon,
    renderStaticDataURL
  };
})();
