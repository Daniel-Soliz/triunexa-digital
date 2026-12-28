import { useEffect, useRef, useState } from 'react';
import { useOndaScroll } from './OndaScroll';

/** Motion is decorative: navigation, content and data never depend on it. */
export function useOndaExperience(active: boolean) {
  const root = useRef<HTMLDivElement>(null);
  const [paused, setPaused] = useState(() => {
    try { return localStorage.getItem('triunexa-motion-paused') === '1'; } catch { return false; }
  });
  const [reduced, setReduced] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches);
  const mode = reduced ? 'reduced' : paused ? 'paused' : 'full';
  useOndaScroll(root, active && mode === 'full');

  useEffect(() => {
    const media = matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReduced(media.matches);
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    try { localStorage.setItem('triunexa-motion-paused', paused ? '1' : '0'); } catch { /* Storage is optional. */ }
  }, [paused]);

  useEffect(() => {
    const element = root.current;
    const hero = element?.querySelector('.onda-hero');
    if (!active || !element || !hero) return;
    let visible = true;
    const update = () => { element.dataset.sceneActive = String(visible && !document.hidden); };
    const observer = new IntersectionObserver(entries => { visible = entries[0].isIntersecting; update(); });
    observer.observe(hero);
    document.addEventListener('visibilitychange', update);
    update();
    return () => {
      observer.disconnect(); document.removeEventListener('visibilitychange', update);
      delete element.dataset.sceneActive;
    };
  }, [active]);

  useEffect(() => {
    const element = root.current;
    if (!active || !element || mode !== 'full' || !matchMedia('(pointer: fine)').matches) return;
    let frame = 0;
    let x = 0, y = 0, clientX = 0, clientY = 0;
    let card: HTMLElement | null = null;
    let previousCard: HTMLElement | null = null;

    const resetCard = (target: HTMLElement | null) => {
      target?.style.removeProperty('--card-x');
      target?.style.removeProperty('--card-y');
      target?.style.removeProperty('--light-x');
      target?.style.removeProperty('--light-y');
    };
    const draw = () => {
      frame = 0;
      // Read before writing so pointer events never create a layout feedback loop.
      const rect = card?.getBoundingClientRect();
      element.style.setProperty('--pointer-x', x.toFixed(3));
      element.style.setProperty('--pointer-y', y.toFixed(3));
      if (previousCard !== card) resetCard(previousCard);
      if (card && rect) {
        const px = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
        const py = Math.max(0, Math.min(1, (clientY - rect.top) / rect.height));
        card.style.setProperty('--card-x', `${((py - .5) * -5).toFixed(2)}deg`);
        card.style.setProperty('--card-y', `${((px - .5) * 5).toFixed(2)}deg`);
        card.style.setProperty('--light-x', `${px * 100}%`);
        card.style.setProperty('--light-y', `${py * 100}%`);
      }
      previousCard = card;
    };
    const move = (event: PointerEvent) => {
      if (event.pointerType === 'touch' || document.querySelector('dialog[open]')) return;
      clientX = event.clientX; clientY = event.clientY;
      x = (clientX / innerWidth - .5) * 2;
      y = (clientY / innerHeight - .5) * 2;
      card = event.target instanceof Element ? event.target.closest<HTMLElement>('.lead-card, .onda-step') : null;
      if (!frame) frame = requestAnimationFrame(draw);
    };
    const leave = () => {
      x = 0; y = 0; card = null;
      if (!frame) frame = requestAnimationFrame(draw);
    };
    element.addEventListener('pointermove', move, { passive: true });
    element.addEventListener('pointerleave', leave);
    return () => {
      cancelAnimationFrame(frame);
      element.removeEventListener('pointermove', move);
      element.removeEventListener('pointerleave', leave);
      element.style.removeProperty('--pointer-x');
      element.style.removeProperty('--pointer-y');
      resetCard(previousCard); resetCard(card);
    };
  }, [active, mode]);

  useEffect(() => {
    const element = root.current;
    const hero = element?.querySelector<HTMLElement>('.onda-hero');
    if (!active || mode !== 'full' || !element || !hero) return;
    let touching = false;
    let frame = 0;
    let x = 0, y = 0;
    const paint = () => {
      frame = 0;
      element.style.setProperty('--touch-x', x.toFixed(3));
      element.style.setProperty('--touch-y', y.toFixed(3));
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(paint); };
    const down = (event: PointerEvent) => {
      if (event.pointerType !== 'touch' || document.querySelector('dialog[open]')) return;
      touching = true;
      move(event);
    };
    const move = (event: PointerEvent) => {
      if (!touching || event.pointerType !== 'touch') return;
      const rect = hero.getBoundingClientRect();
      x = Math.max(-1, Math.min(1, ((event.clientX - rect.left) / rect.width - .5) * 2));
      y = Math.max(-1, Math.min(1, ((event.clientY - rect.top) / rect.height - .5) * 2));
      schedule();
    };
    const end = () => { touching = false; x = 0; y = 0; schedule(); };
    hero.addEventListener('pointerdown', down);
    hero.addEventListener('pointermove', move, { passive: true });
    hero.addEventListener('pointerup', end);
    hero.addEventListener('pointercancel', end);
    return () => {
      cancelAnimationFrame(frame);
      hero.removeEventListener('pointerdown', down);
      hero.removeEventListener('pointermove', move);
      hero.removeEventListener('pointerup', end);
      hero.removeEventListener('pointercancel', end);
      element.style.removeProperty('--touch-x');
      element.style.removeProperty('--touch-y');
    };
  }, [active, mode]);

  return { root, paused, reduced, mode, animated: active && mode === 'full', toggleMotion: () => setPaused(value => !value) };
}
