import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import Lenis from 'lenis';
import { motion, cursor } from './motion';

gsap.registerPlugin(ScrollTrigger, SplitText);

const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine = () => matchMedia('(hover: hover) and (pointer: fine)').matches;
let lenis: Lenis | null = null;
let ctx: gsap.Context | null = null;
let mm: gsap.MatchMedia | null = null;
let disposeHero: (() => void) | null = null;

function initLenis() {
  if (lenis || reduce() || !fine()) return;
  lenis = new Lenis({ lerp: 0.1, anchors: false });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis?.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
}

function hdrH() { return (document.querySelector('[data-hdr]') as HTMLElement)?.offsetHeight || 72; }

function initHeader() {
  const hdr = document.querySelector('[data-hdr]') as HTMLElement | null;
  if (!hdr || hdr.dataset.bound) return;
  hdr.dataset.bound = "1";
  let last = 0;
  const onScroll = () => {
    const y = window.scrollY;
    hdr.classList.toggle('is-solid', y > 40);
    hdr.classList.toggle('is-hidden', y > 400 && y > last && !document.documentElement.classList.contains('menu-open'));
    last = y;
  };
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });
}

function initMenu() {
  const b = document.querySelector('[data-burger]') as HTMLButtonElement | null;
  if (!b || b.dataset.bound) return;
  b.dataset.bound = '1';
  const set = (open: boolean) => {
    document.documentElement.classList.toggle('menu-open', open);
    b.setAttribute('aria-expanded', String(open));
    b.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    open ? lenis?.stop() : lenis?.start();
  };
  b.addEventListener('click', () => set(!document.documentElement.classList.contains('menu-open')));
  document.addEventListener('astro:before-preparation', () => set(false));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') set(false); });
}

function initAnchors() {
  document.addEventListener('click', (e) => {
    const a = (e.target as HTMLElement).closest('a[href*="#"]') as HTMLAnchorElement | null;
    if (!a) return;
    const url = new URL(a.href);
    if (url.pathname !== location.pathname || !url.hash) return;
    const el = document.querySelector(decodeURIComponent(url.hash));
    if (!el) return;
    e.preventDefault();
    const top = el.getBoundingClientRect().top + window.scrollY - (hdrH() + 8);
    lenis ? lenis.scrollTo(top) : window.scrollTo({ top, behavior: reduce() ? 'auto' : 'smooth' });
  });
}

function magnetic() {
  if (!fine() || reduce()) return;
  document.querySelectorAll<HTMLElement>('[data-magnetic]').forEach((el) => {
    if (el.dataset.mag) return;
    el.dataset.mag = '1';
    const xTo = gsap.quickTo(el, 'x', { duration: 0.6, ease: 'power3' });
    const yTo = gsap.quickTo(el, 'y', { duration: 0.6, ease: 'power3' });
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      xTo((e.clientX - (r.left + r.width / 2)) * 0.28);
      yTo((e.clientY - (r.top + r.height / 2)) * 0.38);
    });
    el.addEventListener('pointerleave', () => { xTo(0); yTo(0); });
  });
}

