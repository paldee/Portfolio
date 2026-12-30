// ฉากเล่นของแต่ละงาน งานละแบบ ใช้ข้อมูลจริงของโปรเจกต์
import gsap from 'gsap';
import { Draggable } from 'gsap/Draggable';
import { dots } from './work';
gsap.registerPlugin(Draggable);
const $$ = <T extends Element = HTMLElement>(s: string, r: ParentNode) => [...r.querySelectorAll<T>(s)];
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const en = () => document.documentElement.dataset.lang === 'en';
const tr = (th: string, e: string) => `<span class="lang-th">${th}</span><span class="lang-en">${e}</span>`;
const nf = (n: number) => n.toLocaleString('en-US');
type Stop = () => void;
const cache: Record<string, Promise<any>> = {};
const load = (u: string, bin = false) => (cache[u] ??= fetch(u).then((r) => (bin ? r.arrayBuffer() : r.json())));
function fit(cv: HTMLCanvasElement) {
  const d = Math.min(devicePixelRatio || 1, 2), w = cv.clientWidth, h = cv.clientHeight;
  cv.width = w * d; cv.height = h * d; const g = cv.getContext('2d')!; g.setTransform(d, 0, 0, d, 0, 0); return { g, w, h };
}
const ink = (el: Element, v: string) => getComputedStyle(el).getPropertyValue(v).trim();

