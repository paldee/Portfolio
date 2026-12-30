import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
gsap.registerPlugin(ScrollTrigger);
const $$ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => [...r.querySelectorAll<T>(s)];
const $ = <T extends Element = HTMLElement>(s: string) => document.querySelector<T>(s);
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const wide = matchMedia('(min-width: 861px)').matches;

function posters() {
  $$('.poster').forEach((p, i, all) => {
    const L = $$('.poster__word span', p), cut = p.querySelector('.poster__cut'), copy = $$('.poster__copy > *', p);
    if (still) return;
    const tl = gsap.timeline({ scrollTrigger: { trigger: p, start: 'top 55%', once: true } });
    tl.from(L, { yPercent: 130, rotation: () => gsap.utils.random(-28, 28), duration: 1.15, stagger: 0.09, ease: 'back.out(1.7)' })
      .from(cut, { yPercent: 100, duration: 1, ease: 'expo.out' }, 0.28)
      .from(copy, { x: 50, opacity: 0, stagger: 0.07, duration: 0.7, ease: 'power3.out' }, 0.5);
    // ชี้แล้วเด้ง
    L.forEach((l) => l.addEventListener('pointerenter', () => {
      if (tl.isActive()) return;
      gsap.timeline({ overwrite: true }).to(l, { yPercent: -13, rotation: gsap.utils.random(-9, 9), scaleY: 1.08, duration: 0.16, ease: 'power2.out' }).to(l, { yPercent: 0, rotation: 0, scaleY: 1, duration: 1.1, ease: 'elastic.out(1.1,.35)' });
    }));
    if (wide) {
      const cx = gsap.quickTo(cut, 'x', { duration: 0.6, ease: 'power3' });
      const ls = L.map((l, k) => gsap.quickTo(l, 'x', { duration: 0.8 + k * 0.1, ease: 'power3' }));
      p.addEventListener('pointermove', (e) => { const n = e.clientX / innerWidth - 0.5; cx(n * 26); ls.forEach((q, k) => q(n * -(18 + k * 14))); });
      // แผ่นถัดไปเลื่อนมาทับ แผ่นเดิมถอยหลัง
      const nx = p.nextElementSibling!;
      gsap.to(p.querySelector('.poster__in'), { scale: 0.9, rotation: i % 2 ? 2 : -2, ease: 'none', scrollTrigger: { trigger: nx, start: 'top bottom', end: 'top top', scrub: true } });
    }
  });
  // 60 ตัวอย่างใน 0.1 วินาทีจริงๆ
  const btn = $('#blinkBtn'), out = $('#blinkOut'), img = $('#blinkImg');
  const blink = () => {
    const b = out!.querySelector('b')!, s = out!.querySelector('span')!, o = { n: 0 };
    s.textContent = ''; b.textContent = '0';
    gsap.fromTo(img, { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)', duration: 0.1, ease: 'none', delay: 0.6, overwrite: true });
    gsap.to(o, { n: 60, duration: 0.1, delay: 0.6, ease: 'none', onUpdate: () => (b.textContent = String(Math.round(o.n))), onComplete: () => (s.textContent = document.documentElement.dataset.lang === 'en' ? 'in 0.1 s. Did you blink?' : 'ใน 0.1 วิ ทันมองไหม') });
  };
  btn?.addEventListener('click', blink);
  if (still) return;
  const once = (t: string, start = 'top 70%') => ({ trigger: t, start, once: true });
  if (img) ScrollTrigger.create({ ...once('.nmr', 'top 60%'), onEnter: blink });
  gsap.timeline({ scrollTrigger: once('#lux', 'top 62%') })
    .from('.lux__msg', { scale: 0.6, opacity: 0, transformOrigin: '0 100%', duration: 0.5, ease: 'back.out(1.8)' })
    .from('.lux__card', { y: 40, opacity: 0, duration: 0.5, ease: 'back.out(1.4)' }, 0.8)
    .from('.lux__m i', { left: '2%', duration: 1.3, ease: 'back.out(1.5)' }, 1.2)
    .from('.lux__cib', { scale: 0.8, opacity: 0, duration: 0.4, ease: 'back.out(2)' }, 2.1);
  gsap.from('.exam i', { scaleX: 0, transformOrigin: '0 50%', stagger: 0.35, duration: 0.9, ease: 'power3.out', scrollTrigger: once('.exam') });
  $$('.deed__pix').forEach((r) => gsap.from(r.children, { y: 70, rotation: (i: number) => (i % 2 ? 3 : -3), opacity: 0, stagger: 0.1, duration: 0.8, ease: 'back.out(1.3)', scrollTrigger: { trigger: r, start: 'top 85%', once: true } }));
}

// แนะนำตัว: กดคีย์แล้วเล่นคอร์ดเซเว่น (คีย์ขาวล้วนในบันไดเสียง C) รูปโผล่ ตัวอักษรเด้ง
function about() {
  const K = $$('.key'), pops = $$('.keys__pops img'), sun = $('.me__sun'); if (!K.length) return;
  const letters = () => $$('.me__name b').filter((b) => b.offsetParent);
  const HZ = [130.81, 146.83, 164.81, 174.61, 196, 220, 246.94], note = (i: number) => HZ[i % 7] * 2 ** Math.floor(i / 7);
  let ac: AudioContext | null = null;
  const play = (i: number) => {
    ac ??= new AudioContext(); void ac.resume(); const t = ac.currentTime;
    [0, 2, 4, 6, 8].forEach((s, k) => [1, 2, 3].forEach((h) => {
      const o = ac!.createOscillator(), g = ac!.createGain(), t0 = t + 0.01 + k * 0.045; o.type = h === 1 ? 'triangle' : 'sine'; o.frequency.value = note(i + s) * h;
      g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(0.055 / h ** 1.7, t0 + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 1.9 / h);
      o.connect(g).connect(ac!.destination); o.start(t0); o.stop(t0 + 2);
    }));
  };
  const show = (i: number) => {
    K.forEach((k, n) => k.classList.toggle('is-on', n === i)); pops.forEach((p, n) => p.classList.toggle('is-on', n === i));
    if (still || i < 0) return; const L = letters();
    const el = L[i % L.length]; gsap.killTweensOf(el, 'y'); gsap.fromTo(el, { y: 0 }, { keyframes: { y: [0, -34, 0] }, duration: 0.55, ease: 'power2.out' });
  };
  let run: gsap.core.Timeline | null = null;
  K.forEach((k, i) => {
    k.addEventListener('pointerenter', (e) => { if (e.pointerType !== 'mouse') return; run?.kill(); show(i); if (e.buttons === 1) play(i); });
    k.addEventListener('focus', () => { if (k.matches(':focus-visible')) show(i); });
    k.addEventListener('click', () => { run?.kill(); show(i); play(i); if (!still) gsap.fromTo(sun, { scale: 1.07 }, { scale: 1, duration: 0.9, ease: 'elastic.out(1,.4)', overwrite: true }); });
  });
  $('#keys')!.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') show(-1); });
  if (still) return;
  pops.forEach((p) => ((p as HTMLImageElement).loading = 'eager'));
  gsap.timeline({ scrollTrigger: { trigger: '#me', start: 'top 45%', once: true } })
    .from(sun, { scale: 0, duration: 1.1, ease: 'back.out(1.3)' })
    .from('.me__print', { yPercent: 60, duration: 1.1, ease: 'expo.out' }, 0.2)
    .from('.me__name b', { yPercent: 90, opacity: 0, rotation: (i: number) => (i % 2 ? 14 : -14), stagger: 0.06, duration: 0.9, ease: 'back.out(1.8)' }, 0.25)
    .from('.me__who', { y: 30, opacity: 0, duration: 0.7, ease: 'power3.out' }, 0.8);
  // ไล่คีย์ให้ดูหนึ่งรอบ จะได้รู้ว่ากดได้
  run = gsap.timeline({ scrollTrigger: { trigger: '#keys', start: 'top 88%', once: true }, delay: 0.7 });
  K.forEach((_, i) => run!.call(show, [i], i * 0.26)); run.call(show, [-1], K.length * 0.26 + 0.5);
}

// เกียรติบัตร: กองเดียวคลี่เป็นพัดตามการเลื่อน แล้วยกขึ้นมาให้ดูทีละใบ ชี้ใบไหนใบนั้นขึ้น
function certs() {
  const row = $('#certRow'), cap = $('#certCap'); if (!row || !cap || still) return;
  const F = $$('figure', row), B = F.map((f) => f.querySelector('button')!), C = [...cap.children] as HTMLElement[];
  if (!wide) { gsap.from(F, { rotation: (i: number) => [-14, 12, -9, 15][i], x: (i: number) => (i % 2 ? -70 : 70), y: 50, ease: 'none', scrollTrigger: { trigger: row, start: 'top 95%', end: 'top 45%', scrub: 0.5 } }); return; }
  row.classList.add('is-fan'); cap.classList.add('is-in');
  gsap.fromTo(F, { x: (i: number) => (1.5 - i) * F[0].offsetWidth * 0.86, rotation: (i: number) => [-3, 2, -1, 3][i], y: 60 }, { x: 0, rotation: (i: number) => (i - 1.5) * 6, y: (i: number) => Math.abs(i - 1.5) ** 2 * 16, ease: 'none', scrollTrigger: { trigger: row, start: 'top 92%', end: 'top 38%', scrub: 0.5, invalidateOnRefresh: true } });
  let cur = -1, over = false, seen = false;
  const pick = (n: number) => {
    cur = n; C.forEach((c, i) => (c.hidden = i !== Math.max(0, n)));
    B.forEach((b, i) => { F[i].style.zIndex = i === n ? '9' : String(i); gsap.to(b, { y: i === n ? -34 : 0, x: n < 0 || i === n ? 0 : Math.sign(i - n) * 34, rotation: i === n ? -(i - 1.5) * 6 : 0, scale: i === n ? 1.13 : 1, duration: 0.6, ease: 'back.out(1.5)', overwrite: true }); });
  };
  B.forEach((b, i) => { b.addEventListener('pointerenter', () => { over = true; pick(i); }); b.addEventListener('focus', () => { over = true; pick(i); }); b.addEventListener('blur', () => (over = false)); });
  row.addEventListener('pointerleave', () => (over = false));
  ScrollTrigger.create({ trigger: row, start: 'top 45%', end: 'bottom 10%', onToggle: (s) => { seen = s.isActive; if (seen && !over) pick(0); } });
  setInterval(() => { if (seen && !over && !document.hidden && !document.querySelector('dialog[open]')) pick((cur + 1) % F.length); }, 2400);
}

// งานแข่งระดับกลาง + บอส EduSpark ที่กดเล่นได้
function rounds() {
  const say = (th: string, en: string) => `<span class="lang-th">${th}</span><span class="lang-en">${en}</span>`;
  const boss = $('#boss'), go = $('#bossGo'), q = $('#bossQ'), out = $('#bossOut');
  if (boss && go && q && out) {
    const scr = boss.querySelector('.boss__scr'), hit = boss.querySelector('.boss__hit');
    go.addEventListener('click', () => {
      boss.dataset.step = '1'; go.hidden = true; q.hidden = false; out.innerHTML = '';
      $$<HTMLButtonElement>('button', q).forEach((b) => (b.disabled = false)); $$('button', q)[0].focus({ preventScroll: true });
      if (!still) gsap.fromTo(scr, { scale: 1.05 }, { scale: 1, duration: 0.5, ease: 'back.out(3)' });
    });
    $$<HTMLButtonElement>('button', q).forEach((b) => b.addEventListener('click', () => {
      const n = Number(b.dataset.n);
      if (3 * n + 5 !== 20) { b.disabled = true; out.innerHTML = say(`3 × ${n} + 5 = ${3 * n + 5} ยังไม่ใช่ 20 บอสหัวเราะใส่`, `3 × ${n} + 5 = ${3 * n + 5}, not 20. The boss laughs.`); if (!still) gsap.fromTo(q, { x: -8 }, { x: 0, duration: 0.5, ease: 'elastic.out(1.4,.2)' }); return; }
      out.innerHTML = say('3 × 5 + 5 = 20 โดนเต็มๆ!', '3 × 5 + 5 = 20. Direct hit!'); q.hidden = true; go.hidden = false; go.innerHTML = say('สู้อีกรอบ', 'Fight again'); go.focus({ preventScroll: true });
      if (!still) gsap.timeline().fromTo(scr, { x: -16 }, { x: 0, duration: 0.7, ease: 'elastic.out(1.6,.15)' }).fromTo(hit, { opacity: 1, y: 0, scale: 0.4 }, { y: -50, scale: 1.2, duration: 0.7, ease: 'back.out(3)' }, 0).to(hit, { opacity: 0, duration: 0.3 }, 0.7);
    }));
  }
  // ตั๋ว: กดแล้วต้นขั้วหลุด ข้างในเปิดเป็นใบกลางจอ ไม่ดันหน้าเว็บ
  $$('.also__b').forEach((b) => {
    const p = document.getElementById(b.getAttribute('aria-controls')!) as HTMLDialogElement, stub = b.querySelector('.tk__stub')!;
    b.addEventListener('click', () => {
      p.showModal(); p.scrollTop = 0; if (still) return;
      gsap.to(stub, { rotation: 24, x: 30, y: 80, opacity: 0, duration: 0.5, ease: 'power2.in', overwrite: true });
      gsap.fromTo(p, { y: 70, rotation: -2.5, opacity: 0 }, { y: 0, rotation: 0, opacity: 1, duration: 0.55, ease: 'back.out(1.3)', clearProps: 'transform,opacity' });
      const days = $$('[data-day]', p); if (days.length) gsap.from(days, { scaleX: 0, stagger: 0.16, duration: 0.7, delay: 0.35, ease: 'power2.out' });
      const li = $$('.tc__apps li', p); if (li.length) gsap.from(li, { x: -40, opacity: 0, stagger: 0.14, duration: 0.6, delay: 0.35, ease: 'power3.out' });
    });
    p.addEventListener('click', (e) => { if (e.target === p || (e.target as Element).closest('.also__x')) p.close(); });
    p.addEventListener('close', () => gsap.to(stub, { rotation: 0, x: 0, y: 0, opacity: 1, duration: still ? 0 : 0.5, ease: 'back.out(1.6)', overwrite: true }));
  });
}

function teach() {
  if (still) return;
  gsap.from('.teach__n', { yPercent: 62, scale: 0.8, ease: 'none', scrollTrigger: { trigger: '.teach', start: 'top 80%', end: 'top -5%', scrub: 0.6 } });
}


function stage() {
  if (still) return;
  // พิมพ์ SQL ให้ดู
  const q = $('#sql code'), r = $('#sql b');
  if (q && r) { const t = q.dataset.sql!, o = { n: 0 }; gsap.timeline({ scrollTrigger: { trigger: '#sql', start: 'top 88%', once: true } }).set(r, { opacity: 0 }).to(o, { n: t.length, duration: 1.7, ease: 'none', onStart: () => { q.textContent = ''; }, onUpdate: () => { q.textContent = t.slice(0, Math.round(o.n)); } }).fromTo(r, { opacity: 0, x: -20 }, { opacity: 1, x: 0, duration: 0.4, ease: 'back.out(2)' }, '+=.3'); }
  // สปอตไลต์สองดวงส่องหาพิธีกร แล้วไฟเปิดทั้งห้อง
  gsap.timeline({ scrollTrigger: { trigger: '.mc__stage', start: 'top 62%', once: true } })
    .fromTo('.mc__dark', { opacity: 0.93, '--x1': '6%', '--x2': '94%' }, { '--x1': '72%', '--x2': '22%', duration: 1.1, ease: 'sine.inOut' })
    .to('.mc__dark', { '--x1': '40%', '--x2': '61%', duration: 0.9, ease: 'back.out(1.4)' }).to('.mc__dark', { opacity: 0, duration: 0.8 }, '+=.7');
  gsap.from('.tk', { y: 80, rotation: () => gsap.utils.random(-9, 9), opacity: 0, stagger: 0.09, duration: 0.95, ease: 'back.out(1.2)', clearProps: 'transform,opacity', scrollTrigger: { trigger: '#also', start: 'top 60%', once: true }, onComplete: () => $$('.tk').forEach((t, i) => { setTimeout(() => t.classList.add('is-peek'), i * 170); setTimeout(() => t.classList.remove('is-peek'), i * 170 + 620); }) });
  gsap.fromTo('.gig__solo', { clipPath: 'circle(0% at 50% 50%)' }, { clipPath: 'circle(50% at 50% 50%)', duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: '.gig__row--mc', start: 'top 60%', once: true } });
  gsap.fromTo('#flip', { rotationY: 0, rotation: -200 }, { rotationY: 180, rotation: 0, transformPerspective: 900, ease: 'none', scrollTrigger: { trigger: '#hobby', start: 'top 85%', end: 'top 15%', scrub: 0.5 } });
}

