// จุดข้อมูลที่กระจายอยู่ในห้องมืด แล้วรวมกันเป็นภาพเมื่อเปิดไฟ
type P = { x: number; y: number; vx: number; vy: number; gx: number; gy: number; r: number; k: number; sx: number; sy: number; d: number; w: number };
const INK = ['', '#131c1a', '#a12921', '#22394c'];
export function createPortrait(cv: HTMLCanvasElement, hero: HTMLElement, still: boolean) {
  const g = cv.getContext('2d')!; let P: P[] = [], W = 0, H = 0, cell = 5, ox = 0, oy = 0, C = 1, R = 1;
  let lit = false, t0 = 0, raf = 0, seen = true; const m = { x: -999, y: -999 };
  const layout = () => {
    const b = hero.getBoundingClientRect(), dpr = Math.min(devicePixelRatio || 1, 1.75);
    W = b.width; H = b.height; cv.width = W * dpr; cv.height = H * dpr; g.setTransform(dpr, 0, 0, dpr, 0, 0);
    const small = W < 960, h = small ? Math.min(H * 0.56, W * 1.2) : Math.min(H * 0.88, W * 0.62);
    cell = h / R; ox = small ? (W - C * cell) * 0.4 : W * 0.31 - (C * cell) / 2; oy = small ? 74 : H - h;
    hero.style.setProperty('--dx', `${ox + C * cell * 0.5}px`); hero.style.setProperty('--dy', `${oy + h * 0.36}px`); hero.style.setProperty('--ds', `${h * 0.68}px`);
  };
  const frame = (now: number) => {
    raf = 0; g.clearRect(0, 0, W, H);
    const el = (now - t0) / 1000, out = Math.min(1, Math.max(0, scrollY / H)), drift = now / 1000;
    const layers: P[][] = [[], [], [], []];
    for (const p of P) {
      const home = lit && el > p.d;
      let tx: number, ty: number;
      if (home) { tx = ox + p.gx * cell; ty = oy + p.gy * cell; if (out > 0.02) { ty += out * out * (0.4 + p.w) * H * 1.5; tx += (p.w - 0.5) * out * out * W * 0.9; } }
      else { tx = p.sx * W + Math.sin(drift * 0.25 + p.w * 40) * 14; ty = p.sy * H + Math.cos(drift * 0.2 + p.w * 70) * 14; }
      if (still) { p.x = tx; p.y = ty; }
      else {
        const s = home ? 0.045 + p.w * 0.03 : 0.012; p.vx += (tx - p.x) * s; p.vy += (ty - p.y) * s;
        const dx = p.x - m.x, dy = p.y - m.y, q = dx * dx + dy * dy, rad = home ? 78 : 130;
        if (q < rad * rad) { const l = Math.sqrt(q) || 1, f = (1 - l / rad) * (home ? 3.2 : 1.6); p.vx += (dx / l) * f; p.vy += (dy / l) * f; }
        p.vx *= 0.8; p.vy *= 0.8; p.x += p.vx; p.y += p.vy;
      }
      layers[home ? p.k : 0].push(p);
    }
    layers.forEach((L, k) => {
      if (!L.length) return; g.fillStyle = k ? INK[k] : lit ? '#8d7d63' : 'rgba(236,226,206,.42)'; g.beginPath();
      for (const p of L) { const r = k ? p.r * cell * 0.62 : 0.6 + p.w * 1.1; g.moveTo(p.x + r, p.y); g.arc(p.x, p.y, r, 0, 6.283); }
      g.fill();
    });
    if (!still && seen) raf = requestAnimationFrame(frame);
  };
  const kick = () => { if (!raf && P.length) raf = requestAnimationFrame(frame); };
  fetch('/data/me.json').then((r) => r.json()).then((j) => {
    C = j.c; R = j.r; const b = atob(j.d); layout();
    for (let i = 0; i < b.length; i++) {
      const v = b.charCodeAt(i); if (!v) continue;
      const gx = i % C, gy = Math.floor(i / C), w = Math.random(), sx = Math.random(), sy = Math.random();
      P.push({ x: sx * W, y: sy * H, vx: 0, vy: 0, gx, gy, r: (v & 63) / 63, k: v >> 6, sx, sy, w, d: 0.1 + (1 - gx / C) * 0.35 + (gy / R) * 0.25 + w * 0.35 });
    }
    if (still || !lit) t0 = still ? -1e6 : t0; kick();
  });
  addEventListener('resize', () => { layout(); kick(); });
  hero.addEventListener('pointermove', (e) => { const b = cv.getBoundingClientRect(); m.x = e.clientX - b.left; m.y = e.clientY - b.top; });
  hero.addEventListener('pointerleave', () => { m.x = m.y = -999; });
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) kick(); }).observe(hero);
  return { set(on: boolean, instant = false) { lit = on; t0 = instant ? -1e6 : performance.now(); kick(); } };
}
