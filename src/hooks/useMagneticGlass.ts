import React, { useCallback, useEffect, useRef } from 'react';

interface UseMagneticGlassOptions {
  tilt?: boolean;
  maxTilt?: number;
  disabled?: boolean;
}

export function useMagneticGlass<T extends HTMLElement = HTMLElement>({
  tilt = true,
  maxTilt = 5.5,
  disabled = false,
}: UseMagneticGlassOptions = {}) {
  const ref = useRef<T | null>(null);
  const rafRef = useRef<number | null>(null);
  const reducedMotionRef = useRef(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    reducedMotionRef.current = mq.matches;
    const onChange = (e: MediaQueryListEvent) => {
      reducedMotionRef.current = e.matches;
    };
    mq.addEventListener('change', onChange);
    return () => {
      mq.removeEventListener('change', onChange);
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const onMouseMove = useCallback(
    (e: React.MouseEvent<T>) => {
      if (disabled) return;
      const el = ref.current;
      if (!el) return;

      const clientX = e.clientX;
      const clientY = e.clientY;

      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      rafRef.current = requestAnimationFrame(() => {
        const rect = el.getBoundingClientRect();
        if (!rect.width || !rect.height) return;

        const x = clientX - rect.left;
        const y = clientY - rect.top;

        el.style.setProperty('--mx', `${x.toFixed(1)}px`);
        el.style.setProperty('--my', `${y.toFixed(1)}px`);
        el.style.setProperty('--spot-opacity', '1');

        if (tilt && !reducedMotionRef.current) {
          const nx = (x / rect.width - 0.5) * 2; // -1 to 1
          const ny = (y / rect.height - 0.5) * 2;
          const rotateY = (nx * maxTilt).toFixed(2);
          const rotateX = (-ny * maxTilt).toFixed(2);
          el.style.setProperty('--tilt-x', `${rotateX}deg`);
          el.style.setProperty('--tilt-y', `${rotateY}deg`);
        } else {
          el.style.setProperty('--tilt-x', '0deg');
          el.style.setProperty('--tilt-y', '0deg');
        }
      });
    },
    [disabled, tilt, maxTilt]
  );

  const onMouseLeave = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    el.style.setProperty('--spot-opacity', '0');
    el.style.setProperty('--tilt-x', '0deg');
    el.style.setProperty('--tilt-y', '0deg');
  }, []);

  return {
    ref,
    glassHandlers: {
      onMouseMove,
      onMouseLeave,
    },
  };
}
