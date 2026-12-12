import React, { useEffect, useRef } from 'react';
import { AppThemeMode } from '../types/partition';

interface SpatialBackdropProps {
  themeMode: AppThemeMode;
}

interface StarParticle {
  x: number;
  y: number;
  layer: 0 | 1 | 2; // 3 parallax layers (far dust, mid stars, near luminous motes)
  z: number;
  radius: number;
  alpha: number;
  twinkleSpeed: number;
  twinklePhase: number;
  vx: number;
  vy: number;
  isSage: boolean;
}

interface ClickRipple {
  x: number;
  y: number;
  bornAt: number;
  maxRadius: number;
}

interface OrbitalRingConfig {
  rxFactor: number;
  ryFactor: number;
  tilt: number;
  wobbleAmp: number;
  wobbleSpeed: number;
  nodeSpeed: number;
  trailSpan: number;
  dashed?: boolean;
  sageTint: boolean;
}

const ORBITAL_RINGS: OrbitalRingConfig[] = [
  {
    rxFactor: 0.34,
    ryFactor: 0.34,
    tilt: 0,
    wobbleAmp: 0,
    wobbleSpeed: 0,
    nodeSpeed: 0.24,
    trailSpan: 0.55,
    sageTint: true,
  },
  {
    rxFactor: 0.5,
    ryFactor: 0.42,
    tilt: 0.18,
    wobbleAmp: 0.04,
    wobbleSpeed: 0.16,
    nodeSpeed: -0.19,
    trailSpan: 0.65,
    dashed: true,
    sageTint: true,
  },
  {
    rxFactor: 0.68,
    ryFactor: 0.23,
    tilt: -0.28,
    wobbleAmp: 0.05,
    wobbleSpeed: 0.12,
    nodeSpeed: 0.31,
    trailSpan: 0.72,
    sageTint: true,
  },
  {
    rxFactor: 0.76,
    ryFactor: 0.29,
    tilt: 0.34,
    wobbleAmp: 0.035,
    wobbleSpeed: 0.1,
    nodeSpeed: -0.14,
    trailSpan: 0.5,
    sageTint: false,
  },
];

