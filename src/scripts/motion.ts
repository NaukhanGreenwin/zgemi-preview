// v3 motion language: scroll-scrubbed zoom, pinned zoom stages, clip reveals,
// parallax depth, velocity-skew on images, section colour shifts, cursor.
// transform / opacity / clip-path only. Text never skews or tilts.
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

const q = <T extends HTMLElement = HTMLElement>(s: string, r: ParentNode = document) => gsap.utils.toArray<T>(r.querySelectorAll(s));
const hdrH = () => (document.querySelector('[data-hdr]') as HTMLElement)?.offsetHeight || 72;

export function motion(mm: gsap.MatchMedia) {
  // pins must be refreshed top-to-bottom: priority = reverse DOM order (higher refreshes first)
  const pins = q('[data-hpin], [data-zpin], [data-zout], [data-zgrid]');
  const prio = (el: Element) => 100 - pins.indexOf(el as HTMLElement);
  // ---------- all sizes ----------
  // zoom-in images: frame 0.86 -> 1, inner photo 1.25 -> 1
  q('[data-zoom]').forEach((el) => {
    const img = el.querySelector('img');
    const tl = gsap.timeline({ scrollTrigger: { trigger: el, start: 'top bottom', end: 'top 30%', scrub: true } });
    tl.fromTo(el, { scale: 0.86 }, { scale: 1, ease: 'none' }, 0);
    if (img) tl.fromTo(img, { scale: 1.25 }, { scale: 1, ease: 'none' }, 0);
  });

  // mask wipe: photo uncovers left -> right once
  q('[data-wipe]').forEach((el) => {
    const img = el.querySelector('img');
    const tl = gsap.timeline({ scrollTrigger: { trigger: el, start: 'top 85%' } });
    tl.fromTo(el, { clipPath: 'inset(0% 100% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.4, ease: 'expo.inOut' });
    if (img) tl.fromTo(img, { scale: 1.3 }, { scale: 1, duration: 1.8, ease: 'expo.out' }, 0.2);
  });

  // scale reveal for blocks (cards, pillars, counters)
  q('[data-scale]').forEach((el, i) => {
    gsap.fromTo(el, { scale: 0.9, opacity: 0 }, { scale: 1, opacity: 1, duration: 1.3, ease: 'expo.out', delay: (i % 3) * 0.08, scrollTrigger: { trigger: el, start: 'top 90%' } });
  });

  // parallax depth layers: data-depth="0.2" (positive = slower than scroll)
  q('[data-depth]').forEach((el) => {
    const d = parseFloat(el.dataset.depth || '0.15');
    gsap.fromTo(el, { yPercent: d * 50 }, { yPercent: -d * 50, ease: 'none', scrollTrigger: { trigger: el.parentElement || el, start: 'top bottom', end: 'bottom top', scrub: true } });
  });

  // scrubbed progress line + nodes (story timeline)
  q('[data-tline]').forEach((wrap) => {
    const bar = wrap.querySelector<HTMLElement>('[data-tline-bar]');
    if (bar) gsap.fromTo(bar, { scaleY: 0 }, { scaleY: 1, ease: 'none', scrollTrigger: { trigger: wrap, start: 'top 60%', end: 'bottom 60%', scrub: true } });
    q('[data-tstep]', wrap).forEach((s) => {
      ScrollTrigger.create({ trigger: s, start: 'top 78%', end: 'bottom 22%', toggleClass: { targets: s, className: 'is-on' } });
      const ph = s.querySelector('[data-tphoto]');
      if (ph) gsap.fromTo(ph, { clipPath: 'inset(18% 18% 18% 18% round 6px)', scale: 1.08 }, { clipPath: 'inset(0% 0% 0% 0% round 6px)', scale: 1, ease: 'none', scrollTrigger: { trigger: s, start: 'top 90%', end: 'top 35%', scrub: true } });
    });
  });

  // section colour transitions: light sections fade up out of the dark
  q('section.light[data-shift], .light[data-shift]').forEach((el) => {
    gsap.fromTo(el, { backgroundColor: '#0c0c0b', color: '#f2eee7' }, { backgroundColor: '#f2eee7', color: '#0c0c0b', ease: 'none', scrollTrigger: { trigger: el, start: 'top 85%', end: 'top 35%', scrub: true } });
  });

  // sector page hero photo: pushes in as you scroll away
  q('.phero--img .bg').forEach((bg) => {
    gsap.fromTo(bg, { scale: 1, yPercent: 0 }, { scale: 1.18, yPercent: 8, ease: 'none', scrollTrigger: { trigger: bg.parentElement, start: 'top top', end: 'bottom top', scrub: true } });
  });

  // velocity marquee (gsap-driven so scroll speed pushes it)
  q('.mq__t').forEach((t) => {
    t.style.animation = 'none';
    const tw = gsap.to(t, { xPercent: -50, duration: 50, ease: 'none', repeat: -1 });
    let boost = 1;
    ScrollTrigger.create({
      trigger: t, start: 'top bottom', end: 'bottom top',
      onUpdate: (self) => { boost = 1 + Math.min(Math.abs(self.getVelocity()) / 220, 6); gsap.to(tw, { timeScale: boost * (self.direction < 0 ? -1 : 1), duration: 0.2, overwrite: true }); gsap.to(tw, { timeScale: self.direction < 0 ? -1 : 1, duration: 1.2, delay: 0.25, ease: 'power2.out' }); },
    });
  });

  // ---------- desktop / fine pointer ----------
  mm.add('(min-width: 1024px)', () => {
    // pinned full-bleed zoom stage: framed photo grows to full screen, photo zooms in, copy overlays
    q('[data-zpin]').forEach((sec) => {
      const frame = sec.querySelector<HTMLElement>('[data-zpin-frame]');
      const img = frame?.querySelector('img');
      const over = q('[data-zpin-over]', sec);
      const out = q('[data-zpin-out]', sec);
      const veil = sec.querySelector('[data-zpin-veil]');
      const tl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: sec, start: 'top top', end: '+=140%', pin: true, refreshPriority: prio(sec), scrub: 0.8, anticipatePin: 1, invalidateOnRefresh: true } });
      if (frame) tl.fromTo(frame, { clipPath: 'inset(20% 28% 20% 28% round 8px)' }, { clipPath: 'inset(0% 0% 0% 0% round 0px)', duration: 1 }, 0);
      if (img) tl.fromTo(img, { scale: 1.45 }, { scale: 1.08, duration: 1.4 }, 0);
      if (veil) tl.fromTo(veil, { opacity: 0 }, { opacity: 1, duration: 0.6 }, 0.5);
      if (out.length) tl.to(out, { yPercent: -60, opacity: 0, duration: 0.6, stagger: 0.04 }, 0.05);
      if (over.length) tl.fromTo(over, { y: 60, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5, stagger: 0.08 }, 0.7);
      tl.to({}, { duration: 0.25 });
    });

    // zoom-out closing stage: full-screen photo shrinks into a frame, CTA lands inside
    q('[data-zout]').forEach((sec) => {
      const frame = sec.querySelector<HTMLElement>('[data-zout-frame]');
      const img = frame?.querySelector('img');
      const copy = q('[data-zout-copy]', sec);
      const tl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: sec, start: 'top top', end: '+=120%', pin: true, refreshPriority: prio(sec), scrub: 0.8, anticipatePin: 1 } });
      if (frame) tl.fromTo(frame, { clipPath: 'inset(0% 0% 0% 0% round 0px)' }, { clipPath: 'inset(14% 10% 14% 10% round 10px)', duration: 1 }, 0);
      if (img) tl.fromTo(img, { scale: 1.35 }, { scale: 1, duration: 1 }, 0);
      if (copy.length) tl.fromTo(copy, { y: 50, opacity: 0 }, { y: 0, opacity: 1, duration: 0.35, stagger: 0.06 }, 0.25);
      tl.to({}, { duration: 0.2 });
    });

    // zoom grid: centre photo scales to fill the viewport, neighbours fly outward
    q('[data-zgrid]').forEach((sec) => {
      const stage = sec.querySelector<HTMLElement>('[data-zgrid-stage]');
      const hero = sec.querySelector<HTMLElement>('[data-zgrid-hero]');
      const cells = q('[data-zgrid-cell]', sec);
      const copy = q('[data-zgrid-copy]', sec);
      if (!stage || !hero) return;
      const tl = gsap.timeline({ defaults: { ease: 'power1.inOut' }, scrollTrigger: { trigger: sec, start: 'top top', end: '+=160%', pin: true, refreshPriority: prio(sec), scrub: 0.8, anticipatePin: 1, invalidateOnRefresh: true } });
      const s = () => Math.max(innerWidth / hero.offsetWidth, innerHeight / hero.offsetHeight) * 1.02;
      tl.to(hero, { scale: s, duration: 1 }, 0);
      const himg = hero.querySelector('img');
      if (himg) tl.fromTo(himg, { scale: 1.2 }, { scale: 1, duration: 1 }, 0);
      const off = (c: HTMLElement, axis: 'x' | 'y') => {
        const a = c.offsetLeft + c.offsetWidth / 2 - (hero.offsetLeft + hero.offsetWidth / 2);
        const b = c.offsetTop + c.offsetHeight / 2 - (hero.offsetTop + hero.offsetHeight / 2);
        return (axis === 'x' ? a : b) * 1.6;
      };
      cells.forEach((c) => {
        tl.to(c, { x: () => off(c, 'x'), y: () => off(c, 'y'), scale: 1.5, opacity: 0, duration: 1 }, 0);
      });
      const veil = sec.querySelector('[data-zgrid-veil]');
      if (veil) tl.to(veil, { opacity: 1, duration: 0.4 }, 0.6);
      if (copy.length) tl.fromTo(copy, { y: 50, opacity: 0 }, { y: 0, opacity: 1, duration: 0.35, stagger: 0.08, ease: 'power3.out' }, 0.7);
      tl.to({}, { duration: 0.2 });
    });

    // horizontal rail: active card full scale/opacity, others recede
    const pin = document.querySelector<HTMLElement>('[data-hpin]');
    const track = document.querySelector<HTMLElement>('[data-htrack]');
    if (pin && track) {
      const st = ScrollTrigger.getAll().find((t) => t.vars.trigger === pin && t.vars.pin);
      const anim = st?.animation;
      if (anim) {
        q('.scard', track).forEach((c) => {
          gsap.fromTo(c, { scale: 0.86, opacity: 0.45 }, { scale: 1, opacity: 1, ease: 'none', scrollTrigger: { trigger: c, containerAnimation: anim as gsap.core.Tween, start: 'left right', end: 'center 60%', scrub: true } });
          const img = c.querySelector('img');
          if (img) gsap.fromTo(img, { xPercent: -6 }, { xPercent: 6, ease: 'none', scrollTrigger: { trigger: c, containerAnimation: anim as gsap.core.Tween, start: 'left right', end: 'right left', scrub: true } });
        });
      }
    }

    // velocity skew on IMAGE frames only (never text)
    const sk = q('[data-skew]');
    if (sk.length) {
      const setters = sk.map((el) => gsap.quickTo(el, 'skewY', { duration: 0.5, ease: 'power3' }));
      ScrollTrigger.create({ start: 0, end: 'max', onUpdate: (self) => { const v = gsap.utils.clamp(-3, 3, self.getVelocity() / -400); setters.forEach((f) => f(v)); } });
      const settle = () => setters.forEach((f) => f(0));
      ScrollTrigger.addEventListener('scrollEnd', settle);
      return () => ScrollTrigger.removeEventListener('scrollEnd', settle);
    }
  });

  // ---------- mobile: lighter versions, no heavy pinning ----------
  mm.add('(max-width: 1023px)', () => {
    q('[data-zpin], [data-zout]').forEach((sec) => {
      const frame = sec.querySelector<HTMLElement>('[data-zpin-frame], [data-zout-frame]');
      const img = frame?.querySelector('img');
      if (!frame) return;
      const tl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: frame, start: 'top bottom', end: 'top 20%', scrub: true } });
      tl.fromTo(frame, { clipPath: 'inset(10% 12% 10% 12% round 8px)' }, { clipPath: 'inset(0% 0% 0% 0% round 0px)' }, 0);
      if (img) tl.fromTo(img, { scale: 1.3 }, { scale: 1.02 }, 0);
    });
    q('[data-zgrid-hero], [data-zgrid-cell]').forEach((c) => {
      gsap.fromTo(c, { scale: 0.85, opacity: 0 }, { scale: 1, opacity: 1, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: c, start: 'top 92%' } });
    });
  });
}

