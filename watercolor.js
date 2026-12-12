/**
 * Diário de Pintura Emocional — Procedural Wet-on-Wet Watercolor Engine
 *
 * Uses Tyler Hobbs-inspired recursive polygon deformation, cold-press paper
 * grain compositing, multiply pigment blending, and 7 expressive brushstroke
 * choreographies animated progressively over ~5.5 seconds at 60fps.
 */

window.WatercolorEngine = (function () {
  'use strict';

  // Deterministic PRNG (Mulberry32) so "watch it paint again" replays identically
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
    return {
      r: (n >> 16) & 255,
      g: (n >> 8) & 255,
      b: n & 255
    };
  }

  function rgbaStr(rgb, alpha) {
    return `rgba(${rgb.r},${rgb.g},${rgb.b},${alpha.toFixed(4)})`;
  }

  function jitterColor(rgb, rng, spread) {
    const d = spread || 14;
    return {
      r: Math.max(0, Math.min(255, Math.round(rgb.r + gaussian(rng) * d))),
      g: Math.max(0, Math.min(255, Math.round(rgb.g + gaussian(rng) * d))),
      b: Math.max(0, Math.min(255, Math.round(rgb.b + gaussian(rng) * d)))
    };
  }

  /**
   * Generate procedural cold-press watercolor paper grain texture (cached per size)
   */
  const paperCache = new Map();

  function getPaperTexture(width, height) {
    const key = `${width}x${height}`;
    if (paperCache.has(key)) return paperCache.get(key);

    const off = document.createElement('canvas');
    off.width = width;
    off.height = height;
    const ctx = off.getContext('2d');

    // Warm archival rag paper base
    ctx.fillStyle = '#e7e2d5';
    ctx.fillRect(0, 0, width, height);

    // Subtle organic paper tooth via pixel noise + fiber streaks
    const imgData = ctx.getImageData(0, 0, width, height);
    const data = imgData.data;
    const rng = createRNG(90210);

    for (let i = 0; i < data.length; i += 4) {
      const grain = (rng() - 0.5) * 10;
      data[i] = Math.max(0, Math.min(255, data[i] + grain));
      data[i + 1] = Math.max(0, Math.min(255, data[i + 1] + grain * 0.96));
      data[i + 2] = Math.max(0, Math.min(255, data[i + 2] + grain * 0.88));
    }
    ctx.putImageData(imgData, 0, 0);

    // Delicate cold-press paper dimples & cotton fibers
    ctx.save();
    for (let i = 0; i < 420; i++) {
      const x = rng() * width;
      const y = rng() * height;
      const r = 4 + rng() * 22;
      ctx.fillStyle = rng() > 0.5 ? 'rgba(255,252,244,0.09)' : 'rgba(166,154,132,0.05)';
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.lineWidth = 0.6;
    for (let i = 0; i < 120; i++) {
      const x = rng() * width;
      const y = rng() * height;
      const len = 8 + rng() * 24;
      const ang = rng() * Math.PI * 2;
      ctx.strokeStyle = rng() > 0.5 ? 'rgba(255,253,248,0.12)' : 'rgba(148,136,118,0.06)';
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len);
      ctx.stroke();
    }

    // Soft gallery vignette on edges
    const vig = ctx.createRadialGradient(
      width * 0.5, height * 0.5, Math.min(width, height) * 0.32,
      width * 0.5, height * 0.5, Math.max(width, height) * 0.72
    );
    vig.addColorStop(0, 'rgba(255,252,245,0.08)');
    vig.addColorStop(1, 'rgba(130,118,98,0.09)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, width, height);
    ctx.restore();

    paperCache.set(key, off);
    return off;
  }

  /**
   * Recursive polygon deformation for organic feathered watercolor shapes
   */
  function createBasePolygon(cx, cy, rx, ry, sides, rng) {
    const pts = [];
    const n = sides || 9;
    const rot = rng() * Math.PI * 2;
    for (let i = 0; i < n; i++) {
      const a = rot + (i / n) * Math.PI * 2;
      const jitter = 0.78 + rng() * 0.44;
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
        const len = Math.hypot(dx, dy);
        // Perpendicular outward/inward jitter
        const nx = -dy / (len || 1);
        const ny = dx / (len || 1);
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

  function tracePolygon(ctx, pts) {
    if (!pts.length) return;
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length; i++) {
      ctx.lineTo(pts[i].x, pts[i].y);
    }
    ctx.closePath();
  }

  /**
   * Build the full timeline of watercolor operations for progressive animation
   */
  function buildPaintingPlan(analysis, width, height) {
    const rng = createRNG(analysis.seed || 2026);
    const emotions = analysis.emotions || [];
    const ops = [];

    // Helper to add a soft feathered wet-on-wet watercolor bloom
    function scheduleBloom(cx, cy, rx, ry, rgb, layers, baseAlpha, tStart, tDuration, edgeTint) {
      const basePoly = createBasePolygon(cx, cy, rx, ry, 8 + Math.floor(rng() * 4), rng);
      // Pre-deform a slightly different organic outline for each translucent glaze layer
      for (let i = 0; i < layers; i++) {
        const progress = i / Math.max(1, layers - 1);
        const poly = deformPolygon(basePoly, rng, 3, 0.28 + progress * 0.14);
        const layerRgb = jitterColor(rgb, rng, 10);
        const t = tStart + progress * tDuration;
        // Scale expands gently outward as wet water spreads on cold-press paper
        const expand = 0.62 + 0.44 * Math.pow(progress, 0.65);
        ops.push({
          time: t,
          type: 'wash',
          cx,
          cy,
          expand,
          poly,
          rgb: layerRgb,
          alpha: baseAlpha * (0.82 + rng() * 0.4),
          edgeRing: edgeTint && (i === layers - 1 || i === Math.floor(layers * 0.72))
        });
      }
    }

    // Helper: weeping vertical watercolor drip / ink tendril (like Candy's "Just Sad")
    function scheduleDrip(startX, startY, length, rgb, undertoneRgb, tStart, tDuration) {
      // Soft wet head pool where pigment concentrates before trickling
      const poolR = 8 + rng() * 14;
      scheduleBloom(startX, startY, poolR * 1.15, poolR * 0.95, rgb, 12, 0.032, tStart, tDuration * 0.45, true);

      const steps = 26 + Math.floor(rng() * 18);
      const path = [];
      let x = startX;
      let y = startY;
      let drift = (rng() - 0.5) * 0.7;

      for (let s = 0; s <= steps; s++) {
        const p = s / steps;
        // Gentle sinuous wobble downward as water follows paper fibers
        drift += (rng() - 0.5) * 0.45;
        drift *= 0.86;
        x += drift * 1.65;
        y = startY + p * length;
        const w = (1 - p * 0.62) * (1.8 + rng() * 1.1) + (p > 0.88 ? (p - 0.88) * 14 : 0);
        path.push({ x, y, w });
      }

      // Split into animated segments so the tendril visibly trickles downward
      for (let s = 1; s < path.length; s++) {
        const p = s / path.length;
        ops.push({
          time: tStart + 0.25 + p * tDuration,
          type: 'drip_seg',
          x1: path[s - 1].x,
          y1: path[s - 1].y,
          x2: path[s].x,
          y2: path[s].y,
          w: path[s].w,
          rgb: p > 0.7 ? undertoneRgb : rgb,
          alpha: 0.22 + (1 - p) * 0.16,
          isTip: s === path.length - 1
        });
      }
    }

    // Helper: energetic watercolor splatters & fine stippling (like Candy's "Nerves Before Showtime")
    function scheduleSplatter(cx, cy, radius, count, rgb, undertoneRgb, tStart, tDuration) {
      for (let i = 0; i < count; i++) {
        const p = i / Math.max(1, count - 1);
        const angle = rng() * Math.PI * 2;
        const dist = Math.pow(rng(), 0.72) * radius;
        const x = cx + Math.cos(angle) * dist;
        const y = cy + Math.sin(angle) * dist;
        const dotR = (0.7 + Math.pow(rng(), 2.4) * 5.2) * (1 - dist / (radius * 1.65));
        const col = rng() > 0.35 ? jitterColor(rgb, rng, 14) : jitterColor(undertoneRgb, rng, 12);
        ops.push({
          time: tStart + p * tDuration + rng() * 0.25,
          type: 'splatter_dot',
          x,
          y,
          r: Math.max(0.65, dotR),
          stretch: 1 + rng() * 0.75,
          angle: angle + (rng() - 0.5) * 0.5,
          rgb: col,
          alpha: 0.14 + rng() * 0.36
        });
      }
    }

    // Helper: organic curved wet-watercolor brush wash (soft bleeding ribbon)
    function scheduleSweep(x0, y0, x1, y1, rgb, undertoneRgb, thickness, tStart, tDuration) {
      const cx1 = (x0 + x1) * 0.5 + (rng() - 0.5) * width * 0.28;
      const cy1 = (y0 + y1) * 0.5 + (rng() - 0.5) * height * 0.34;
      const steps = 18;

      for (let s = 0; s <= steps; s++) {
        const t = s / steps;
        const px = (1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * cx1 + t * t * x1;
        const py = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * cy1 + t * t * y1;
        const pressure = Math.pow(Math.sin(Math.max(0.06, Math.min(0.94, t)) * Math.PI), 0.7);
        const r = Math.max(7, thickness * (0.45 + pressure * 0.72));
        const col = s % 3 === 0 ? jitterColor(undertoneRgb, rng, 10) : jitterColor(rgb, rng, 10);
        scheduleBloom(
          px + (rng() - 0.5) * 6,
          py + (rng() - 0.5) * 6,
          r * (1.1 + rng() * 0.35),
          r * (0.75 + rng() * 0.35),
          col,
          6,
          0.024 + pressure * 0.012,
          tStart + t * tDuration,
          0.32,
          s % 4 === 0
        );
      }
    }

    // Helper: textured dry-brush drag (frustration / friction)
    function scheduleDrybrush(x0, y0, x1, y1, rgb, undertoneRgb, tStart, tDuration) {
      const steps = 22;
      const bend = (rng() - 0.5) * 48;
      for (let s = 1; s <= steps; s++) {
        const t0 = (s - 1) / steps;
        const t1 = s / steps;
        const ax = x0 + (x1 - x0) * t0;
        const ay = y0 + (y1 - y0) * t0 + Math.sin(t0 * Math.PI) * bend;
        const bx = x0 + (x1 - x0) * t1;
        const by = y0 + (y1 - y0) * t1 + Math.sin(t1 * Math.PI) * bend;
        ops.push({
          time: tStart + t1 * tDuration,
          type: 'drybrush_seg',
          ax, ay, bx, by,
          rgb: rng() > 0.4 ? rgb : undertoneRgb,
          alpha: 0.09 + rng() * 0.14,
          seed: Math.floor(rng() * 100000)
        });
      }
    }

    // Place focal anchors organically using golden-ratio-ish balanced spacing
    const anchorCount = Math.max(3, emotions.length * 2);
    const anchors = [];
    for (let i = 0; i < anchorCount; i++) {
      const colFrac = (i + 0.5) / anchorCount;
      const ax = width * (0.14 + colFrac * 0.72) + (rng() - 0.5) * width * 0.14;
      const ay = height * (0.24 + rng() * 0.52);
      anchors.push({ x: ax, y: ay });
    }
    // Shuffle anchors deterministically
    for (let i = anchors.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [anchors[i], anchors[j]] = [anchors[j], anchors[i]];
    }

    // Stage 0: Subtle ambient wet-paper underwash driven by the top 2 emotions
    emotions.slice(0, 2).forEach((emo, idx) => {
      const rgb = hexToRgb(emo.color);
      const cx = width * (idx === 0 ? 0.34 + rng() * 0.18 : 0.58 + rng() * 0.22);
      const cy = height * (0.36 + rng() * 0.28);
      scheduleBloom(
        cx, cy,
        width * (0.28 + emo.weight * 0.18),
        height * (0.30 + emo.weight * 0.18),
        rgb,
        14,
        0.014,
        idx * 0.25,
        1.4,
        false
      );
    });

    // Stage 1 & 2: Choreograph every detected emotion according to its weight & brushstroke style
    emotions.forEach((emo, idx) => {
      const rgb = hexToRgb(emo.color);
      const undertoneRgb = hexToRgb(emo.undertone || emo.color);
      const weight = Math.max(0.14, emo.weight || 0.25);
      const tOffset = 0.35 + idx * 0.62;
      const anchor = anchors[idx % anchors.length];
      const anchor2 = anchors[(idx + emotions.length) % anchors.length];

      // Every emotion lays down lush wet-on-wet core pigment blooms
      const bloomCount = Math.max(2, Math.round(2 + weight * 5));
      for (let b = 0; b < bloomCount; b++) {
        const useA = b % 2 === 0 ? anchor : anchor2;
        const bx = Math.max(width * 0.08, Math.min(width * 0.92, useA.x + (rng() - 0.5) * width * 0.34));
        const by = Math.max(height * 0.12, Math.min(height * 0.86, useA.y + (rng() - 0.5) * height * 0.34));
        const radiusBase = Math.min(width, height) * (0.11 + weight * 0.17) * (0.65 + rng() * 0.65);
        const layers = Math.round(18 + weight * 22);
        const alpha = 0.017 + weight * 0.015;
        scheduleBloom(
          bx, by,
          radiusBase * (0.85 + rng() * 0.35),
          radiusBase * (0.78 + rng() * 0.35),
          b === 0 ? rgb : jitterColor(b % 2 ? rgb : undertoneRgb, rng, 12),
          layers,
          alpha,
          tOffset + b * 0.34,
          1.45 + rng() * 0.7,
          true
        );
      }

      // Expressive signature brushwork per emotion stroke style
      const stroke = emo.stroke || 'bloom';

      if (stroke === 'drip') {
        // Weeping tendrils trickling gently down from upper pigment pools (Candy's "Just Sad")
        const dripCount = Math.max(5, Math.round(5 + weight * 14));
        for (let d = 0; d < dripCount; d++) {
          const dx = width * (0.08 + rng() * 0.84);
          const dy = height * (0.10 + rng() * 0.38);
          const len = height * (0.22 + rng() * 0.44) * (0.75 + weight * 0.55);
          scheduleDrip(dx, dy, len, rgb, undertoneRgb, tOffset + 0.5 + rng() * 1.4, 1.5 + rng() * 1.1);
        }
      } else if (stroke === 'splatter') {
        // Fine energetic flecks & radiant spray (Candy's "Nerves Before Showtime")
        const burstCount = Math.max(2, Math.round(2 + weight * 3));
        for (let b = 0; b < burstCount; b++) {
          const sx = width * (0.15 + rng() * 0.70);
          const sy = height * (0.16 + rng() * 0.68);
          const rad = Math.min(width, height) * (0.24 + weight * 0.25);
          const dots = Math.round(55 + weight * 120);
          scheduleSplatter(sx, sy, rad, dots, rgb, undertoneRgb, tOffset + 0.6 + b * 0.55, 1.8);
        }
      } else if (stroke === 'sweep') {
        // Confident curved calligraphic ribbons
        const sweepCount = Math.max(2, Math.round(2 + weight * 4));
        for (let s = 0; s < sweepCount; s++) {
          const x0 = width * (0.10 + rng() * 0.45);
          const y0 = height * (0.20 + rng() * 0.62);
          const x1 = x0 + width * (0.22 + rng() * 0.36) * (rng() > 0.2 ? 1 : -1);
          const y1 = y0 + (rng() - 0.5) * height * 0.45;
          scheduleSweep(
            x0, y0,
            Math.max(width * 0.08, Math.min(width * 0.92, x1)),
            Math.max(height * 0.12, Math.min(height * 0.88, y1)),
            rgb, undertoneRgb,
            16 + weight * 22,
            tOffset + 0.45 + s * 0.48,
            1.35
          );
        }
        // Subtle companion fine specks for texture
        scheduleSplatter(anchor.x, anchor.y, Math.min(width, height) * 0.28, 30, rgb, undertoneRgb, tOffset + 1.2, 1.4);
      } else if (stroke === 'mist') {
        // Horizontal translucent atmospheric layers
        const veilCount = Math.max(2, Math.round(2 + weight * 4));
        for (let v = 0; v < veilCount; v++) {
          const vx = width * (0.18 + rng() * 0.64);
          const vy = height * (0.18 + rng() * 0.64);
          scheduleBloom(
            vx, vy,
            width * (0.22 + rng() * 0.22),
            height * (0.09 + rng() * 0.11),
            jitterColor(rgb, rng, 10),
            16,
            0.015,
            tOffset + 0.35 + v * 0.42,
            1.6,
            false
          );
        }
      } else if (stroke === 'drybrush') {
        // High-friction broken bristle strokes + sharp specks
        const dragCount = Math.max(3, Math.round(3 + weight * 5));
        for (let d = 0; d < dragCount; d++) {
          const x0 = width * (0.12 + rng() * 0.5);
          const y0 = height * (0.18 + rng() * 0.64);
          const x1 = x0 + width * (0.2 + rng() * 0.32);
          const y1 = y0 + (rng() - 0.5) * height * 0.34;
          scheduleDrybrush(x0, y0, Math.min(width * 0.92, x1), y1, rgb, undertoneRgb, tOffset + 0.5 + d * 0.35, 1.0);
        }
        scheduleSplatter(anchor.x, anchor.y, Math.min(width, height) * 0.32, 48, undertoneRgb, rgb, tOffset + 0.9, 1.3);
      } else if (stroke === 'petal') {
        // Luminous warm blossom halos & soft drifting flecks
        const petalClusters = Math.max(3, Math.round(3 + weight * 5));
        for (let p = 0; p < petalClusters; p++) {
          const px = width * (0.14 + rng() * 0.72);
          const py = height * (0.16 + rng() * 0.68);
          const pr = Math.min(width, height) * (0.07 + rng() * 0.09);
          scheduleBloom(px, py, pr, pr * (0.85 + rng() * 0.3), rgb, 20, 0.024, tOffset + 0.4 + p * 0.34, 1.3, true);
        }
        scheduleSplatter(anchor.x, anchor.y, Math.min(width, height) * 0.36, 42, rgb, undertoneRgb, tOffset + 1.1, 1.6);
      } else {
        // Rich 'bloom' default: layered radiant core + delicate pigment mist specks
        scheduleSplatter(anchor.x, anchor.y, Math.min(width, height) * 0.34, 46, rgb, undertoneRgb, tOffset + 1.0, 1.6);
      }
    });

    // Stage 3: Final organic pigment granulation & warm unifying dust
    const primaryRgb = hexToRgb(emotions[0]?.color || '#6c7a96');
    const secondaryRgb = hexToRgb(emotions[1]?.color || emotions[0]?.undertone || '#8c7a6b');
    scheduleSplatter(width * 0.5, height * 0.5, Math.max(width, height) * 0.52, 65, primaryRgb, secondaryRgb, 3.0, 1.9);

    ops.sort((a, b) => a.time - b.time);
    const totalDuration = Math.max(4.6, (ops[ops.length - 1]?.time || 4.8) + 0.35);

    return { ops, totalDuration };
  }

  function executeOp(ctx, op) {
    ctx.save();

    if (op.type === 'wash') {
      ctx.globalCompositeOperation = 'multiply';
      // Scale around bloom center for organic outward bleed
      ctx.translate(op.cx, op.cy);
      ctx.scale(op.expand, op.expand);
      ctx.translate(-op.cx, -op.cy);

      tracePolygon(ctx, op.poly);
      ctx.fillStyle = rgbaStr(op.rgb, op.alpha);
      ctx.fill();

      // Subtle darker wet-edge pigment ring ("cauliflower" pooling)
      if (op.edgeRing) {
        ctx.strokeStyle = rgbaStr(op.rgb, op.alpha * 1.45);
        ctx.lineWidth = 1.25;
        ctx.stroke();
      }
    } else if (op.type === 'drip_seg') {
      ctx.globalCompositeOperation = 'multiply';
      ctx.lineCap = 'round';
      ctx.strokeStyle = rgbaStr(op.rgb, op.alpha);
      ctx.lineWidth = op.w;
      ctx.beginPath();
      ctx.moveTo(op.x1, op.y1);
      ctx.lineTo(op.x2, op.y2);
      ctx.stroke();

      // Tiny wet halo around the tendril
      ctx.strokeStyle = rgbaStr(op.rgb, op.alpha * 0.25);
      ctx.lineWidth = op.w * 2.8;
      ctx.stroke();

      // Pooled droplet bead at bottom tip
      if (op.isTip) {
        ctx.fillStyle = rgbaStr(op.rgb, op.alpha * 0.85);
        ctx.beginPath();
        ctx.arc(op.x2, op.y2, op.w * 1.35, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (op.type === 'splatter_dot') {
      ctx.globalCompositeOperation = 'multiply';
      ctx.translate(op.x, op.y);
      ctx.rotate(op.angle);
      ctx.scale(op.stretch, 1);
      ctx.fillStyle = rgbaStr(op.rgb, op.alpha);
      ctx.beginPath();
      ctx.arc(0, 0, op.r, 0, Math.PI * 2);
      ctx.fill();
    } else if (op.type === 'sweep_seg') {
      ctx.globalCompositeOperation = 'multiply';
      ctx.lineCap = 'round';
      const rng = createRNG(op.seed);
      const dx = op.b.x - op.a.x;
      const dy = op.b.y - op.a.y;
      const len = Math.hypot(dx, dy) || 1;
      const nx = -dy / len;
      const ny = dx / len;

      // Soft outer water wash
      ctx.strokeStyle = rgbaStr(op.rgb, op.alpha * 0.48);
      ctx.lineWidth = op.thickness * 1.35;
      ctx.beginPath();
      ctx.moveTo(op.a.x, op.a.y);
      ctx.lineTo(op.b.x, op.b.y);
      ctx.stroke();

      // Individual wet bristle strands
      for (let i = 0; i < op.bristles; i++) {
        const offset = ((i / (op.bristles - 1)) - 0.5) * op.thickness;
        const j = (rng() - 0.5) * 3;
        ctx.strokeStyle = rgbaStr(op.rgb, op.alpha * (0.65 + rng() * 0.7));
        ctx.lineWidth = 0.9 + rng() * 1.8;
        ctx.beginPath();
        ctx.moveTo(op.a.x + nx * (offset + j), op.a.y + ny * (offset + j));
        ctx.lineTo(op.b.x + nx * (offset + j), op.b.y + ny * (offset + j));
        ctx.stroke();
      }
    } else if (op.type === 'drybrush_seg') {
      ctx.globalCompositeOperation = 'multiply';
      ctx.lineCap = 'round';
      const rng = createRNG(op.seed);
      for (let i = 0; i < 8; i++) {
        if (rng() < 0.25) continue; // broken dry-brush tooth gap
        const oy = (rng() - 0.5) * 16;
        const ox = (rng() - 0.5) * 8;
        ctx.strokeStyle = rgbaStr(op.rgb, op.alpha * (0.5 + rng() * 0.7));
        ctx.lineWidth = 0.7 + rng() * 1.9;
        ctx.beginPath();
        ctx.moveTo(op.ax + ox, op.ay + oy);
        ctx.lineTo(op.bx + ox, op.by + oy);
        ctx.stroke();
      }
    }

    ctx.restore();
  }

  /**
   * Animated controller for the main painting canvas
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
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const cssW = canvas.clientWidth || 560;
      const cssH = canvas.clientHeight || 350;
      const width = Math.round(cssW * dpr);
      const height = Math.round(cssH * dpr);

      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }

      const ctx = canvas.getContext('2d');
      ctx.setTransform(1, 0, 0, 1, 0, 0);

      // Lay down archival cold-press paper first
      const paper = getPaperTexture(width, height);
      ctx.drawImage(paper, 0, 0);

      const plan = buildPaintingPlan(analysis, width, height);

      // Instant render mode (e.g. restoring a saved day thumbnail or prefers-reduced-motion)
      if (opts.instant) {
        for (let i = 0; i < plan.ops.length; i++) {
          executeOp(ctx, plan.ops[i]);
        }
        // Subtle final paper tooth glaze so pigment feels embedded in fiber
        ctx.save();
        ctx.globalAlpha = 0.14;
        ctx.drawImage(paper, 0, 0);
        ctx.restore();
        if (opts.onComplete) opts.onComplete();
        return;
      }

      const startTs = performance.now();
      let cursor = 0;

      function tick(now) {
        const elapsed = (now - startTs) / 1000;

        while (cursor < plan.ops.length && plan.ops[cursor].time <= elapsed) {
          executeOp(ctx, plan.ops[cursor]);
          cursor++;
        }

        if (opts.onProgress) {
          opts.onProgress(Math.min(1, elapsed / plan.totalDuration));
        }

        if (cursor < plan.ops.length) {
          rafId = requestAnimationFrame(tick);
        } else {
          // Gentle final paper fiber integration pass
          ctx.save();
          ctx.globalAlpha = 0.14;
          ctx.drawImage(paper, 0, 0);
          ctx.restore();
          rafId = null;
          if (opts.onComplete) opts.onComplete();
        }
      }

      rafId = requestAnimationFrame(tick);
    }

    return { paint, stop };
  }

  /**
   * Render a tiny hand-painted organic watercolor dab for each emotion in "O QUE EU OUVI"
   */
  function renderSwatch(canvas, colorHex, undertoneHex, seed) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const size = 40;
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
    const basePoly = createBasePolygon(cx, cy, 11.5, 10.5, 8, rng);

    ctx.globalCompositeOperation = 'multiply';
    for (let i = 0; i < 18; i++) {
      const poly = deformPolygon(basePoly, rng, 3, 0.24);
      const col = i % 3 === 0 ? jitterColor(under, rng, 8) : jitterColor(rgb, rng, 8);
      tracePolygon(ctx, poly);
      ctx.fillStyle = rgbaStr(col, 0.085 + rng() * 0.045);
      ctx.fill();
      if (i === 17) {
        ctx.strokeStyle = rgbaStr(under, 0.22);
        ctx.lineWidth = 0.8;
        ctx.stroke();
      }
    }
    // 2 tiny pigment specks near the dab
    for (let s = 0; s < 3; s++) {
      const a = rng() * Math.PI * 2;
      const dist = 12 + rng() * 4.5;
      ctx.fillStyle = rgbaStr(rgb, 0.28 + rng() * 0.22);
      ctx.beginPath();
      ctx.arc(cx + Math.cos(a) * dist, cy + Math.sin(a) * dist, 0.8 + rng() * 1.1, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  /**
   * Render a crisp high-res painting snapshot directly to a PNG data URL (for gallery thumbnails or download)
   */
  function renderStaticDataURL(analysis, width, height, withFrame) {
    const off = document.createElement('canvas');
    off.width = width;
    off.height = height;
    const ctx = off.getContext('2d');

    if (!withFrame) {
      const paper = getPaperTexture(width, height);
      ctx.drawImage(paper, 0, 0);
      const plan = buildPaintingPlan(analysis, width, height);
      for (let i = 0; i < plan.ops.length; i++) executeOp(ctx, plan.ops[i]);
      ctx.save();
      ctx.globalAlpha = 0.14;
      ctx.drawImage(paper, 0, 0);
      ctx.restore();
      return off.toDataURL('image/png');
    }

    // Museum-framed archival print card with title, subtitle & date
    const padX = Math.round(width * 0.08);
    const padTop = Math.round(height * 0.08);
    const artW = width - padX * 2;
    const artH = Math.round(artW * 0.62);

    ctx.fillStyle = '#e7e2d5';
    ctx.fillRect(0, 0, width, height);

    // Paint artwork onto sub-canvas
    const artCanvas = document.createElement('canvas');
    artCanvas.width = artW;
    artCanvas.height = artH;
    const artCtx = artCanvas.getContext('2d');
    const paper = getPaperTexture(artW, artH);
    artCtx.drawImage(paper, 0, 0);
    const plan = buildPaintingPlan(analysis, artW, artH);
    for (let i = 0; i < plan.ops.length; i++) executeOp(artCtx, plan.ops[i]);
    artCtx.save();
    artCtx.globalAlpha = 0.14;
    artCtx.drawImage(paper, 0, 0);
    artCtx.restore();

    // Soft drop shadow behind framed artwork
    ctx.save();
    ctx.shadowColor = 'rgba(58, 50, 42, 0.16)';
    ctx.shadowBlur = 32;
    ctx.shadowOffsetY = 12;
    ctx.drawImage(artCanvas, padX, padTop);
    ctx.restore();

    // Title & poetic description
    const textY = padTop + artH + Math.round(height * 0.07);
    ctx.fillStyle = '#2d2825';
    ctx.font = `italic 400 ${Math.round(width * 0.036)}px Georgia, "Newsreader", serif`;
    ctx.fillText(analysis.title || '', padX, textY);

    ctx.fillStyle = '#5d554d';
    ctx.font = `italic 400 ${Math.round(width * 0.017)}px Georgia, "Newsreader", serif`;
    wrapCanvasText(ctx, analysis.description || '', padX, textY + Math.round(height * 0.042), artW, Math.round(height * 0.032));

    // Tiny pigment dots bottom-right
    const emos = analysis.emotions || [];
    emos.forEach((e, idx) => {
      const cx = width - padX - (emos.length - 1 - idx) * 26;
      const cy = height - Math.round(height * 0.055);
      ctx.fillStyle = e.color;
      ctx.globalAlpha = 0.8;
      ctx.beginPath();
      ctx.arc(cx, cy, 7, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.globalAlpha = 1;

    if (analysis.dateLabel) {
      ctx.fillStyle = '#8a8076';
      ctx.font = `italic 400 ${Math.round(width * 0.015)}px Georgia, serif`;
      ctx.fillText(analysis.dateLabel, padX, height - Math.round(height * 0.05));
    }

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
    renderStaticDataURL
  };
})();
