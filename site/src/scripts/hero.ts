import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

import { createPortrait } from './portrait';

gsap.registerPlugin(ScrollTrigger);

export function initHero() {
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---------- Active Navbar Section Highlight ----------
  const navLinks = [...document.querySelectorAll<HTMLAnchorElement>('[data-nav-section]')];
  const navObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const id = entry.target.id;
          navLinks.forEach((lnk) => lnk.classList.toggle('is-current', lnk.dataset.navSection === id));
        }
      });
    },
    { rootMargin: '-32% 0px -52% 0px', threshold: 0.04 }
  );
  ['work', 'honors', 'people', 'hobby', 'contact'].forEach((id) => {
    const el = document.getElementById(id);
    if (el) navObserver.observe(el);
  });

  // ---------- Act 1: Scroll-Locked Lamp Pull Ritual + quickTo 3D Mouse Parallax ----------
  const hero = document.querySelector<HTMLElement>('#top');
  const lightFlood = document.querySelector<HTMLElement>('#heroLightFlood');
  const lampBtn = document.querySelector<HTMLButtonElement>('#lampToggleBtn');
  const lampCord = document.querySelector<HTMLElement>('#lampCord');
  const dimGuide = document.querySelector<HTMLElement>('#heroDimGuide');
  const cv = document.querySelector<HTMLCanvasElement>('#heroDots');
  const portrait = cv && hero ? createPortrait(cv, hero, prefersReduced) : null;
  let isLit = false;

  const updateScrollLock = (locked: boolean) => {
    document.body.classList.toggle('is-scroll-locked', !prefersReduced && locked);
  };

  const setLampLabels = (lit: boolean) => {
    lampBtn?.setAttribute('aria-pressed', lit ? 'true' : 'false');
    lampBtn?.querySelectorAll<HTMLElement>('[data-label-lit]').forEach((el) => {
      el.textContent = lit ? el.dataset.labelLit || '' : el.dataset.labelUnlit || '';
    });
  };

  // แสงออกจากหัวโคมจริง ไม่ว่าจอกว้างเท่าไหร่
  const origin = () => { const b = lampBtn!.querySelector('.lamp-bead')!.getBoundingClientRect(), h = hero!.getBoundingClientRect(); return `${b.left + b.width / 2 - h.left}px ${b.top + b.height / 2 - h.top}px`; };
  const setLamp = (next: boolean, instant = false) => {
    if (!hero || isLit === next) return;
    isLit = next;
    hero.dataset.lit = next ? 'true' : 'false';
    setLampLabels(next);
    updateScrollLock(!next);
    portrait?.set(next, instant);
    const at = origin();

    if (next) {
      window.scrollTo({ top: 0, behavior: 'auto' });
      setTimeout(() => ScrollTrigger.refresh(), 120);
    }

    if (instant) {
      if (lightFlood) gsap.set(lightFlood, { clipPath: next ? `circle(175% at ${at})` : `circle(0% at ${at})` });
      return;
    }

    const tl = gsap.timeline();
    if (lampCord) {
      tl.fromTo(lampCord, { y: next ? 22 : 10, rotation: next ? 4 : -2 }, { y: 0, rotation: 0, duration: 0.78, ease: 'back.out(2.4)' }, 0);
    }
    if (lightFlood) {
      tl.fromTo(lightFlood, { clipPath: next ? `circle(0% at ${at})` : `circle(175% at ${at})` }, { clipPath: next ? `circle(175% at ${at})` : `circle(0% at ${at})`, duration: next ? 1.05 : 0.65, ease: next ? 'expo.out' : 'power3.inOut' }, 0.04);
    }
  };

  if (!prefersReduced) updateScrollLock(true);
  else setLamp(true, true);

  let dragStartY = 0;
  let dragged = false;
  lampCord?.addEventListener('pointerdown', (e) => { dragStartY = e.clientY; dragged = false; });
  lampCord?.addEventListener('pointermove', (e) => {
    if (!dragStartY) return;
    const dy = e.clientY - dragStartY;
    if (dy > 0 && dy < 72) gsap.set(lampCord, { y: dy * 0.55 });
    if (dy >= 28 && !dragged) {
      dragged = true; dragStartY = 0; gsap.set(lampCord, { y: 0 }); setLamp(!isLit);
    }
  });
  window.addEventListener('pointerup', () => {
    if (dragStartY && !dragged && lampCord) gsap.to(lampCord, { y: 0, duration: 0.3, ease: 'back.out(2)' });
    dragStartY = 0;
  });
  lampBtn?.addEventListener('click', () => { if (!dragged) setLamp(!isLit); dragged = false; });

  // Scroll-attempt cord nudge while dim room is locked
  let lastNudge = 0;
  const nudgeCord = () => {
    if (isLit || prefersReduced) return;
    const now = performance.now();
    if (now - lastNudge < 650) return;
    lastNudge = now;
    if (lampCord) gsap.fromTo(lampCord, { y: 14, rotation: 4 }, { y: 0, rotation: 0, duration: 0.72, ease: 'elastic.out(1.2, 0.45)' });
    if (dimGuide) gsap.fromTo(dimGuide, { scale: 1.04 }, { scale: 1, duration: 0.48, ease: 'power2.out' });
  };
  window.addEventListener('wheel', nudgeCord, { passive: true });
  window.addEventListener('touchmove', nudgeCord, { passive: true });

}