// ---------- custom cursor (persisted across pages) ----------
export function cursor() {
  if (!matchMedia('(hover: hover) and (pointer: fine)').matches || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (document.querySelector('.cur')) return;
  const c = document.createElement('div');
  c.className = 'cur';
  c.setAttribute('aria-hidden', 'true');
  c.innerHTML = '<span class="cur__l"></span>';
  document.body.appendChild(c);
  const label = c.firstElementChild as HTMLElement;
  const xTo = gsap.quickTo(c, 'x', { duration: 0.45, ease: 'power3' });
  const yTo = gsap.quickTo(c, 'y', { duration: 0.45, ease: 'power3' });
  let shown = false;
  window.addEventListener('pointermove', (e) => {
    if (!shown) { gsap.set(c, { x: e.clientX, y: e.clientY }); shown = true; c.classList.add('is-on'); }
    xTo(e.clientX); yTo(e.clientY);
    const t = e.target as HTMLElement;
    const view = t.closest<HTMLElement>('[data-cursor]') || (t.tagName === 'IMG' && t.closest('a') ? t.closest<HTMLElement>('a') : null);
    const link = !view && t.closest('a, button, summary, select, input, textarea, label');
    c.classList.toggle('is-view', !!view);
    c.classList.toggle('is-link', !!link);
    label.textContent = view ? (view.dataset.cursor || 'View') : '';
  }, { passive: true });
  document.documentElement.addEventListener('pointerleave', () => c.classList.remove('is-on'));
  document.documentElement.addEventListener('pointerenter', () => c.classList.add('is-on'));
  window.addEventListener('pointerdown', () => c.classList.add('is-down'));
  window.addEventListener('pointerup', () => c.classList.remove('is-down'));
}

export { hdrH };