// แผ่นเสียงมุมจอ: หมุนตามการเลื่อน กดข้ามไปฉากต่อไป
function skipper() {
  const a = $<HTMLAnchorElement>('#skipd'), from = $('#honors'); if (!a || !from) return;
  const st = $$('b', a), d = a.querySelector('.skipd__d'), keys = $('#keys'); let cur = '';
  const turn = still ? null : gsap.quickTo(d, 'rotation', { duration: 0.5, ease: 'power3' });
  const upd = () => {
    const mid = innerHeight * 0.45, i = st.findIndex((b) => document.getElementById(b.dataset.stop!)!.getBoundingClientRect().top > mid);
    const on = i >= 0 && from.getBoundingClientRect().top < mid && !(keys && keys.getBoundingClientRect().top < innerHeight); a.classList.toggle('is-in', on); a.inert = !on; turn?.(scrollY * 0.35);
    const id = i >= 0 ? st[i].dataset.stop! : cur; if (id !== cur) { cur = id; a.href = `#${id}`; st.forEach((b) => (b.hidden = b.dataset.stop !== id)); }
  };
  let q = false; addEventListener('scroll', () => { if (!q) { q = true; requestAnimationFrame(() => { q = false; upd(); }); } }, { passive: true }); upd();
  a.addEventListener('click', (e) => { e.preventDefault(); const t = document.getElementById(cur); if (t) window.scrollTo({ top: t.getBoundingClientRect().top + scrollY - 48, behavior: still ? 'auto' : 'smooth' }); });
}

