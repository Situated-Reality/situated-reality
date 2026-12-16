/* ==========================================================================
   Situated Reality World — Theme-Aware, Pointer-Reactive 2.5D Spatial Canvas
   Morphs cleanly between Smart Glasses -> Spatial Headset -> SiR Eye Emblem.
   ========================================================================== */

const canvas = document.querySelector('[data-research-world]');
const world = document.querySelector('[data-research-cinematic]');

if (canvas && world && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  try {
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) throw new Error('Canvas 2D is unavailable');

    const getPalette = () => {
      const dark = document.documentElement.dataset.theme === 'dark';
      return dark
        ? {
            bg0: '#103247',
            bg1: '#071824',
            bg2: '#030a12',
            grid: 'rgba(96, 230, 220, 0.14)',
            tether: 'rgba(96, 230, 220, 0.28)',
            navy: '#1a3f6e',
            cyan: '#46d3d6',
            cyan2: '#7be7e4',
            green: '#55be56',
            amber: '#f6a723',
            white: '#f8ffff',
            eyeBg: '#e2f2ee',
            glass: 'rgba(85, 190, 118, 0.68)',
            glassAlt: 'rgba(70, 211, 214, 0.45)',
            tileStroke: 'rgba(255, 255, 255, 0.28)',
          }
        : {
            bg0: '#f7fbfa',
            bg1: '#e6f1ef',
            bg2: '#d8e9e6',
            grid: 'rgba(20, 48, 85, 0.09)',
            tether: 'rgba(0, 143, 134, 0.26)',
            navy: '#17345c',
            cyan: '#00a89c',
            cyan2: '#3cc7ce',
            green: '#49a84f',
            amber: '#ef9612',
            white: '#ffffff',
            eyeBg: '#ffffff',
            glass: 'rgba(73, 168, 79, 0.56)',
            glassAlt: 'rgba(0, 168, 156, 0.42)',
            tileStroke: 'rgba(23, 52, 92, 0.22)',
          };
    };

    let P = getPalette();
    addEventListener('sir:themechange', () => {
      P = getPalette();
    });

    const clamp = (n) => Math.max(0, Math.min(1, n));
    const mix = (a, b, t) => a + (b - a) * t;
    const smooth = (t) => {
      t = clamp(t);
      return t * t * (3 - 2 * t);
    };
    const ease = (a, b, t) => smooth((t - a) / (b - a));

    const buildGroups = () => {
      const glasses = [
        { shape: 'pill', x: -8, y: -92, w: 260, h: 14, fill: 'navy', rot: -0.56, depth: 0.7 },
        { shape: 'pill', x: 232, y: -82, w: 250, h: 14, fill: 'navy', rot: -0.52, depth: 0.7 },
        { shape: 'pill', x: 0, y: 4, w: 80, h: 14, fill: 'navy', depth: 1.0 },
        { shape: 'ellipse', x: -122, y: 6, w: 214, h: 142, fill: 'glass', stroke: 'navy', sw: 13, rot: 0.02, depth: 1.0 },
        { shape: 'ellipse', x: 112, y: 10, w: 206, h: 146, fill: 'glassAlt', stroke: 'navy', sw: 13, rot: 0.03, depth: 1.0 },
        { shape: 'tile', x: -244, y: -92, w: 98, h: 62, fill: 'cyan', depth: 1.5, tether: true },
        { shape: 'tile', x: -58, y: 116, w: 82, h: 64, fill: 'cyan2', depth: 1.6, tether: true },
        { shape: 'tile', x: 18, y: -38, w: 54, h: 52, fill: 'amber', depth: 1.4, tether: true },
        { shape: 'tile', x: 132, y: -92, w: 88, h: 62, fill: 'amber', depth: 1.6, tether: true },
        { shape: 'tile', x: 74, y: 116, w: 76, h: 62, fill: 'amber', depth: 1.5, tether: true },
        { shape: 'tile', x: 206, y: 110, w: 92, h: 64, fill: 'amber', depth: 1.7, tether: true },
      ];

      const headset = [
        { shape: 'arc', x: 0, y: -14, w: 380, h: 260, fill: 'cyan', sw: 30, depth: 0.85 },
        { shape: 'pill', x: 0, y: 2, w: 450, h: 202, fill: 'navy', depth: 1.0 },
        { shape: 'pill', x: 0, y: 4, w: 408, h: 150, fill: 'glass', stroke: 'cyan2', sw: 5, depth: 1.1 },
        { shape: 'pill', x: -242, y: 4, w: 82, h: 58, fill: 'navy', depth: 0.9 },
        { shape: 'pill', x: 242, y: 4, w: 82, h: 58, fill: 'navy', depth: 0.9 },
        { shape: 'tile', x: -138, y: -34, w: 98, h: 62, fill: 'cyan', depth: 1.55, tether: true },
        { shape: 'tile', x: -116, y: 38, w: 82, h: 64, fill: 'cyan2', depth: 1.65, tether: true },
        { shape: 'tile', x: 145, y: -34, w: 40, h: 34, fill: 'amber', depth: 1.5, tether: true },
        { shape: 'tile', x: 191, y: -34, w: 40, h: 34, fill: 'amber', depth: 1.6, tether: true },
        { shape: 'tile', x: 145, y: 14, w: 40, h: 34, fill: 'amber', depth: 1.5, tether: true },
        { shape: 'tile', x: 191, y: 14, w: 40, h: 34, fill: 'amber', depth: 1.6, tether: true },
        { shape: 'line', x: 0, y: 58, w: 320, h: 0, fill: 'tether', sw: 4, depth: 1.2 },
      ];

      const logo = [
        { shape: 'dome', x: 0, y: -45, w: 430, h: 190, fill: 'cyan', depth: 0.95 },
        { shape: 'eyeFill', x: 0, y: 20, w: 430, h: 154, fill: 'eyeBg', depth: 1.0 },
        { shape: 'circle', x: 0, y: 18, w: 142, h: 142, fill: 'green', depth: 1.25 },
        { shape: 'circle', x: -10, y: 18, w: 62, h: 62, fill: 'navy', depth: 1.35 },
        { shape: 'circle', x: -32, y: -8, w: 24, h: 24, fill: 'white', depth: 1.45 },
        { shape: 'eye', x: 0, y: 20, w: 430, h: 154, fill: 'navy', sw: 15, depth: 1.05 },
        { shape: 'tile', x: -187, y: 0, w: 98, h: 62, fill: 'cyan', depth: 1.6, tether: true },
        { shape: 'tile', x: -174, y: 68, w: 82, h: 64, fill: 'cyan2', depth: 1.7, tether: true },
        { shape: 'tile', x: 170, y: -24, w: 38, h: 34, fill: 'amber', depth: 1.55, tether: true },
        { shape: 'tile', x: 216, y: -24, w: 38, h: 34, fill: 'amber', depth: 1.65, tether: true },
        { shape: 'tile', x: 170, y: 24, w: 38, h: 34, fill: 'amber', depth: 1.55, tether: true },
        { shape: 'tile', x: 216, y: 24, w: 38, h: 34, fill: 'amber', depth: 1.65, tether: true },
      ];

      const prepare = (items, offset) =>
        items.map((item, index) => {
          const angle = (index * 2.399 + offset) % 6.283;
          const radius = 250 + (index % 4) * 46;
          return {
            ...item,
            sx: Math.cos(angle) * radius,
            sy: Math.sin(angle) * radius * 0.72,
            srot: (index % 2 ? 1 : -1) * (0.35 + (index % 3) * 0.18),
            delay: (index % 6) / 6,
            phase: index * 0.73,
          };
        });

      return [prepare(glasses, 0.3), prepare(headset, 2.2), prepare(logo, 4.1)];
    };

    const groups = buildGroups();

    const rounded = (x, y, w, h, r) => {
      r = Math.min(r, w / 2, h / 2);
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.arcTo(x + w, y, x + w, y + h, r);
      ctx.arcTo(x + w, y + h, x, y + h, r);
      ctx.arcTo(x, y + h, x, y, r);
      ctx.arcTo(x, y, x + w, y, r);
      ctx.closePath();
    };

    const drawShape = (item) => {
      const w = item.w;
      const h = item.h;
      const sw = item.sw || 0;
      const fill = P[item.fill] || P.white;
      const stroke = P[item.stroke] || fill;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.fillStyle = fill;
      ctx.strokeStyle = stroke;
      ctx.lineWidth = sw;

      if (item.shape === 'pill' || item.shape === 'tile') {
        rounded(-w / 2, -h / 2, w, h, item.shape === 'pill' ? h / 2 : Math.min(11, h * 0.24));
        ctx.fill();
        if (item.shape === 'tile') {
          ctx.strokeStyle = P.tileStroke;
          ctx.lineWidth = 2;
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(-w * 0.28, 0);
          ctx.lineTo(w * 0.28, 0);
          ctx.stroke();
        }
      } else if (item.shape === 'ellipse' || item.shape === 'circle') {
        ctx.beginPath();
        ctx.ellipse(0, 0, w / 2, h / 2, 0, 0, Math.PI * 2);
        ctx.fill();
        if (sw) ctx.stroke();
      } else if (item.shape === 'line') {
        ctx.beginPath();
        ctx.moveTo(-w / 2, 0);
        ctx.lineTo(w / 2, 0);
        ctx.strokeStyle = fill;
        ctx.lineWidth = sw;
        ctx.stroke();
      } else if (item.shape === 'arc') {
        ctx.beginPath();
        ctx.moveTo(-w / 2, h * 0.2);
        ctx.bezierCurveTo(-w * 0.4, -h * 0.48, w * 0.4, -h * 0.48, w / 2, h * 0.2);
        ctx.strokeStyle = fill;
        ctx.lineWidth = sw;
        ctx.stroke();
      } else if (item.shape === 'dome') {
        ctx.beginPath();
        ctx.moveTo(-w / 2, h * 0.28);
        ctx.bezierCurveTo(-w * 0.38, -h * 0.52, w * 0.38, -h * 0.52, w / 2, h * 0.28);
        ctx.lineTo(-w / 2, h * 0.28);
        ctx.closePath();
        ctx.fill();
      } else if (item.shape === 'eyeFill') {
        ctx.beginPath();
        ctx.moveTo(-w / 2, 0);
        ctx.bezierCurveTo(-w * 0.28, -h * 0.55, w * 0.28, -h * 0.55, w / 2, 0);
        ctx.bezierCurveTo(w * 0.28, h * 0.55, -w * 0.28, h * 0.55, -w / 2, 0);
        ctx.closePath();
        ctx.fill();
      } else if (item.shape === 'eye') {
        ctx.beginPath();
        ctx.moveTo(-w / 2, 0);
        ctx.bezierCurveTo(-w * 0.28, -h * 0.55, w * 0.28, -h * 0.55, w / 2, 0);
        ctx.bezierCurveTo(w * 0.28, h * 0.55, -w * 0.28, h * 0.55, -w / 2, 0);
        ctx.strokeStyle = fill;
        ctx.lineWidth = sw;
        ctx.stroke();
      }
    };

    let width = 0;
    let height = 0;
    let dpr = 1;
    let progress = 0;
    let active = true;
    let targetPx = 0;
    let targetPy = 0;
    let px = 0;
    let py = 0;

    if (matchMedia('(pointer: fine)').matches) {
      addEventListener(
        'pointermove',
        (event) => {
          targetPx = (event.clientX / Math.max(1, innerWidth) - 0.5) * 2;
          targetPy = (event.clientY / Math.max(1, innerHeight) - 0.5) * 2;
        },
        { passive: true }
      );
    }

    const drawGroup = (items, weight, cx, cy, scale, time) => {
      if (weight <= 0.005) return;
      // Draw subtle spatial tether lines from center to orbiting UI tiles
      ctx.save();
      ctx.strokeStyle = P.tether;
      ctx.lineWidth = 1.25;
      ctx.setLineDash([4, 6]);
      items.forEach((item) => {
        if (!item.tether) return;
        const local = smooth(clamp((weight - item.delay * 0.1) / (1 - item.delay * 0.1)));
        if (local <= 0.02) return;
        const floatY = Math.sin(time * 0.0014 + item.phase) * 5;
        const x = mix(item.sx, item.x, local) + px * 20 * item.depth;
        const y = mix(item.sy, item.y, local) + py * 14 * item.depth + floatY;
        ctx.globalAlpha = smooth(local) * 0.65;
        ctx.beginPath();
        ctx.moveTo(cx + px * 10, cy + py * 8);
        ctx.lineTo(cx + x * scale, cy + y * scale);
        ctx.stroke();
      });
      ctx.restore();

      items.forEach((item) => {
        const local = smooth(clamp((weight - item.delay * 0.1) / (1 - item.delay * 0.1)));
        if (local <= 0.005) return;
        const floatY = item.tether ? Math.sin(time * 0.0014 + item.phase) * 5 : 0;
        const x = mix(item.sx, item.x, local) + px * 20 * (item.depth || 1);
        const y = mix(item.sy, item.y, local) + py * 14 * (item.depth || 1) + floatY;
        const rot = mix(item.srot, item.rot || 0, local);
        const size = 0.58 + 0.42 * local;
        ctx.save();
        ctx.globalAlpha = smooth(local);
        ctx.translate(cx + x * scale, cy + y * scale);
        ctx.rotate(rot);
        ctx.scale(scale * size, scale * size);
        drawShape(item);
        ctx.restore();
      });
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(1, Math.round(rect.width));
      height = Math.max(1, Math.round(rect.height));
      dpr = Math.min(devicePixelRatio || 1, 1.8);
      const rw = Math.round(width * dpr);
      const rh = Math.round(height * dpr);
      if (canvas.width !== rw || canvas.height !== rh) {
        canvas.width = rw;
        canvas.height = rh;
      }
    };

    const updateScroll = () => {
      const r = world.getBoundingClientRect();
      const travel = Math.max(1, world.offsetHeight - innerHeight);
      progress = clamp(-r.top / travel);
      active = r.bottom > 0 && r.top < innerHeight;
    };

    const render = (time = 0) => {
      requestAnimationFrame(render);
      if (!active) return;
      resize();
      px += (targetPx - px) * 0.06;
      py += (targetPy - py) * 0.06;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const gradient = ctx.createRadialGradient(
        width * 0.28 + px * 24,
        height * 0.46 + py * 18,
        10,
        width * 0.28,
        height * 0.46,
        Math.max(width, height) * 0.72
      );
      gradient.addColorStop(0, P.bg0);
      gradient.addColorStop(0.5, P.bg1);
      gradient.addColorStop(1, P.bg2);
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, width, height);

      // Subtle architectural coordinate grid
      ctx.save();
      ctx.strokeStyle = P.grid;
      ctx.lineWidth = 1;
      const step = 64;
      const ox = (px * 10) % step;
      const oy = (py * 10) % step;
      for (let x = ox; x < width; x += step) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
      }
      for (let y = oy; y < height; y += step) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }
      ctx.restore();

      const mobile = width <= 960;
      const cx = width * (mobile ? 0.5 : 0.29);
      const cy = height * (mobile ? 0.34 : 0.47);
      const scale = Math.min(width * (mobile ? 0.00125 : 0.00084), height * 0.00152);

      // Subtle circular spatial reticle behind emblem
      ctx.save();
      ctx.strokeStyle = P.grid;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(cx, cy, 225 * scale, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([6, 8]);
      ctx.beginPath();
      ctx.arc(cx, cy, 285 * scale, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      const w0 = 1 - ease(0.17, 0.37, progress);
      const w1 = ease(0.14, 0.35, progress) * (1 - ease(0.53, 0.73, progress));
      const w2 = ease(0.5, 0.74, progress);

      drawGroup(groups[0], w0, cx, cy, scale, time);
      drawGroup(groups[1], w1, cx, cy, scale, time);
      drawGroup(groups[2], w2, cx, cy, scale, time);
    };

    addEventListener('scroll', updateScroll, { passive: true });
    addEventListener('resize', resize, { passive: true });
    updateScroll();
    resize();
    render();
  } catch (error) {
    canvas.classList.add('is-unavailable');
    console.warn('Research world fallback active.', error);
  }
}
