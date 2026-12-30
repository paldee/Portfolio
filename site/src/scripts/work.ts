import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { startPlays } from './plays';
gsap.registerPlugin(ScrollTrigger);

const $$ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => [...r.querySelectorAll<T>(s)];
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const wide = matchMedia('(min-width: 861px)');

// วางภาพให้กรอบเห็นเฉพาะส่วนที่กำลังเล่า (f = x,y,w,h เป็นสัดส่วนของภาพ)
function focus(img: HTMLImageElement, f = img.dataset.f!, pad = 0.93) {
  const box = img.parentElement!.getBoundingClientRect();
  if (!box.width) return { x: 0, y: 0, scale: 1 };
  const [fx, fy, fw, fh] = f.split(',').map(Number);
  const W = +img.getAttribute('width')!, H = +img.getAttribute('height')!;
  const scale = Math.min((box.width * pad) / (W * fw), (box.height * pad) / (H * fh));
  return { x: box.width / 2 - (fx + fw / 2) * W * scale, y: box.height / 2 - (fy + fh / 2) * H * scale, scale };
}

export function dots(c: HTMLCanvasElement, p = 1) {
  const [n, lit] = c.dataset.dots!.split(',').map(Number);
  const w = c.clientWidth; if (!w) return;
  const cols = n > 1000 ? 48 : 10, rows = Math.ceil(n / cols), g = w / cols, d = Math.min(devicePixelRatio, 2);
  const cs = getComputedStyle(c);
  c.width = w * d; c.height = rows * g * d; c.style.height = `${rows * g}px`;
  const x = c.getContext('2d')!; x.scale(d, d);
  const hi = cs.getPropertyValue('--hi'), ink = cs.getPropertyValue('--ink'), odd = !!c.dataset.odd;
  const show = Math.floor(n * p);
  for (let i = 0; i < show; i++) {
    // odd: ส่วนใหญ่ถูก จุดที่ต่างกระจายอยู่ / ปกติ: จุดที่ติดเรียงจากต้น
    const on = odd ? i % 248 !== 131 : i < lit;
    x.globalAlpha = on ? (odd ? 0.5 : 1) : odd ? 1 : 0.24;
    x.fillStyle = odd ? (on ? ink : hi) : on ? hi : ink;
    x.beginPath();
    x.arc((i % cols) * g + g / 2, Math.floor(i / cols) * g + g / 2, g * (odd && !on ? 0.62 : 0.34), 0, 7); x.fill();
  }
}

function play(plate: HTMLElement) {
  if (plate.dataset.done) return; plate.dataset.done = '1';
  const grow = $$('[data-grow]', plate), pop = $$('[data-pop]', plate), dt = $$<HTMLCanvasElement>('[data-dots]', plate);
  if (still) return dt.forEach((c) => dots(c));
  if (grow.length) gsap.from(grow, { scaleX: 0, duration: 1.1, ease: 'expo.out', stagger: 0.13 });
  if (pop.length) gsap.from(pop, { yPercent: 40, rotation: -5, scale: 0.8, duration: 0.95, ease: 'back.out(2.2)' });
  dt.forEach((c) => { const o = { p: 0 }; gsap.to(o, { p: 1, duration: 1.3, ease: 'power2.inOut', onUpdate: () => dots(c, o.p) }); });
}