function hobby() {
  // ศาลเจ้า: ลากบนรูปหรือแถบเลื่อน เปลี่ยนมุมตามภาพจริง 3 มุม
  const spin = $('#spin');
  if (spin) {
    // มี 4 มุมจริง หมุนเร็วต่อเนื่อง ชี้แล้วช้าลง ลากแล้วเหวี่ยงได้
    const im = $$('.spin__v img', spin), v = spin.querySelector<HTMLElement>('.spin__v')!, N = im.length, st = { a: 0 };
    im.forEach((i) => ((i as HTMLImageElement).loading = 'eager'));
    const FAST = 0.7, SLOW = 0.16; // มุมต่อวินาที
    let vel = 0, seen = false, over = false, off = still, down = false, x0 = 0, a0 = 0;
    const put = () => im.forEach((el, i) => {
      const d = gsap.utils.wrap(-N / 2, N / 2, st.a - i), on = Math.abs(d) < 0.56;
      el.classList.toggle('is-on', on);
      if (on) gsap.set(el, { rotationY: still ? 0 : -d * 118, opacity: gsap.utils.clamp(0, 1, (0.56 - Math.abs(d)) / 0.12) });
    });
    const go = (n: number) => gsap.to(st, { a: n, duration: still ? 0 : 0.6, ease: 'power3.out', overwrite: true, onUpdate: put, onComplete: put });
    const auto = spin.querySelector<HTMLButtonElement>('[data-auto]')!; auto.hidden = still;
    const pause = (p: boolean) => { off = p; auto.setAttribute('aria-pressed', String(p)); auto.setAttribute('aria-label', p ? 'หมุนต่อ' : 'หยุดหมุน'); if (p) { vel = 0; go(Math.round(st.a)); } else gsap.killTweensOf(st); };
    auto.addEventListener('click', () => pause(!off));
    $$<HTMLButtonElement>('[data-turn]', spin).forEach((b) => b.addEventListener('click', () => { const t = Math.round(st.a) + Number(b.dataset.turn); pause(true); go(t); }));
    v.addEventListener('pointerenter', (e) => (over = e.pointerType === 'mouse')); v.addEventListener('pointerleave', () => (over = false));
    v.addEventListener('pointerdown', (e) => { down = true; x0 = e.clientX; a0 = st.a; vel = 0; gsap.killTweensOf(st); v.setPointerCapture(e.pointerId); });
    let t0 = 0;
    v.addEventListener('pointermove', (e) => { if (!down) return; const n = a0 - (e.clientX - x0) / (v.clientWidth * 0.42), dt = Math.max(8, e.timeStamp - t0) / 1000; t0 = e.timeStamp; vel = gsap.utils.clamp(-9, 9, vel * 0.6 + ((n - st.a) / dt) * 0.4); st.a = n; put(); });
    ['pointerup', 'pointercancel'].forEach((n) => v.addEventListener(n, () => { if (!down) return; down = false; if (off) go(Math.round(st.a + vel * 0.15)); }));
    new IntersectionObserver(([e]) => (seen = e.isIntersecting), { threshold: 0.2 }).observe(v);
    if (!still) gsap.ticker.add((_t, ms) => { if (off || down || !seen) return; const s = Math.min(ms, 50) / 1000; vel += ((over ? SLOW : FAST) - vel) * Math.min(1, s * 4); st.a += vel * s; put(); });
    put();
  }
  // ห้องจิ๋ว: แว่นขยาย
  const room = $('#room');
  if (room && wide) {
    const img = room.querySelector('img')!, lens = room.querySelector<HTMLElement>('.room__lens')!, Z = 1.9, p = { x: 0.665, y: 0.36 };
    const put = () => { const w = img.clientWidth, h = img.clientHeight, d = lens.clientWidth / 2; lens.style.cssText = `--x:${p.x * 100}%;--y:${p.y * 100}%;--bw:${w * Z}px;--bx:${d - p.x * w * Z}px;--by:${d - p.y * h * Z}px`; };
    img.addEventListener('load', put); addEventListener('resize', put); put();
    room.addEventListener('pointermove', (e) => { const b = img.getBoundingClientRect(); gsap.to(p, { x: (e.clientX - b.left) / b.width, y: (e.clientY - b.top) / b.height, duration: still ? 0 : 0.35, ease: 'power3.out', overwrite: true, onUpdate: put }); });
  }
  $$('.fold').forEach((f) => f.addEventListener('click', () => f.setAttribute('aria-expanded', String(f.getAttribute('aria-expanded') !== 'true'))));
  if (still) return;
  gsap.from('.tiny > *', { y: 40, opacity: 0, stagger: 0.07, duration: 0.7, ease: 'power3.out', clearProps: 'transform,opacity', scrollTrigger: { trigger: '.tiny', start: 'top 88%', once: true } });
}

