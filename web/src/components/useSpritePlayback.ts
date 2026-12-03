import { useEffect, type RefObject } from 'react';

// One shared observer and one visibilitychange listener for every sprite.
// Sets data-paused="true" on a sprite that is offscreen or in a hidden document.
const targets = new Set<Element>();
const visible = new WeakMap<Element, boolean>();
let hidden = false;
let listening = false;
let io: IntersectionObserver | null = null;

function sync(el: Element) {
  const paused = hidden || visible.get(el) === false;
  if (paused) el.setAttribute('data-paused', 'true');
  else el.removeAttribute('data-paused');
}

function ensureListeners() {
  if (listening || typeof document === 'undefined') return;
  listening = true;
  hidden = document.hidden;
  document.addEventListener('visibilitychange', () => {
    hidden = document.hidden;
    targets.forEach(sync);
  });
  if (typeof IntersectionObserver !== 'undefined') {
    io = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        visible.set(entry.target, entry.isIntersecting);
        sync(entry.target);
      }
    });
  }
}

export function useSpritePlayback(ref: RefObject<Element | null>) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    ensureListeners();
    targets.add(el);
    io?.observe(el);
    sync(el);
    return () => {
      targets.delete(el);
      io?.unobserve(el);
      visible.delete(el);
      el.removeAttribute('data-paused');
    };
  }, [ref]);
}
