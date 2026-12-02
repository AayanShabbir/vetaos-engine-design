import { useEffect, useRef } from 'react';
import { PRELOAD_ASSETS, STATION_WALLPAPERS, type AppleStationId } from '../data/shell';
import { useStation } from './useStation';
import styles from './Wallpaper.module.css';

function isReducedMotion(): boolean {
  if (document.documentElement.getAttribute('data-motion') === 'reduced') return true;
  return (
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

export function Wallpaper() {
  const { activeDomain } = useStation();
  const layer0Ref = useRef<HTMLDivElement>(null);
  const layer1Ref = useRef<HTMLDivElement>(null);
  const activeLayerIdxRef = useRef<0 | 1>(0);
  const currentDomainRef = useRef<AppleStationId | null>(null);
  const animRef = useRef<Animation | null>(null);

  useEffect(() => {
    PRELOAD_ASSETS.forEach((src) => {
      const img = new Image();
      img.src = src;
      img.decode?.().catch(() => {});
    });
  }, []);

  useEffect(() => {
    if (activeDomain === 'engine') return;
    if (currentDomainRef.current === activeDomain) return;

    const l0 = layer0Ref.current;
    const l1 = layer1Ref.current;
    if (!l0 || !l1) return;

    const isFirst = currentDomainRef.current === null;
    currentDomainRef.current = activeDomain;
    const url = `url("${STATION_WALLPAPERS[activeDomain]}")`;

    if (animRef.current) {
      try {
        animRef.current.cancel();
      } catch {
        // Ignore
      }
      animRef.current = null;
    }

    const incoming = activeLayerIdxRef.current === 0 ? l0 : l1;
    const outgoing = activeLayerIdxRef.current === 0 ? l1 : l0;
    activeLayerIdxRef.current = activeLayerIdxRef.current === 0 ? 1 : 0;

    const visibleClass = styles.wallpaperLayerVisible ?? '';
    if (isFirst || isReducedMotion() || typeof incoming.animate !== 'function') {
      incoming.style.backgroundImage = url;
      incoming.style.zIndex = '2';
      incoming.style.opacity = '1';
      incoming.classList.add('is-visible');
      if (visibleClass) incoming.classList.add(visibleClass);
      outgoing.style.zIndex = '1';
      outgoing.style.opacity = '0';
      outgoing.classList.remove('is-visible');
      if (visibleClass) outgoing.classList.remove(visibleClass);
      return;
    }

    outgoing.style.zIndex = '1';
    outgoing.style.opacity = '1';
    outgoing.classList.add('is-visible');
    if (visibleClass) outgoing.classList.add(visibleClass);

    incoming.style.backgroundImage = url;
    incoming.style.zIndex = '2';
    incoming.style.opacity = '0';
    incoming.classList.add('is-visible');
    if (visibleClass) incoming.classList.add(visibleClass);

    const anim = incoming.animate([{ opacity: 0 }, { opacity: 1 }], {
      duration: 260,
      easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
      fill: 'forwards',
    });
    animRef.current = anim;
    anim.onfinish = () => {
      if (animRef.current !== anim) return;
      animRef.current = null;
      incoming.style.opacity = '1';
      try {
        anim.cancel();
      } catch {
        // Ignore
      }
      outgoing.style.opacity = '0';
      outgoing.classList.remove('is-visible');
      if (visibleClass) outgoing.classList.remove(visibleClass);
    };
    anim.oncancel = () => {
      if (animRef.current === anim) animRef.current = null;
    };
  }, [activeDomain]);

  return (
    <>
      <div id="apple-wallpaper" className={styles.appleWallpaper} aria-hidden="true">
        <div
          ref={layer0Ref}
          className={`wallpaper-layer ${styles.wallpaperLayer}`}
          style={{ zIndex: 1, opacity: 0 }}
        />
        <div
          ref={layer1Ref}
          className={`wallpaper-layer ${styles.wallpaperLayer}`}
          style={{ zIndex: 2, opacity: 0 }}
        />
      </div>
      <div
        id="sky-backdrop"
        className={styles.skyBackdrop}
        data-space={activeDomain === 'engine' ? 'engine' : 'apple'}
        aria-hidden="true"
      />
      <div
        className={`v4-ambient-field ${styles.ambientField}`}
        data-space={activeDomain === 'engine' ? 'engine' : 'apple'}
        aria-hidden="true"
      >
        <svg
          className={`v4-optical-rings ${styles.opticalRings}`}
          viewBox="0 0 1440 900"
          preserveAspectRatio="xMidYMid slice"
        >
          <circle className={`v4-optical-ring ${styles.opticalRing}`} cx="720" cy="450" r="280" />
          <circle
            className={`v4-optical-ring ${styles.opticalRingInner}`}
            cx="720"
            cy="450"
            r="440"
          />
          <circle className={`v4-optical-ring ${styles.opticalRing}`} cx="720" cy="450" r="610" />
        </svg>
      </div>
    </>
  );
}