let kill: (() => void) | null = null;
function mount(story: HTMLElement) {
  kill?.();
  const stopPlays = startPlays(story);
  const stage = story.querySelector<HTMLElement>('.story__stage')!;
  const plates = $$('.plate', story).sort((a, b) => +a.dataset.plate! - +b.dataset.plate!);
  const beats = $$('.beat', story);
  const zoomBtn = story.querySelector<HTMLButtonElement>('[data-zoom]')!; const has = plates.length > 0;
  const imgs = $$<HTMLImageElement>('.plate > img', story);
  imgs.forEach((i) => (i.loading = 'eager'));
  let cur = -1; const sts: ScrollTrigger[] = [];

  const layout = () => {
    // จอเล็ก: ย้ายภาพไปอยู่ใต้ข้อความแต่ละช่วง
    plates.forEach((p, i) => {
      const home = wide.matches ? stage : beats[i].querySelector('[data-inline]')!;
      if (p.parentElement !== home) home.appendChild(p);
    });
    if (wide.matches && has) stage.append(zoomBtn);
    imgs.forEach((i) => gsap.set(i, focus(i)));
    plates.forEach((p) => p.dataset.done && $$<HTMLCanvasElement>('[data-dots]', p).forEach((c) => dots(c)));
  };

  const go = (i: number, instant = false) => {
    if (i === cur) return;
    const from = plates[cur], to = plates[i], down = i > cur;
    beats.forEach((b, k) => b.classList.toggle('is-on', k === i));
    cur = i;
    const img = to.querySelector<HTMLImageElement>('img');
    zoomBtn.hidden = !img;
    if (!wide.matches) return;
    plates.forEach((p, k) => { if (p !== to && p !== from) { gsap.killTweensOf(p); gsap.set(p, { zIndex: 0, clipPath: 'inset(100% 0% 0% 0%)' }); } });
    gsap.killTweensOf([to, from].filter(Boolean));
    if (from) gsap.set(from, { zIndex: 1, clipPath: 'inset(0% 0% 0% 0%)' });
    gsap.set(to, { zIndex: 2 });
    const prev = from?.querySelector<HTMLImageElement>('img');
    if (instant || still || !from) { gsap.set(to, { clipPath: 'inset(0% 0% 0% 0%)' }); if (img) gsap.set(img, focus(img)); }
    else if (img && prev && prev.getAttribute('src') === img.getAttribute('src')) {
      // ภาพเดียวกัน: กล้องเลื่อนไปอีกจุด
      gsap.set(to, { clipPath: 'inset(0% 0% 0% 0%)' });
      gsap.fromTo(img, focus(img, prev.dataset.f!), { ...focus(img), duration: 1.15, ease: 'power3.inOut', overwrite: true });
    } else {
      gsap.fromTo(to, { clipPath: down ? 'inset(100% 0% 0% 0%)' : 'inset(0% 0% 100% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.85, ease: 'expo.inOut' });
      if (img) { const f = focus(img); gsap.fromTo(img, { ...f, y: f.y + (down ? 130 : -130) }, { ...f, duration: 1.1, ease: 'expo.out', delay: 0.18, overwrite: true }); }
    }
    play(to);
  };

  layout();
  if (wide.matches && has) {
    go(0, true);
    beats.forEach((b, i) => sts.push(ScrollTrigger.create({ trigger: b, start: 'top 52%', end: 'bottom 52%', onToggle: (s) => s.isActive && go(i) })));
  } else {
    plates.forEach((p) => sts.push(ScrollTrigger.create({ trigger: p, start: 'top 82%', once: true, onEnter: () => play(p) })));
  }
  const sleeve = story.querySelector<HTMLElement>('.story__sleeve')!;
  const tws: gsap.core.Tween[] = [];
  if (!still) {
    tws.push(gsap.fromTo(sleeve, { '--spin': '0deg' }, { '--spin': '300deg', ease: 'none', scrollTrigger: { trigger: story.querySelector('.story__open'), start: 'top bottom', end: 'bottom top', scrub: 0.6 } }));
    const nj = story.querySelector('.nextup__j');
    if (nj) tws.push(gsap.from(nj, { xPercent: 40, rotation: 14, ease: 'none', scrollTrigger: { trigger: nj, start: 'top bottom', end: 'top 45%', scrub: 0.5 } }));
  }
  let t = 0; const rs = () => { clearTimeout(t); t = window.setTimeout(layout, 120); };
  addEventListener('resize', rs);
  if (has) zoomBtn.onclick = () => {
    const img = plates[cur]?.querySelector<HTMLImageElement>('img'); if (!img) return;
    const dlg = document.querySelector<HTMLDialogElement>('#zoom'); if (!dlg) return void open(img.src);
    const z = dlg.querySelector('img')!; z.src = img.src; z.alt = img.alt; dlg.showModal();
  };
  kill = () => { stopPlays(); sts.forEach((s) => s.kill()); tws.forEach((x) => { x.scrollTrigger?.kill(); x.kill(); }); removeEventListener('resize', rs); };
  // disc เลื่อนออกจากซอง
  if (!still) gsap.fromTo(sleeve, { '--out': '0%' }, { '--out': wide.matches ? '27%' : '42%', duration: 1.1, ease: 'expo.out', delay: 0.15 });
}

export function initWork() {
  const zd = document.querySelector<HTMLDialogElement>('#zoom');
  document.addEventListener('click', (e) => {
    const b = (e.target as Element).closest<HTMLElement>('[data-zoomsrc]'); if (!b || !zd) return;
    const z = zd.querySelector('img')!; z.src = b.dataset.zoomsrc!; z.alt = b.querySelector('img')?.alt ?? ''; zd.showModal();
  });
  // ชั้นลึก: กดแล้วคลี่ออกใต้หัวเรื่อง
  $$<HTMLButtonElement>('[data-how]').forEach((b) => b.addEventListener('click', () => {
    const body = document.getElementById(b.getAttribute('aria-controls')!)!, open = b.getAttribute('aria-expanded') !== 'true';
    b.setAttribute('aria-expanded', String(open));
    b.querySelector<HTMLElement>('[data-how-open]')!.hidden = open; b.querySelector<HTMLElement>('[data-how-close]')!.hidden = !open;
    gsap.killTweensOf([body, ...body.querySelectorAll('.how__i')]);
    const done = () => { if (!open) body.hidden = true; gsap.set(body, { clearProps: 'height' }); ScrollTrigger.refresh(); };
    if (open) body.hidden = false;
    if (still) { done(); if (open) body.scrollIntoView({ block: 'nearest' }); return; }
    if (open) {
      gsap.fromTo(body, { height: 0 }, { height: 'auto', duration: 0.7, ease: 'expo.inOut', onComplete: done });
      gsap.fromTo(body.querySelectorAll('.how__i'), { y: 50, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.09, duration: 0.7, delay: 0.3, ease: 'expo.out', clearProps: 'all' });
      const top = body.getBoundingClientRect().top;
      if (top > innerHeight * 0.55) window.scrollTo({ top: scrollY + top - innerHeight * 0.35, behavior: 'smooth' });
    } else gsap.to(body, { height: 0, duration: 0.45, ease: 'expo.inOut', onComplete: done });
  }));
  const stories = $$('[data-story]'); if (!stories.length) return;
  const picks = $$<HTMLButtonElement>('[data-pick]');
  let active = stories.find((s) => !s.hidden)!;
  mount(active);
  let last = wide.matches; wide.addEventListener('change', () => { if (last !== wide.matches) { last = wide.matches; mount(active); ScrollTrigger.refresh(); } });

  // ชี้ซองแล้วบอกว่าเป็นงานอะไร
  const caps = $$('[data-cap]');
  const cap = (slug: string) => caps.forEach((c) => { const on = c.dataset.cap === slug; if (on && c.hidden && !still) gsap.fromTo(c, { y: 14, opacity: 0 }, { y: 0, opacity: 1, duration: 0.28, ease: 'power3.out' }); c.hidden = !on; c.classList.toggle('is-now', slug === active.dataset.story); });
  cap(active.dataset.story!);
  picks.forEach((p) => { ['pointerenter', 'focus'].forEach((ev) => p.addEventListener(ev, () => cap(p.dataset.pick!))); });
  document.querySelector('#shelf')?.addEventListener('pointerleave', () => cap(active.dataset.story!));

  // แถบล่าง: กำลังเปิดแผ่นไหน แผ่นต่อไปคืออะไร
  const bar = document.querySelector<HTMLElement>('#deckbar'), order = stories.map((s) => s.dataset.story!), nameOf = (s: string) => caps.find((c) => c.dataset.cap === s)?.querySelector('strong')?.textContent ?? s;
  const syncBar = () => {
    if (!bar) return; const i = order.indexOf(active.dataset.story!), nx = order[i + 1];
    bar.dataset.p = active.dataset.story!; bar.querySelector('#deckNow')!.textContent = nameOf(order[i]);
    const b = bar.querySelector<HTMLButtonElement>('#deckNext')!; b.hidden = !nx; if (nx) b.querySelector('span:last-of-type')!.textContent = nameOf(nx);
  };
  syncBar();
  if (bar) {
    bar.querySelector('#deckNext')!.addEventListener('click', () => show(order[order.indexOf(active.dataset.story!) + 1], active.querySelector<HTMLElement>('.nextup')));
    ScrollTrigger.create({ trigger: '#stories', start: 'top 30%', end: 'bottom 85%', onToggle: (s) => { bar.classList.toggle('is-in', s.isActive); bar.inert = !s.isActive; } });
  }

  const show = (slug: string, from?: HTMLElement | null) => {
    const next = stories.find((s) => s.dataset.story === slug)!;
    const src = from?.querySelector<HTMLElement>('.jacket');
    const a = src?.getBoundingClientRect();
    const swap = () => {
      active.hidden = true; next.hidden = false; active = next;
      picks.forEach((p) => p.setAttribute('aria-pressed', String(p.dataset.pick === slug)));
      mount(next); cap(slug); syncBar(); ScrollTrigger.refresh();
      window.scrollTo({ top: next.getBoundingClientRect().top + scrollY - 48, behavior: 'instant' as ScrollBehavior });
    };
    if (still || !src || !a || a.bottom < 0 || a.top > innerHeight) { swap(); return; }
    // ซองที่กดบินไปวางเป็นแผ่นใหญ่ในหน้างาน
    const fly = src.cloneNode(true) as HTMLElement; fly.classList.add('flyer');
    Object.assign(fly.style, { left: `${a.left}px`, top: `${a.top}px`, width: `${a.width}px` });
    const veil = document.createElement('div'); veil.className = 'flyer'; veil.dataset.p = slug;
    Object.assign(veil.style, { inset: '0', background: 'var(--bg)', clipPath: `circle(0px at ${a.left + a.width / 2}px ${a.top + a.width / 2}px)` });
    document.body.append(veil, fly);
    gsap.timeline()
      .to(veil, { clipPath: `circle(150vmax at ${a.left + a.width / 2}px ${a.top + a.width / 2}px)`, duration: 0.6, ease: 'power3.in' })
      .add(() => {
        swap();
        const target = next.querySelector<HTMLElement>('.story__sleeve .jacket')!; const b = target.getBoundingClientRect();
        target.style.visibility = 'hidden';
        gsap.to(fly, { left: b.left, top: b.top, width: b.width, rotation: 0, duration: 0.75, ease: 'expo.out', onComplete: () => { target.style.visibility = ''; fly.remove(); } });
        gsap.to(veil, { opacity: 0, duration: 0.4, onComplete: () => veil.remove() });
        gsap.from(next.querySelectorAll('.story__intro > *'), { y: 46, opacity: 0, stagger: 0.07, duration: 0.8, delay: 0.12, ease: 'expo.out', clearProps: 'all' });
      });
  };
  picks.forEach((p) => p.addEventListener('click', () => show(p.dataset.pick!, p)));
  $$<HTMLAnchorElement>('[data-next]').forEach((n) => n.addEventListener('click', (e) => { e.preventDefault(); show(n.dataset.next!, n); }));

  $$<HTMLButtonElement>('[data-tab]').forEach((t, _, all) => t.addEventListener('click', () => {
    all.forEach((o) => o.setAttribute('aria-pressed', String(o === t)));
    picks.forEach((p) => p.classList.toggle('is-off', t.dataset.tab !== 'all' && !p.dataset.tracks!.split(',').includes(t.dataset.tab!)));
    if (!still) gsap.fromTo(picks.filter((p) => !p.classList.contains('is-off')), { y: -26 }, { y: 0, stagger: 0.05, duration: 0.7, ease: 'bounce.out' });
  }));
  if (!still && picks.length) gsap.from(picks, { yPercent: 70, rotation: () => gsap.utils.random(-16, 16), stagger: 0.06, duration: 1.1, ease: 'back.out(1.5)', scrollTrigger: { trigger: '#shelf', start: 'top 85%' } });

  const dlg = document.querySelector<HTMLDialogElement>('#zoom');
  dlg?.addEventListener('click', (e) => { if (e.target === dlg || (e.target as Element).closest('button')) dlg.close(); });
}