function finale() {
  const pin = $('.fin'), open = $('#letterOpen'), top = $('.letter__f--top'), bot = $('.letter__f--bot');
  if (!pin || !open) return;
  if (!still) {
    gsap.timeline({ scrollTrigger: { trigger: pin, start: 'top top', end: 'bottom bottom', scrub: 0.5 } })
      .to(open, { autoAlpha: 0, duration: 0.12 }, 0.12)
      .fromTo(top, { rotationX: -180 }, { rotationX: 0, duration: 0.45, ease: 'power1.inOut' }, 0.12)
      .fromTo(bot, { rotationX: 179 }, { rotationX: 0, duration: 0.42, ease: 'power1.inOut' }, 0.45)
      .fromTo('#letter', { rotation: -5, scale: 0.92 }, { rotation: 0, scale: 1, duration: 0.8 }, 0)
      .fromTo('#offCord', { yPercent: -130 }, { yPercent: 0, duration: 0.18, ease: 'back.out(2)' }, 0.8);
    open.addEventListener('click', () => {
      const o = { y: scrollY }, end = pin.offsetTop + pin.offsetHeight - innerHeight;
      gsap.to(o, { y: end, duration: 1.9, ease: 'power2.inOut', onUpdate: () => window.scrollTo({ top: o.y, behavior: 'instant' as ScrollBehavior }) });
    });
  }
  $('#copyMail')?.addEventListener('click', async (e) => {
    const b = e.currentTarget as HTMLElement, old = b.innerHTML;
    try { await navigator.clipboard.writeText(b.dataset.mail!); b.textContent = document.documentElement.dataset.lang === 'en' ? 'Copied' : 'คัดลอกแล้ว'; } catch { b.textContent = 'Ctrl+C'; }
    setTimeout(() => (b.innerHTML = old), 1800);
  });

  const dark = $<HTMLDialogElement>('#dark')!, room = $('#darkRoom')!, cord = $('#offCord')!;
  const R = () => Math.min(innerWidth, innerHeight) * (wide ? 0.21 : 0.3);
  const mx = gsap.quickTo(room, '--mx', { duration: 0.35, ease: 'power3', unit: 'px' } as gsap.TweenVars);
  const pos = { x: innerWidth / 2, y: innerHeight * 0.42 };
  let tour: gsap.core.Tween | null = null; void mx;
  const put = () => { room.style.setProperty('--mx', `${pos.x}px`); room.style.setProperty('--my', `${pos.y}px`); };
  const aim = (x: number, y: number) => gsap.to(pos, { x, y, duration: 0.4, ease: 'power3.out', overwrite: true, onUpdate: put });
  dark.addEventListener('pointermove', (e) => { tour?.kill(); aim(e.clientX, e.clientY); });
  dark.addEventListener('pointerdown', (e) => { tour?.kill(); aim(e.clientX, e.clientY); });
  cord.addEventListener('click', () => {
    const off = () => {
      $$<HTMLImageElement>('img[data-src]', room).forEach((i) => { if (!i.src) i.src = i.dataset.src!; });
      dark.showModal(); Object.assign(pos, { x: innerWidth * 0.3, y: innerHeight * 0.35 }); put();
      if (still) { room.style.clipPath = 'none'; dark.style.cursor = 'auto'; return; }
      gsap.fromTo(room, { '--r': '0px' }, { '--r': `${R()}px`, duration: 0.7, delay: 0.5, ease: 'back.out(1.6)' });
      tour = gsap.to(pos, { x: innerWidth * 0.68, y: innerHeight * 0.5, duration: 3, repeat: -1, yoyo: true, ease: 'sine.inOut', onUpdate: put });
    };
    if (still) return off();
    gsap.timeline().to(cord, { y: 34, duration: 0.14, ease: 'power2.out' }).add(off).to(cord, { y: 0, duration: 0.8, ease: 'elastic.out(1,.4)' });
  });
  dark.addEventListener('close', () => tour?.kill());
  $('#lightsOn')?.addEventListener('click', () => { dark.close(); window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior }); });
}