function pageMotion() {
  if (reduce()) { document.querySelectorAll<HTMLElement>('[data-split]').forEach((e) => (e.style.visibility = 'visible')); return; }
  ctx = gsap.context(() => {
    // generic reveals
    const items = gsap.utils.toArray<HTMLElement>('[data-rv]');
    items.forEach((el) => { if (el.getBoundingClientRect().top < 0) gsap.set(el, { opacity: 1, y: 0 }); });
    ScrollTrigger.batch(items.filter((el) => el.getBoundingClientRect().top >= 0), {
      start: 'top 88%', batchMax: 6,
      onEnter: (b) => gsap.to(b, { opacity: 1, y: 0, duration: 1.1, ease: 'expo.out', stagger: { amount: 0.3 }, overwrite: true }),
    });

    // split headings: line mask rise
    gsap.utils.toArray<HTMLElement>('[data-split]').forEach((el) => {
      const s = SplitText.create(el, { type: 'lines', mask: 'lines', aria: 'none', linesClass: 'ln' });
      gsap.set(el, { visibility: 'visible' });
      gsap.from(s.lines, { yPercent: 105, duration: 1.2, ease: 'expo.out', stagger: 0.08, scrollTrigger: { trigger: el, start: 'top 85%' } });
    });

    // statement: word brighten on scroll
    gsap.utils.toArray<HTMLElement>('[data-brighten]').forEach((el) => {
      const s = SplitText.create(el, { type: 'words', wordsClass: 'w', aria: 'none' });
      gsap.to(s.words, { color: '#f2eee7', stagger: 0.1, ease: 'none', scrollTrigger: { trigger: el, start: 'top 80%', end: 'bottom 45%', scrub: true } });
    });

    // image parallax inside frames
    gsap.utils.toArray<HTMLElement>('[data-par] img').forEach((img) => {
      gsap.fromTo(img, { yPercent: -8 }, { yPercent: 8, ease: 'none', scrollTrigger: { trigger: img.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } });
    });

    // clip reveal
    gsap.utils.toArray<HTMLElement>('[data-clip]').forEach((el) => {
      gsap.fromTo(el, { clipPath: 'inset(12% 8% 12% 8% round 4px)' }, { clipPath: 'inset(0% 0% 0% 0% round 4px)', ease: 'none', scrollTrigger: { trigger: el, start: 'top 95%', end: 'top 35%', scrub: true } });
    });

    // count up
    gsap.utils.toArray<HTMLElement>('[data-count]').forEach((el) => {
      const end = parseFloat(el.dataset.count || '0');
      // lock final width so the row never jumps while counting (tabular-nums + right-aligned digits)
      el.style.display = 'inline-block'; el.style.textAlign = 'right'; el.style.minWidth = `${el.getBoundingClientRect().width}px`;
      const o = { v: 0 };
      gsap.to(o, { v: end, duration: 2, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 90%' }, onUpdate: () => { el.textContent = Math.round(o.v).toLocaleString('en-CA'); } });
    });

    // horizontal sector rail (desktop)
    mm = gsap.matchMedia();
    mm.add('(min-width: 1024px)', () => {
      const pin = document.querySelector<HTMLElement>('[data-hpin]');
      const track = document.querySelector<HTMLElement>('[data-htrack]');
      if (!pin || !track) return;
      const dist = () => Math.max(0, track.scrollWidth - window.innerWidth + 64);
      gsap.to(track, { x: () => -dist(), ease: 'none', scrollTrigger: { trigger: pin, start: () => `top ${hdrH()}px`, end: () => `+=${dist()}`, pin: true, refreshPriority: 100, scrub: 0.6, invalidateOnRefresh: true, anticipatePin: 1 } });
    });
    motion(mm);
  });
}

async function hero() {
  const host = document.querySelector<HTMLElement>('[data-gl]');
  if (!host) return;
  const start = async () => {
    const m = await import('./hero');
    disposeHero = m.mountHero(host, reduce());
  };
  const later = () => setTimeout(() => ('requestIdleCallback' in window ? (window as any).requestIdleCallback(start, { timeout: 1500 }) : start()), 600);
  document.readyState === 'complete' ? later() : window.addEventListener('load', later, { once: true });
}

function forms() {
  document.querySelectorAll<HTMLFormElement>('form[data-mailto]').forEach((f) => {
    if (f.dataset.bound) return;
    f.dataset.bound = '1';
    f.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!f.reportValidity()) return;
      const fd = new FormData(f);
      const subject = `${f.dataset.subject || 'Website enquiry'}${fd.get('name') ? ' — ' + fd.get('name') : ''}`;
      const body = [...fd.entries()].filter(([k]) => k !== 'name' || true).map(([k, v]) => `${k[0].toUpperCase() + k.slice(1)}: ${v}`).join('\n');
      f.classList.add('sent');
      window.location.href = `mailto:${f.dataset.mailto}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    });
  });
}

function boot() {
  initLenis();
  initHeader();
  initMenu();
  magnetic();
  cursor();
  forms();
  pageMotion();
  hero();
  requestAnimationFrame(() => { ScrollTrigger.sort(); ScrollTrigger.refresh(); });
  window.addEventListener('load', () => { ScrollTrigger.sort(); ScrollTrigger.refresh(); }, { once: true });
}

initAnchors();
document.addEventListener('astro:page-load', boot);
document.addEventListener('astro:before-swap', () => {
  mm?.revert(); mm = null;
  ctx?.revert(); ctx = null;
  ScrollTrigger.getAll().forEach((t) => t.kill());
  disposeHero?.(); disposeHero = null;
});
document.addEventListener('astro:after-swap', () => { lenis?.scrollTo(0, { immediate: true }); });