const P: Record<string, (el: HTMLElement, on: (t: EventTarget, e: string, f: (e: any) => void) => void) => Stop | void> = {
  agri(el, on) {
    const files = $$<HTMLButtonElement>('[data-file]', el), nodes = $$('[data-node]', el), end = el.querySelector<HTMLElement>('[data-end]')!, rows = el.querySelector('[data-rows]')!;
    const cv = el.querySelector<HTMLCanvasElement>('canvas')!; let sent = 0, busy = 0; const tl: gsap.core.Animation[] = [];
    const draw = (k: number, a: number, b: number) => {
      const { g } = fit(cv), base = cv.getBoundingClientRect(), pt = (n: number) => { const r = nodes[n].querySelector('i')!.getBoundingClientRect(); return [r.left - base.left + r.width / 2, r.top - base.top + r.height / 2]; };
      const [x0, y0] = pt(a), [x1, y1] = pt(b); g.fillStyle = ink(el, '--hi');
      for (let i = 0; i < 26; i++) { const q = Math.max(0, Math.min(1, k * 1.5 - (i / 26) * 0.5)); if (q <= 0 || q >= 1) continue; const wob = Math.sin(i * 9.1) * 9 * Math.sin(q * 3.14); g.beginPath(); g.arc(x0 + (x1 - x0) * q + (y1 === y0 ? 0 : wob), y0 + (y1 - y0) * q + (y1 === y0 ? wob : 0), 3.2, 0, 7); g.fill(); }
    };
    const run = (f: HTMLButtonElement) => {
      if (f.disabled) return; f.disabled = true; busy++;
      const s3 = nodes[0].querySelector('i')!.getBoundingClientRect(), r = f.getBoundingClientRect(), x = +gsap.getProperty(f, 'x'), y = +gsap.getProperty(f, 'y');
      const T = gsap.timeline(); tl.push(T);
      T.to(f, { x: x + s3.left + s3.width / 2 - r.left - r.width / 2, y: y + s3.top + s3.height / 2 - r.top - r.height / 2, scale: 0.15, opacity: 0, duration: still ? 0 : 0.5, ease: 'power3.in' });
      nodes.forEach((n, i) => { T.call(() => { n.classList.add('is-hot'); gsap.fromTo(n.querySelector('i'), { scale: 1.35 }, { scale: 1, duration: 0.6, ease: 'elastic.out(1,.4)' }); }); if (i < nodes.length - 1 && !still) { const o = { k: 0 }; T.to(o, { k: 1, duration: 0.55, ease: 'none', onUpdate: () => draw(o.k, i, i + 1) }); } });
      T.call(() => { sent++; busy--; nodes[4].style.setProperty('--fill', `${(sent / 3) * 100}%`); fit(cv); if (!busy && sent < 3) nodes.slice(0, 4).forEach((n) => n.classList.remove('is-hot')); if (sent === 3) { end.classList.add('is-in'); const o = { n: 0 }; gsap.to(o, { n: 170000, duration: still ? 0 : 1.4, ease: 'power2.out', onUpdate: () => (rows.textContent = `${nf(Math.round(o.n))}+`) }); } });
    };
    files.forEach((f) => on(f, 'click', () => run(f)));
    const D = Draggable.create(files, { type: 'x,y', dragClickables: true, minimumMovement: 6, onDrag() { nodes[0].classList.toggle('is-over', this.hitTest(nodes[0], '20%')); }, onRelease() { nodes[0].classList.remove('is-over'); }, onDragEnd() { if (this.hitTest(nodes[0], '20%')) run(this.target); else gsap.to(this.target, { x: 0, y: 0, duration: 0.6, ease: 'elastic.out(1,.6)' }); } });
    on(el.querySelector('[data-again]')!, 'click', () => { sent = 0; tl.forEach((t) => t.kill()); files.forEach((f) => { f.disabled = false; gsap.fromTo(f, { x: 0, y: -30, scale: 1, opacity: 0 }, { y: 0, opacity: 1, duration: 0.4 }); }); nodes.forEach((n) => { n.classList.remove('is-hot'); n.style.removeProperty('--fill'); }); end.classList.remove('is-in'); });
    return () => { D.forEach((d) => d.kill()); tl.forEach((t) => t.kill()); };
  },
  bi(el, on) {
    const lanes = $$('[data-lane]', el), go = el.querySelector<HTMLButtonElement>('[data-go]')!, ui = el.querySelector<HTMLElement>('[data-ui]')!; let tw: gsap.core.Tween[] = [];
    on(go, 'click', () => {
      tw.forEach((t) => t.kill()); ui.classList.remove('is-in');
      tw = lanes.map((L, k) => {
        const s = +L.dataset.lane!, out = L.querySelector('output b')!, bar = L.querySelector<HTMLElement>('.lane__track i')!, li = $$('li', L), o = { t: 0 }; L.classList.remove('is-done');
        return gsap.to(o, { t: s, duration: still ? 0.01 : s / 4, ease: 'none', onUpdate: () => { out.textContent = o.t.toFixed(1); bar.style.transform = `scaleX(${o.t / 32.4})`; li.forEach((x, i) => x.classList.toggle('is-on', o.t / s > i / li.length)); }, onComplete: () => { L.classList.add('is-done'); if (k === 1) ui.classList.add('is-in'); } });
      });
    });
    return () => tw.forEach((t) => t.kill());
  },
  cuts(el, on) {
    const b = $$<HTMLButtonElement>('.cuts__steps button', el), p = $$('.cuts__txt p', el), n = el.querySelector('[data-sec]')!, o = { v: 32.4 };
    b.forEach((x, i) => on(x, 'click', () => { b.forEach((y, k) => { y.setAttribute('aria-pressed', String(k === i)); y.classList.toggle('is-past', k < i); }); p.forEach((y, k) => (y.hidden = k !== i)); gsap.to(o, { v: +x.dataset.v!, duration: still ? 0 : 0.6, overwrite: true, onUpdate: () => (n.textContent = o.v.toFixed(1)), onComplete: () => (n.textContent = x.dataset.l!) }); }));
  },
  ab(el, on) { const r = el.querySelector<HTMLInputElement>('input')!, x = el.querySelector<HTMLElement>('.ab__box')!; on(r, 'input', () => x.style.setProperty('--c', `${r.value}%`)); },
  shabu(el, on) {
    const q = <T extends HTMLElement = HTMLElement>(s: string) => el.querySelector<T>(s)!, items = $$<HTMLButtonElement>('[data-item]', el);
    let cart = new Map<HTMLElement, number>(), kitchen = new Map<HTMLElement, number>(), sub = 0; const t8 = q('[data-t="8"]'), fl = q('[data-floor]');
    const bump = (n: HTMLElement) => !still && gsap.fromTo(n, { scale: 1.04 }, { scale: 1, duration: 0.5, ease: 'back.out(3)' });
    const bill = (s: number) => { const svc = s * 0.1, vat = (s + svc) * 0.07; ([['[data-sub]', s], ['[data-svc]', svc], ['[data-vat]', vat], ['[data-total]', s + svc + vat]] as [string, number][]).forEach(([k, v]) => (q(k).textContent = v.toFixed(2))); };
    const badges = () => { items.forEach((i) => { const e = i.querySelector('em')!, n = cart.get(i); e.hidden = !n; e.textContent = n ? `×${n}` : ''; }); q<HTMLButtonElement>('[data-send]').disabled = !cart.size; };
    items.forEach((i) => on(i, 'click', () => { if (t8.dataset.s === 'paid') { t8.dataset.s = ''; sub = 0; bill(0); } cart.set(i, (cart.get(i) ?? 0) + 1); badges(); fl.innerHTML = tr('T8 กำลังเลือกอยู่', 'T8 is choosing'); }));
    on(q('[data-send]'), 'click', () => { cart.forEach((n, i) => kitchen.set(i, (kitchen.get(i) ?? 0) + n)); cart = new Map(); badges(); q('[data-ticket]').innerHTML = `<b>${tr('โต๊ะ 8', 'Table 8')}</b><ul>${[...kitchen].map(([i, n]) => `<li>${tr(i.dataset.th!, i.dataset.en!)} ×${n}</li>`).join('')}</ul>`; if (!still) gsap.fromTo(q('[data-ticket]'), { yPercent: -30, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.5, ease: 'back.out(1.6)' }); q<HTMLButtonElement>('[data-serve]').disabled = false; fl.innerHTML = tr('T8 รออาหาร', 'T8 is waiting for food'); bump(q('.scr--kitchen')); });
    on(q('[data-serve]'), 'click', () => { kitchen.forEach((n, i) => (sub += n * +i.dataset.price!)); kitchen = new Map(); q('[data-ticket]').innerHTML = `<p class="mut">${tr('ส่งครบแล้ว', 'All served')}</p>`; q<HTMLButtonElement>('[data-serve]').disabled = true; q<HTMLButtonElement>('[data-pay]').disabled = false; bill(sub); fl.innerHTML = tr('T8 กำลังกิน', 'T8 is eating'); bump(q('.scr--cash')); });
    on(q('[data-pay]'), 'click', () => { t8.dataset.s = 'paid'; q<HTMLButtonElement>('[data-pay]').disabled = true; fl.innerHTML = tr('T8 จ่ายแล้ว สีเปลี่ยนให้เอง', 'T8 has paid, the colour changed by itself'); bump(q('.scr--floor')); });
  },
  sea(el, on) {
    const cv = el.querySelector<HTMLCanvasElement>('canvas')!, r = el.querySelector<HTMLInputElement>('[data-speed]')!, kn = el.querySelector('[data-kn]')!, hit = el.querySelector('[data-hit]')!, miss = el.querySelector('[data-miss]')!, tip = el.querySelector('[data-tip]')!; let B: Uint8Array | null = null, touched = false, raf = 0;
    const draw = () => {
      raf = 0; if (!B) return; const { g, w, h } = fit(cv), lim = +r.value * 10; let a = 0, b = 0;
      g.strokeStyle = 'rgba(238,240,234,.12)'; g.lineWidth = 1; g.fillStyle = 'rgba(238,240,234,.5)'; g.font = '12px sans-serif';
      for (let lo = 95; lo <= 120; lo += 5) { const x = ((lo - 95) / 27) * w; g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); g.fillText(`${lo}°E`, x + 5, h - 8); }
      for (let la = 5; la <= 20; la += 5) { const y = h - (la / 22) * h; g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
      const off = new Path2D(), ok = new Path2D(), bad = new Path2D();
      for (let i = 0; i < B.length; i += 4) { const x = ((B[i] + ((i * 7) % 11) / 11) / 256) * w, y = h - ((B[i + 1] + ((i * 5) % 13) / 13) / 256) * h, inn = B[i + 2] <= lim, s = B[i + 3]; if (inn) s ? a++ : b++; const p = !inn ? off : s ? ok : bad, z = inn && s ? 2.6 : 1.4; p.moveTo(x + z, y); p.arc(x, y, z, 0, 7); }
      g.fillStyle = 'rgba(147,199,204,.2)'; g.fill(off); g.fillStyle = 'rgba(238,240,234,.62)'; g.fill(bad); g.fillStyle = '#ff6b52'; g.fill(ok);
      hit.textContent = nf(a); miss.textContent = nf(b); kn.textContent = String(+r.value);
      const v = +r.value; tip.innerHTML = !touched ? tr('ตอนนี้เตือนทุกลำ เลยผิดเป็นหมื่น ลองลากลงมา', 'Right now it alerts on everything. Drag it down.') : v > 8 ? tr('ยังเตือนมั่วอยู่ ลากลงอีก', 'Still far too jumpy. Keep going.') : v > 4.5 ? tr('เริ่มเห็นเค้าแล้ว เรือปกติส่วนใหญ่วิ่งเร็วกว่านี้', 'Getting there. Most normal ships go faster than this.') : v >= 3 ? tr('ตรงนี้แหละที่ข้อมูลบอก เรือต้องสงสัยกองกันอยู่ที่ 0–4 นอต', 'This is what the data shows: suspicious ships bunch up at 0–4 knots.') : tr('แทบไม่เตือนผิดแล้ว แต่ก็ปล่อยหลุดไปเยอะ', 'Hardly any false alarms, but plenty slip through.');
    };
    const ask = () => { if (!raf) raf = requestAnimationFrame(draw); };
    load('/data/ships.bin', true).then((b) => { B = new Uint8Array(b); ask(); });
    on(r, 'input', () => { touched = true; ask(); }); on(window, 'resize', ask); return () => cancelAnimationFrame(raf);
  },
  book(el, on) {
    const cv = el.querySelector<HTMLCanvasElement>('canvas')!, box = el.querySelector<HTMLElement>('.book__pages')!, tag = el.querySelector<HTMLElement>('.book__tag')!, qs = $$<HTMLButtonElement>('[data-q]', el), as = $$('[data-a]', el), hint = el.querySelector<HTMLElement>('[data-hint]')!;
    const books: [string, number][] = JSON.parse(el.dataset.books!), cells: { b: number; p: number; x: number; y: number }[] = []; let s = 10, lit = new Set<number>(), tried = new Set<number>(), hov = -1, scan = -1, tw: gsap.core.Tween | null = null; const o = { k: 0 };
    const D = books.findIndex((b) => b[0] === 'DSBA 2565'), first = books.slice(0, D).reduce((a, b) => a + b[1], 0);
    const layout = () => {
      const w = box.clientWidth; s = Math.max(6.5, Math.sqrt((w * (innerWidth < 860 ? 560 : 470)) / (3689 * 1.42))); cells.length = 0; let x = 0, y = 0; const cols = Math.floor(w / s);
      books.forEach(([, n], b) => { for (let p = 1; p <= n; p++) { cells.push({ b, p, x: x * s, y: y * s * 1.35 }); if (++x >= cols) { x = 0; y++; } } }); cv.style.height = `${(y + 1) * s * 1.35}px`; draw();
    };
    const draw = () => {
      const { g } = fit(cv), hi = ink(el, '--hi'), base = ink(el, '--ink');
      cells.forEach((c, i) => { const on1 = lit.has(i), z = on1 ? 1.6 : i === hov ? 1.5 : 1; g.globalAlpha = on1 || i === hov ? 1 : tried.has(i) ? 0.08 : Math.abs(i - scan) < 90 && scan >= 0 ? 0.9 : c.b % 2 ? 0.2 : 0.3; g.fillStyle = on1 || (scan >= 0 && Math.abs(i - scan) < 90) ? hi : base; const W = s * 0.78 * z, H = s * 1.1 * z; g.fillRect(c.x + (s * 0.78 - W) / 2, c.y + (s * 1.1 - H) / 2, W, H); }); g.globalAlpha = 1;
      g.fillStyle = hi; lit.forEach((i) => { const c = cells[i]; g.fillRect(c.x - s * 0.24, c.y - s * 0.33, s * 1.25, s * 1.76); });
    };
    const at = (e: PointerEvent) => { const r = cv.getBoundingClientRect(), cols = Math.floor(box.clientWidth / s), i = Math.floor((e.clientY - r.top) / (s * 1.35)) * cols + Math.floor((e.clientX - r.left) / s); return i >= 0 && i < cells.length ? i : -1; };
    on(cv, 'pointermove', (e) => { const i = at(e); if (i === hov) return; hov = i; tag.hidden = i < 0; if (i >= 0) { const c = cells[i]; tag.textContent = `${books[c.b][0]} ${en() ? 'p.' : 'หน้า'} ${c.p}`; tag.style.left = `${Math.min(c.x, box.clientWidth - 150)}px`; tag.style.top = `${c.y}px`; } draw(); });
    on(cv, 'pointerleave', () => { hov = -1; tag.hidden = true; draw(); });
    on(cv, 'click', (e) => { const i = at(e); if (i < 0) return; tried.add(i); as.forEach((a) => (a.hidden = true)); hint.hidden = false; const n = tried.size; hint.innerHTML = lit.has(i) ? tr('ใช่หน้านี้แหละ แต่จิ้งจกบอกให้แล้ว', 'That is the page, though the gecko told you.') : tr(`เปิดไปแล้ว ${n} หน้า เหลืออีก ${nf(3689 - n)} หน้า${n > 2 ? ' ถามจิ้งจกเถอะ' : ''}`, `${n} opened, ${nf(3689 - n)} to go.${n > 2 ? ' Just ask the gecko.' : ''}`); draw(); });
    qs.forEach((b, k) => on(b, 'click', () => { tw?.kill(); lit = new Set(); qs.forEach((x) => x.setAttribute('aria-pressed', String(x === b))); hint.hidden = true; as.forEach((a) => (a.hidden = true)); o.k = 0; tw = gsap.to(o, { k: 1, duration: still ? 0.01 : 0.45, ease: 'none', onUpdate: () => { scan = o.k * cells.length; draw(); }, onComplete: () => { scan = -1; lit = new Set(b.dataset.p!.split(',').map((p) => first + +p - 1)); draw(); as[k].hidden = false; if (!still) gsap.from(as[k], { y: 16, opacity: 0, duration: 0.4 }); } }); }));
    on(window, 'resize', layout); layout(); return () => tw?.kill();
  },
  rival(el, on) {
    const r = el.querySelector<HTMLInputElement>('input')!, g = el.querySelector<HTMLElement>('[data-guess]')!, real = el.querySelector<HTMLElement>('[data-real]')!, t = el.querySelector('[data-gv]')!, v = el.querySelector('[data-verdict]')!, b = el.querySelector<HTMLButtonElement>('[data-reveal]')!;
    const set = () => { g.style.width = `${+r.value / 3}%`; if (!b.disabled) t.textContent = `$${r.value}M?`; }; set(); on(r, 'input', set);
    on(b, 'click', () => { b.disabled = true; r.disabled = true; el.classList.add('is-open'); const o = { n: 0 }, d = +r.value - 235; gsap.to(o, { n: 235, duration: still ? 0 : 1.3, ease: 'expo.out', onUpdate: () => { real.style.width = `${o.n / 3}%`; t.textContent = `$${Math.round(o.n)}M`; } }); v.innerHTML = Math.abs(d) <= 15 ? tr('ใกล้มาก Artisans ทำได้ $235M เป็นสองเท่าของเรา', 'Very close. Artisans made $235M, twice what we did.') : d < 0 ? tr(`ไกลกว่าที่คิดอีก $${-d}M เขาใหญ่กว่าเราสองเท่า`, `They are $${-d}M further ahead than you guessed. Twice our size.`) : tr(`ไม่ถึงขนาดนั้น แต่ $235M ก็ใหญ่กว่าเราสองเท่าแล้ว`, 'Not quite that far, but $235M is still twice our size.'); });
  },
  tabs(el, on) { const b = $$<HTMLButtonElement>('.tabs__b button', el), f = $$('figure', el); b.forEach((x, i) => on(x, 'click', () => { b.forEach((y, k) => y.setAttribute('aria-pressed', String(k === i))); f.forEach((y, k) => y.classList.toggle('is-on', k === i)); })); },
  duel(el, on) {
    const K = ['XOne', 'PS4', '3DS', 'PC', 'PSV'], cv = el.querySelector<HTMLCanvasElement>('canvas')!, b = $$<HTMLButtonElement>('[data-c]', el), v = el.querySelector('[data-v]')!, L = el.querySelector<HTMLElement>('[data-l]')!, M = el.querySelector<HTMLElement>('[data-m]')!; let sel = ['XOne', 'PS4'], G: Record<string, number[]> | null = null;
    // Tamhane's T2 จากรายงาน: [ต่างเฉลี่ย, ล่าง, บน] ของตัวแรกลบตัวหลัง
    const T2: Record<string, [number, number, number]> = { 'XOne-PS4': [0.10247, -0.0513, 0.2562], 'XOne-3DS': [0.23561, 0.0959, 0.3753], 'XOne-PC': [0.2934, 0.165, 0.4218], 'XOne-PSV': [0.35134, 0.2263, 0.4764], 'PS4-3DS': [0.13314, 0.0217, 0.2446], 'PS4-PC': [0.19093, 0.0942, 0.2877], 'PS4-PSV': [0.24887, 0.1567, 0.341], '3DS-PC': [0.05778, -0.0141, 0.1296], '3DS-PSV': [0.11573, 0.0502, 0.1812], 'PC-PSV': [0.05794, 0.0235, 0.0924] };
    const nm = (k: string) => b.find((x) => x.dataset.c === k)!.textContent;
    const draw = () => {
      if (!G) return; const { g, w, h } = fit(cv), rh = h / 5, X = (s: number) => 8 + Math.sqrt(s / 5.77) * (w - 24), hi = ink(el, '--hi'), base = ink(el, '--ink');
      K.forEach((k, r) => { const on1 = sel.includes(k), a = G![k]; g.fillStyle = on1 ? hi : base; g.globalAlpha = on1 ? 0.75 : 0.16; g.beginPath(); a.forEach((s, i) => { const y = rh * (r + 0.5) + Math.sin(i * 12.9898) * rh * 0.34, x = X(s) + Math.sin(i * 78.2) * 3; g.moveTo(x + 2.4, y); g.arc(x, y, 2.4, 0, 7); }); g.fill(); const m = X(a.reduce((q, c) => q + c, 0) / a.length); g.globalAlpha = on1 ? 1 : 0.35; g.fillStyle = base; g.fillRect(m - 1.5, rh * r + rh * 0.08, 3, rh * 0.84); }); g.globalAlpha = 1;
      const p = K.filter((k) => sel.includes(k)), d = T2[p.join('-')]; if (!d) return; const pc = (x: number) => 50 + x * 100, sig = d[1] > 0; L.style.left = `${pc(d[1])}%`; L.style.width = `${(d[2] - d[1]) * 100}%`; M.style.left = `${pc(d[0])}%`;
      const many = Math.round(d[0] * 1e6 / 1000) * 1000; v.innerHTML = sig ? tr(`<b>${nm(p[0])} ชนะ</b> ขายเฉลี่ยต่อเกมมากกว่า ${nm(p[1])} ราว ${nf(many)} ชุด`, `<b>${nm(p[0])} wins</b>, selling about ${nf(many)} more copies per game than ${nm(p[1])}`) : tr(`<b>ยังตัดสินไม่ได้</b> ${nm(p[0])} กับ ${nm(p[1])} ต่างกันไม่พอจะสรุป`, `<b>Too close to call</b> between ${nm(p[0])} and ${nm(p[1])}`);
    };
    b.forEach((x) => on(x, 'click', () => { const k = x.dataset.c!; if (sel.includes(k)) return; sel = [sel[1], k]; b.forEach((y) => y.setAttribute('aria-pressed', String(sel.includes(y.dataset.c!)))); draw(); }));
    load('/data/games.json').then((j) => { G = j; draw(); }); on(window, 'resize', draw);
  },
};

export function startPlays(story: HTMLElement): Stop {
  const ac = new AbortController(), stops: Stop[] = [];
  $$('[data-play]', story).forEach((el) => { const s = P[el.dataset.play!]?.(el, (t, e, f) => t.addEventListener(e, f as EventListener, { signal: ac.signal })); if (s) stops.push(s); });
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (!e.isIntersecting) return; io.unobserve(e.target); const c = e.target as HTMLCanvasElement, o = { p: 0 }; if (still) dots(c); else gsap.to(o, { p: 1, duration: 1.2, ease: 'power2.inOut', onUpdate: () => dots(c, o.p) }); }), { threshold: 0.3 });
  $$('canvas[data-lazy]', story).forEach((c) => io.observe(c));
  return () => { ac.abort(); io.disconnect(); stops.forEach((s) => s()); };
}