// บินไปกัวลาลัมเปอร์ ช่วงท้ายค้างรูปไว้ให้ดูก่อนปล่อยเลื่อนต่อ
function fly() {
  const f = $('#fly'); if (!f || still) return; f.classList.add('is-live');
  const vw = (n: number) => () => (innerWidth * n) / 100, vh = (n: number) => () => (innerHeight * n) / 100;
  $$('.fly__c', f).forEach((c) => gsap.fromTo(c, { x: 0 }, { x: vw(-55 * Number(c.dataset.s)), ease: 'none', scrollTrigger: { trigger: f, start: 'top bottom', end: 'bottom top', scrub: 0.6, invalidateOnRefresh: true } }));
  gsap.set('.fly__side > *', { x: vw(40), autoAlpha: 0 });
  gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: f, start: 'top top', end: 'bottom bottom', scrub: 0.6, invalidateOnRefresh: true } })
    .fromTo('.fly__win i', { yPercent: 0 }, { yPercent: -90, duration: 1.4, ease: 'power1.inOut' }, 0)
    .to('.fly__say', { autoAlpha: 0, duration: 0.5 }, 1.5)
    .to('.fly__cabin', { scale: 9, duration: 1.8, ease: 'power2.in' }, 1.5)
    .to('.fly__cabin', { autoAlpha: 0, duration: 0.2 }, 3.1)
    .fromTo('.fly__w--a', { x: vw(4) }, { x: vw(-120), duration: 3, ease: 'power1.in' }, 2.3)
    .fromTo('.fly__p', { x: vw(-45), y: vh(22), rotation: 8, scale: 0.7 }, { x: vw(34), y: vh(-4), rotation: -8, scale: 1.15, duration: 2.2, ease: 'power1.out' }, 2.5)
    .to('.fly__p', { x: vw(125), y: vh(-34), rotation: -14, scale: 0.8, duration: 1.7, ease: 'power1.in' }, 4.7)
    .fromTo('.fly__w--b', { x: vw(115) }, { x: 0, duration: 2.2, ease: 'power2.out' }, 4)
    .fromTo('.fly__sun', { x: 0, y: 0 }, { x: () => (wide ? innerWidth * -0.14 : 0), y: () => (wide ? innerHeight * 0.1 : innerHeight * 0.17), duration: 2, ease: 'power1.inOut' }, 5)
    .to('.fly__c', { autoAlpha: 0, duration: 0.9 }, 5.2)
    .fromTo('.fly__team', { y: vh(100) }, { y: 0, duration: 1.8, ease: 'back.out(1.1)' }, 5.4)
    .to('.fly__side > *', { x: 0, autoAlpha: 1, stagger: 0.25, duration: 1, ease: 'power2.out' }, 6.3)
    .fromTo('.fly__sun i', { rotation: 0 }, { rotation: 400, duration: 9.6 }, 0)
    .to({}, { duration: 1.6 });
}

export function initScenes() { posters(); fly(); about(); certs(); rounds(); teach(); stage(); hobby(); finale(); skipper(); }