export const SpatialBackdrop: React.FC<SpatialBackdropProps> = ({ themeMode }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const themeRef = useRef<AppThemeMode>(themeMode);
  themeRef.current = themeMode;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let prefersReducedMotion = motionQuery.matches;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    // 3-layer cosmic dust & micro-stars (180 particles total)
    const LAYER_DEPTHS = [0.3, 0.72, 1.28] as const;
    const STAR_COUNT = 180;
    const particles: StarParticle[] = Array.from({ length: STAR_COUNT }, (_, i) => {
      const layer = (i % 3) as 0 | 1 | 2;
      const z = LAYER_DEPTHS[layer] + Math.random() * 0.2;
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        layer,
        z,
        radius: layer === 0 ? 0.55 + Math.random() * 0.45 : layer === 1 ? 0.9 + Math.random() * 0.7 : 1.3 + Math.random() * 0.95,
        alpha: layer === 0 ? 0.2 + Math.random() * 0.25 : layer === 1 ? 0.35 + Math.random() * 0.35 : 0.5 + Math.random() * 0.4,
        twinkleSpeed: 0.5 + Math.random() * 1.6,
        twinklePhase: Math.random() * Math.PI * 2,
        vx: (Math.random() - 0.5) * 0.09 * z,
        vy: -0.03 * z - Math.random() * 0.05 * z,
        isSage: i % 3 === 0 || layer === 2,
      };
    });

    const ripples: ClickRipple[] = [];

    let targetMx = 0;
    let targetMy = 0;
    let smoothMx = 0;
    let smoothMy = 0;
    let targetCursorX = width * 0.5;
    let targetCursorY = height * 0.45;
    let smoothCursorX = width * 0.5;
    let smoothCursorY = height * 0.45;
    let hasPointer = false;

    const onMouseMove = (e: MouseEvent) => {
      hasPointer = true;
      targetCursorX = e.clientX;
      targetCursorY = e.clientY;
      targetMx = (e.clientX / Math.max(1, width) - 0.5) * 2;
      targetMy = (e.clientY / Math.max(1, height) - 0.5) * 2;
    };

    const onPointerDown = (e: PointerEvent) => {
      if (prefersReducedMotion) return;
      ripples.push({
        x: e.clientX,
        y: e.clientY,
        bornAt: performance.now(),
        maxRadius: 150 + Math.random() * 55,
      });
      if (ripples.length > 8) ripples.shift();
    };

    const onMotionChange = (e: MediaQueryListEvent) => {
      prefersReducedMotion = e.matches;
    };

    window.addEventListener('mousemove', onMouseMove, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('resize', resize);
    motionQuery.addEventListener('change', onMotionChange);

    let rafId = 0;
    const startTime = performance.now();

    const drawFrame = (now: number) => {
      const t = (now - startTime) * 0.001;
      const isNight = themeRef.current === 'night';

      // Smooth inertial lerp toward pointer
      smoothMx += (targetMx - smoothMx) * 0.055;
      smoothMy += (targetMy - smoothMy) * 0.055;
      smoothCursorX += (targetCursorX - smoothCursorX) * 0.095;
      smoothCursorY += (targetCursorY - smoothCursorY) * 0.095;

      // 1. Deep Spatial Nocturne / Satin Paper Gradient
      const bgGrad = ctx.createLinearGradient(0, 0, width * 0.85, height);
      if (isNight) {
        bgGrad.addColorStop(0, '#04070D');
        bgGrad.addColorStop(0.52, '#060E15');
        bgGrad.addColorStop(1, '#091219');
      } else {
        bgGrad.addColorStop(0, '#F3F0EA');
        bgGrad.addColorStop(0.55, '#ECE7DD');
        bgGrad.addColorStop(1, '#E5EBE4');
      }
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, width, height);

      // 2. Animated Nebulas (#8FB996 Sage + #244E48 Emerald Teal)
      const aura1X = width * 0.22 + Math.sin(t * 0.22) * 68 + smoothMx * -26;
      const aura1Y = height * 0.24 + Math.cos(t * 0.18) * 52 + smoothMy * -22;
      const aura1R = Math.max(width, height) * 0.48;
      const g1 = ctx.createRadialGradient(aura1X, aura1Y, 0, aura1X, aura1Y, aura1R);
      if (isNight) {
        g1.addColorStop(0, 'rgba(143, 185, 150, 0.17)');
        g1.addColorStop(0.45, 'rgba(143, 185, 150, 0.06)');
        g1.addColorStop(1, 'rgba(143, 185, 150, 0)');
      } else {
        g1.addColorStop(0, 'rgba(143, 185, 150, 0.14)');
        g1.addColorStop(0.5, 'rgba(143, 185, 150, 0.05)');
        g1.addColorStop(1, 'rgba(143, 185, 150, 0)');
      }
      ctx.fillStyle = g1;
      ctx.fillRect(0, 0, width, height);

      const aura2X = width * 0.78 + Math.cos(t * 0.19) * 70 + smoothMx * 30;
      const aura2Y = height * 0.74 + Math.sin(t * 0.23) * 54 + smoothMy * 24;
      const aura2R = Math.max(width, height) * 0.5;
      const g2 = ctx.createRadialGradient(aura2X, aura2Y, 0, aura2X, aura2Y, aura2R);
      if (isNight) {
        g2.addColorStop(0, 'rgba(36, 78, 72, 0.26)');
        g2.addColorStop(0.5, 'rgba(36, 78, 72, 0.09)');
        g2.addColorStop(1, 'rgba(36, 78, 72, 0)');
      } else {
        g2.addColorStop(0, 'rgba(92, 139, 101, 0.10)');
        g2.addColorStop(0.55, 'rgba(195, 185, 165, 0.06)');
        g2.addColorStop(1, 'rgba(195, 185, 165, 0)');
      }
      ctx.fillStyle = g2;
      ctx.fillRect(0, 0, width, height);

      // 2b. Cursor-following Ambient Sage Halo
      if (hasPointer) {
        const cursorR = Math.min(width, height) * 0.34;
        const cg = ctx.createRadialGradient(
          smoothCursorX,
          smoothCursorY,
          0,
          smoothCursorX,
          smoothCursorY,
          cursorR
        );
        if (isNight) {
          cg.addColorStop(0, 'rgba(143, 185, 150, 0.13)');
          cg.addColorStop(0.45, 'rgba(143, 185, 150, 0.045)');
          cg.addColorStop(1, 'rgba(143, 185, 150, 0)');
        } else {
          cg.addColorStop(0, 'rgba(92, 139, 101, 0.085)');
          cg.addColorStop(1, 'rgba(92, 139, 101, 0)');
        }
        ctx.fillStyle = cg;
        ctx.fillRect(0, 0, width, height);
      }

      // 3. 3D-Inclined Maestro Orbital Rings + Luminous Nodes & Trails
      const cx = width * 0.5 + smoothMx * -18;
      const cy = height * 0.5 + smoothMy * -14;
      const baseDim = Math.min(width, height);

      ctx.save();
      ctx.translate(cx, cy);

      // Slowly rotating fine trajectory cross-axis
      ctx.save();
      ctx.rotate(t * 0.014 + smoothMx * 0.04);
      ctx.beginPath();
      ctx.moveTo(-baseDim * 0.68, 0);
      ctx.lineTo(baseDim * 0.68, 0);
      ctx.moveTo(0, -baseDim * 0.45);
      ctx.lineTo(0, baseDim * 0.45);
      ctx.strokeStyle = isNight ? 'rgba(143, 185, 150, 0.05)' : 'rgba(92, 139, 101, 0.05)';
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.restore();

      for (const ring of ORBITAL_RINGS) {
        const rx = baseDim * ring.rxFactor;
        const ry = baseDim * ring.ryFactor;
        const dynamicTilt =
          ring.tilt +
          Math.sin(t * ring.wobbleSpeed) * ring.wobbleAmp +
          smoothMy * 0.055;

        ctx.save();
        ctx.rotate(dynamicTilt);

        // Full orbital ellipse
        if (ring.dashed) ctx.setLineDash([4, 11]);
        ctx.beginPath();
        ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
        ctx.strokeStyle = isNight
          ? ring.sageTint
            ? 'rgba(143, 185, 150, 0.11)'
            : 'rgba(36, 78, 72, 0.28)'
          : ring.sageTint
          ? 'rgba(92, 139, 101, 0.11)'
          : 'rgba(31, 36, 48, 0.065)';
        ctx.lineWidth = 1;
        ctx.shadowColor = isNight ? 'rgba(143, 185, 150, 0.35)' : 'rgba(92, 139, 101, 0.15)';
        ctx.shadowBlur = isNight && ring.sageTint ? 9 : 0;
        ctx.stroke();
        ctx.setLineDash([]);

        // Luminous trailing arc behind orbiting sage node
        const headAngle = t * ring.nodeSpeed;
        const trailSteps = 16;
        const dir = ring.nodeSpeed >= 0 ? -1 : 1;
        for (let s = 0; s < trailSteps; s++) {
          const frac0 = s / trailSteps;
          const frac1 = (s + 1) / trailSteps;
          const a0 = headAngle + dir * frac0 * ring.trailSpan;
          const a1 = headAngle + dir * frac1 * ring.trailSpan;
          const fade = (1 - frac0) * (isNight ? 0.55 : 0.35);

          ctx.beginPath();
          ctx.moveTo(Math.cos(a0) * rx, Math.sin(a0) * ry);
          ctx.lineTo(Math.cos(a1) * rx, Math.sin(a1) * ry);
          ctx.strokeStyle = isNight
            ? `rgba(163, 201, 168, ${fade})`
            : `rgba(92, 139, 101, ${fade})`;
          ctx.lineWidth = 1.6 * (1 - frac0 * 0.6);
          ctx.stroke();
        }

        // Orbiting glowing sage node
        const nx = Math.cos(headAngle) * rx;
        const ny = Math.sin(headAngle) * ry;
        ctx.beginPath();
        ctx.arc(nx, ny, ring.sageTint ? 2.4 : 1.9, 0, Math.PI * 2);
        ctx.fillStyle = isNight ? '#A3C9A8' : '#5C8B65';
        ctx.shadowColor = isNight ? '#8FB996' : 'rgba(92, 139, 101, 0.6)';
        ctx.shadowBlur = isNight ? 14 : 6;
        ctx.fill();

        ctx.restore();
      }

      ctx.restore();

      // 4. 3-Layer Parallax Starfield + Dynamic Cursor Constellations
      const constellationThreshold = 135;
      const constellationThresholdSq = constellationThreshold * constellationThreshold;

      for (const p of particles) {
        if (!prefersReducedMotion) {
          p.x += p.vx;
          p.y += p.vy;
          if (p.x < -12) p.x = width + 12;
          if (p.x > width + 12) p.x = -12;
          if (p.y < -12) p.y = height + 12;
          if (p.y > height + 12) p.y = -12;
        }

        // Stronger 3-layer parallax response
        const parallaxGain = p.layer === 0 ? 14 : p.layer === 1 ? 32 : 56;
        const px = p.x + smoothMx * parallaxGain;
        const py = p.y + smoothMy * parallaxGain;

        const twinkle = prefersReducedMotion
          ? 1
          : 0.58 + 0.42 * Math.sin(t * p.twinkleSpeed + p.twinklePhase);
        const alpha = p.alpha * twinkle;

        ctx.beginPath();
        ctx.arc(px, py, p.radius, 0, Math.PI * 2);
        if (isNight) {
          ctx.fillStyle = p.isSage
            ? `rgba(163, 201, 168, ${Math.min(1, alpha * 1.1)})`
            : `rgba(232, 236, 244, ${alpha * 0.88})`;
        } else {
          ctx.fillStyle = p.isSage
            ? `rgba(92, 139, 101, ${alpha * 0.48})`
            : `rgba(31, 36, 48, ${alpha * 0.24})`;
        }
        ctx.fill();

        // Dynamic ultra-thin constellation lines connecting nearby particles to cursor
        if (hasPointer && p.layer >= 1) {
          const dx = px - smoothCursorX;
          const dy = py - smoothCursorY;
          const distSq = dx * dx + dy * dy;
          if (distSq < constellationThresholdSq) {
            const dist = Math.sqrt(distSq);
            const lineAlpha = (1 - dist / constellationThreshold) * (isNight ? 0.26 : 0.18);
            ctx.beginPath();
            ctx.moveTo(px, py);
            ctx.lineTo(smoothCursorX, smoothCursorY);
            ctx.strokeStyle = isNight
              ? `rgba(143, 185, 150, ${lineAlpha})`
              : `rgba(92, 139, 101, ${lineAlpha})`;
            ctx.lineWidth = 0.75;
            ctx.stroke();
          }
        }
      }

      // 5. Expanding Pale-Sage Click Ripples
      for (let i = ripples.length - 1; i >= 0; i--) {
        const rip = ripples[i];
        const age = (now - rip.bornAt) / 950; // ~0.95s lifetime
        if (age >= 1) {
          ripples.splice(i, 1);
          continue;
        }
        const eased = 1 - Math.pow(1 - age, 3);
        const r = 10 + eased * rip.maxRadius;
        const alpha = (1 - age) * (isNight ? 0.34 : 0.24);

        ctx.beginPath();
        ctx.arc(rip.x, rip.y, r, 0, Math.PI * 2);
        ctx.strokeStyle = isNight
          ? `rgba(163, 201, 168, ${alpha})`
          : `rgba(92, 139, 101, ${alpha})`;
        ctx.lineWidth = 1.25 * (1 - age * 0.5);
        ctx.stroke();
      }

      if (!prefersReducedMotion) {
        rafId = requestAnimationFrame(drawFrame);
      }
    };

    rafId = requestAnimationFrame(drawFrame);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('resize', resize);
      motionQuery.removeEventListener('change', onMotionChange);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="no-print pointer-events-none fixed inset-0 z-0 select-none"
    />
  );
};
