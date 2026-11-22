"use client";

import { useEffect, useRef } from "react";

interface Particle {
  // Target 3D coordinates relative to canvas center
  tx: number;
  ty: number;
  tz: number;
  // Current 3D coordinates relative to canvas center
  x: number;
  y: number;
  z: number;
  // Velocity
  vx: number;
  vy: number;
  vz: number;
  // Visual traits
  baseSize: number;
  colorIndex: number;
  delay: number;
  phase: number;
  energy: number;
}

interface Shockwave {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  strength: number;
}

export interface VetraHero3DProps {
  isLight: boolean;
}

const DARK_PALETTE = ["#38bdf8", "#60a5fa", "#818cf8", "#a78bfa", "#34d399"] as const;
const LIGHT_PALETTE = ["#0284c7", "#2563eb", "#4f46e5", "#7c3aed", "#059669"] as const;

const FOV = 640;

function pickSpawnPoint(
  width: number,
  height: number,
  tx: number,
  ty: number,
): { x: number; y: number; z: number } {
  // Spawn particles from all 4 sides (left, right, top, bottom) plus dramatic 3D Z depth.
  const edge = Math.floor(Math.random() * 4);
  const halfW = width * 0.5;
  const halfH = height * 0.5;
  const spread = 140 + Math.random() * 260;

  if (edge === 0) {
    // Left
    return {
      x: -halfW - spread,
      y: ty + (Math.random() - 0.5) * height * 1.1,
      z: (Math.random() - 0.3) * 520,
    };
  }
  if (edge === 1) {
    // Right
    return {
      x: halfW + spread,
      y: ty + (Math.random() - 0.5) * height * 1.1,
      z: (Math.random() - 0.3) * 520,
    };
  }
  if (edge === 2) {
    // Top
    return {
      x: tx + (Math.random() - 0.5) * width * 0.9,
      y: -halfH - spread,
      z: (Math.random() - 0.3) * 520,
    };
  }
  // Bottom
  return {
    x: tx + (Math.random() - 0.5) * width * 0.9,
    y: halfH + spread,
    z: (Math.random() - 0.3) * 520,
  };
}

function sampleVetraParticles(width: number, height: number, reducedMotion: boolean): Particle[] {
  const offscreen = document.createElement("canvas");
  offscreen.width = Math.max(1, Math.floor(width));
  offscreen.height = Math.max(1, Math.floor(height));
  const ctx = offscreen.getContext("2d", { willReadFrequently: true });
  if (!ctx) {
    return [];
  }

  // Huge bold display typography filling the hero width.
  const fontSize = Math.min(Math.max(width * 0.23, 86), 235);
  ctx.clearRect(0, 0, offscreen.width, offscreen.height);
  ctx.fillStyle = "#ffffff";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = `900 ${fontSize}px "Inter", -apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", sans-serif`;

  const letters = "VETRA";
  const letterSpacing = fontSize * 0.08;
  const chars = letters.split("");
  const metrics = chars.map((ch) => ctx.measureText(ch).width);
  const totalWidth =
    metrics.reduce((sum, w) => sum + w, 0) + letterSpacing * Math.max(0, chars.length - 1);

  let cursorX = (offscreen.width - totalWidth) * 0.5;
  const centerY = offscreen.height * 0.52;

  for (let i = 0; i < chars.length; i += 1) {
    const ch = chars[i] ?? "";
    const charW = metrics[i] ?? 0;
    ctx.fillText(ch, cursorX + charW * 0.5, centerY);
    cursorX += charW + letterSpacing;
  }

  const imageData = ctx.getImageData(0, 0, offscreen.width, offscreen.height).data;
  const step = width < 640 ? 4 : 5;
  const halfW = offscreen.width * 0.5;
  const halfH = offscreen.height * 0.5;
  const particles: Particle[] = [];

  for (let y = 0; y < offscreen.height; y += step) {
    for (let x = 0; x < offscreen.width; x += step) {
      const alpha = imageData[(y * offscreen.width + x) * 4 + 3] ?? 0;
      if (alpha < 140) {
        continue;
      }

      const tx = x - halfW;
      const ty = y - halfH;
      // Volumetric 3D extrusion depth slices so tilting reveals genuine 3D thickness.
      const tz = (Math.random() - 0.5) * 34;
      const normX = Math.max(0, Math.min(1, x / offscreen.width));
      const colorIndex = Math.min(4, Math.floor(normX * 5));

      const spawn = reducedMotion ? { x: tx, y: ty, z: tz } : pickSpawnPoint(width, height, tx, ty);

      particles.push({
        tx,
        ty,
        tz,
        x: spawn.x,
        y: spawn.y,
        z: spawn.z,
        vx: 0,
        vy: 0,
        vz: 0,
        baseSize: width < 640 ? 1.55 + Math.random() * 1.0 : 1.75 + Math.random() * 1.25,
        colorIndex,
        // Slow, staggered cinematic wave across V -> E -> T -> R -> A
        delay: reducedMotion ? 0 : normX * 920 + Math.random() * 460,
        phase: Math.random() * Math.PI * 2,
        energy: 0,
      });
    }
  }

  return particles;
}

export function VetraHero3D({ isLight }: VetraHero3DProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<Particle[]>([]);
  const shockwavesRef = useRef<Shockwave[]>([]);
  const startTimeRef = useRef<number>(0);
  const isLightRef = useRef<boolean>(isLight);

  const pointerRef = useRef<{
    x: number;
    y: number;
    normX: number;
    normY: number;
    active: boolean;
    speed: number;
  }>({
    x: 0,
    y: 0,
    normX: 0,
    normY: 0,
    active: false,
    speed: 0,
  });

  const rotationRef = useRef<{ rx: number; ry: number }>({ rx: 0, ry: 0 });
  const sizeRef = useRef<{ width: number; height: number }>({ width: 960, height: 260 });

  useEffect(() => {
    isLightRef.current = isLight;
  }, [isLight]);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) {
      return;
    }

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const rebuild = () => {
      const rect = container.getBoundingClientRect();
      const width = Math.max(320, Math.floor(rect.width));
      const height = width < 640 ? 170 : 250;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      sizeRef.current = { width, height };
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;

      particlesRef.current = sampleVetraParticles(width, height, reducedMotion);
      startTimeRef.current = performance.now();
    };

    rebuild();

    const observer = new ResizeObserver(() => {
      rebuild();
    });
    observer.observe(container);

    let rafId = 0;

    const renderFrame = (now: number) => {
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        return;
      }

      const { width, height } = sizeRef.current;
      const dpr = canvas.width / Math.max(1, width);
      const elapsed = now - startTimeRef.current;
      const isReady = reducedMotion || elapsed > 2600;

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, width, height);

      const pointer = pointerRef.current;
      const rot = rotationRef.current;

      // Smooth 3D tilt only while hovering; completely still and stable when idle.
      const targetRotY = pointer.active ? pointer.normX * 0.28 : 0;
      const targetRotX = pointer.active ? -pointer.normY * 0.2 : 0;

      rot.ry += (targetRotY - rot.ry) * 0.055;
      rot.rx += (targetRotX - rot.rx) * 0.055;

      const cosY = Math.cos(rot.ry);
      const sinY = Math.sin(rot.ry);
      const cosX = Math.cos(rot.rx);
      const sinX = Math.sin(rot.rx);

      const halfW = width * 0.5;
      const halfH = height * 0.5;
      const palette = isLightRef.current ? LIGHT_PALETTE : DARK_PALETTE;
      const particles = particlesRef.current;
      const shockwaves = shockwavesRef.current;

      // Update active shockwaves.
      for (let i = shockwaves.length - 1; i >= 0; i -= 1) {
        const wave = shockwaves[i];
        if (!wave) continue;
        wave.radius += 14;
        wave.strength *= 0.94;
        if (wave.radius > wave.maxRadius || wave.strength < 0.03) {
          shockwaves.splice(i, 1);
        }
      }

      // Draw subtle cursor prism aura when hovered after assembly.
      if (isReady && pointer.active && !reducedMotion) {
        const aura = ctx.createRadialGradient(
          pointer.x + halfW,
          pointer.y + halfH,
          4,
          pointer.x + halfW,
          pointer.y + halfH,
          130,
        );
        if (isLightRef.current) {
          aura.addColorStop(0, "rgba(79, 70, 229, 0.16)");
          aura.addColorStop(0.5, "rgba(14, 165, 233, 0.08)");
          aura.addColorStop(1, "rgba(14, 165, 233, 0)");
        } else {
          aura.addColorStop(0, "rgba(56, 189, 248, 0.22)");
          aura.addColorStop(0.45, "rgba(167, 139, 250, 0.11)");
          aura.addColorStop(1, "rgba(56, 189, 248, 0)");
        }
        ctx.fillStyle = aura;
        ctx.beginPath();
        ctx.arc(pointer.x + halfW, pointer.y + halfH, 130, 0, Math.PI * 2);
        ctx.fill();
      }

      const energized: Array<{ sx: number; sy: number; energy: number }> = [];
      const hoverRadius = 115;

      for (let i = 0; i < particles.length; i += 1) {
        const p = particles[i];
        if (!p) continue;

        if (elapsed >= p.delay) {
          // Delicate per-particle micro-orbit so tiny dots stay organically alive
          // while the overall VETRA word stays rock-solid still.
          const microActive = isReady && !reducedMotion;
          const t = now * 0.0014;
          const driftX = microActive ? Math.cos(t + p.phase * 1.7) * 1.15 : 0;
          const driftY = microActive ? Math.sin(t * 1.15 + p.phase * 2.3) * 1.15 : 0;
          const driftZ = microActive ? Math.sin(t * 0.85 + p.phase) * 2.4 : 0;

          // Silky, slow, critically-damped glide into exact stable 3D coordinates.
          const springK = isReady ? 0.055 : 0.026;
          const damping = isReady ? 0.84 : 0.875;

          const dxT = p.tx + driftX - p.x;
          const dyT = p.ty + driftY - p.y;
          const dzT = p.tz + driftZ - p.z;

          p.vx = (p.vx + dxT * springK) * damping;
          p.vy = (p.vy + dyT * springK) * damping;
          p.vz = (p.vz + dzT * springK) * damping;

          // Smooth interactive hover vortex + 3D Z-lift repulsion once assembled.
          if (isReady && pointer.active && !reducedMotion) {
            const dxM = p.x - pointer.x;
            const dyM = p.y - pointer.y;
            const distSq = dxM * dxM + dyM * dyM;

            if (distSq < hoverRadius * hoverRadius && distSq > 0.01) {
              const dist = Math.sqrt(distSq);
              const falloff = 1 - dist / hoverRadius;
              const force = falloff * falloff * (9.5 + Math.min(pointer.speed * 0.25, 7));
              const nx = dxM / dist;
              const ny = dyM / dist;

              // Radial repulsion + tangential orbital swirl + forward 3D Z-pop.
              p.vx += nx * force - ny * force * 0.5;
              p.vy += ny * force + nx * force * 0.5;
              p.vz -= falloff * 18;
              p.energy = Math.min(1, p.energy + falloff * 0.38);
            }
          }

          // Click shockwave 3D ripple.
          for (let w = 0; w < shockwaves.length; w += 1) {
            const wave = shockwaves[w];
            if (!wave) continue;
            const dxW = p.x - wave.x;
            const dyW = p.y - wave.y;
            const dW = Math.sqrt(dxW * dxW + dyW * dyW) || 1;
            const band = Math.abs(dW - wave.radius);
            if (band < 46) {
              const impulse = (1 - band / 46) * wave.strength * 20;
              p.vx += (dxW / dW) * impulse;
              p.vy += (dyW / dW) * impulse;
              p.vz -= impulse * 2.2;
              p.energy = Math.min(1, p.energy + 0.65);
            }
          }

          p.x += p.vx;
          p.y += p.vy;
          p.z += p.vz;
        }

        p.energy *= 0.91;

        // 3D rotation around Y then X axes.
        const x1 = p.x * cosY - p.z * sinY;
        const z1 = p.x * sinY + p.z * cosY;
        const y2 = p.y * cosX - z1 * sinX;
        const z2 = p.y * sinX + z1 * cosX;

        const depth = FOV + z2;
        if (depth <= 20) {
          continue;
        }

        const scale = FOV / depth;
        const sx = halfW + x1 * scale;
        const sy = halfH + y2 * scale;
        const twinkle =
          isReady && !reducedMotion ? 0.86 + 0.24 * Math.sin(now * 0.0028 + p.phase * 3.1) : 1;
        const radius = Math.max(
          0.7,
          p.baseSize * scale * (0.94 + 0.1 * twinkle) * (1 + p.energy * 0.75),
        );
        const depthAlpha = Math.max(0.28, Math.min(1, (0.58 + (scale - 0.82) * 1.4) * twinkle));

        // Draw luminous dot particle.
        ctx.beginPath();
        ctx.arc(sx, sy, radius, 0, Math.PI * 2);

        if (p.energy > 0.25) {
          ctx.fillStyle = isLightRef.current
            ? `rgba(79, 70, 229, ${Math.min(1, depthAlpha + 0.25)})`
            : `rgba(240, 249, 255, ${Math.min(1, depthAlpha + 0.3)})`;
          ctx.fill();

          // Soft neon bloom halo on energized hover dots.
          ctx.beginPath();
          ctx.arc(sx, sy, radius * 2.4, 0, Math.PI * 2);
          ctx.fillStyle = isLightRef.current
            ? `rgba(56, 189, 248, ${p.energy * 0.24})`
            : `rgba(125, 211, 252, ${p.energy * 0.28})`;
          ctx.fill();

          if (energized.length < 75) {
            energized.push({ sx, sy, energy: p.energy });
          }
        } else {
          ctx.globalAlpha = depthAlpha;
          ctx.fillStyle = palette[p.colorIndex] ?? palette[0];
          ctx.fill();
          ctx.globalAlpha = 1;
        }
      }

      // Draw holographic constellation energy filaments between hover-energized dots.
      if (energized.length > 1) {
        ctx.lineWidth = 0.75;
        for (let i = 0; i < energized.length; i += 1) {
          const a = energized[i];
          if (!a) continue;
          for (let j = i + 1; j < energized.length; j += 1) {
            const b = energized[j];
            if (!b) continue;
            const dx = a.sx - b.sx;
            const dy = a.sy - b.sy;
            const distSq = dx * dx + dy * dy;
            if (distSq < 1450) {
              const alpha = (1 - Math.sqrt(distSq) / 38) * Math.min(a.energy, b.energy) * 0.55;
              ctx.strokeStyle = isLightRef.current
                ? `rgba(79, 70, 229, ${alpha})`
                : `rgba(165, 243, 252, ${alpha})`;
              ctx.beginPath();
              ctx.moveTo(a.sx, a.sy);
              ctx.lineTo(b.sx, b.sy);
              ctx.stroke();
            }
          }
        }
      }

      pointer.speed *= 0.86;
      ctx.restore();
      rafId = requestAnimationFrame(renderFrame);
    };

    rafId = requestAnimationFrame(renderFrame);

    return () => {
      cancelAnimationFrame(rafId);
      observer.disconnect();
    };
  }, []);

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const cx = event.clientX - rect.left - rect.width * 0.5;
    const cy = event.clientY - rect.top - rect.height * 0.5;
    const prev = pointerRef.current;
    const speed = Math.hypot(cx - prev.x, cy - prev.y);

    pointerRef.current = {
      x: cx,
      y: cy,
      normX: Math.max(-1, Math.min(1, cx / Math.max(1, rect.width * 0.5))),
      normY: Math.max(-1, Math.min(1, cy / Math.max(1, rect.height * 0.5))),
      active: true,
      speed,
    };
  };

  const handlePointerLeave = () => {
    pointerRef.current.active = false;
    pointerRef.current.speed = 0;
  };

  const handleClick = (event: React.MouseEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const cx = event.clientX - rect.left - rect.width * 0.5;
    const cy = event.clientY - rect.top - rect.height * 0.5;
    shockwavesRef.current.push({
      x: cx,
      y: cy,
      radius: 10,
      maxRadius: Math.max(rect.width, rect.height) * 0.75,
      strength: 1,
    });
  };

  return (
    /* biome-ignore lint/a11y/useKeyWithClickEvents: Decorative 3D canvas responds to hover vortex and click shockwave. */
    /* biome-ignore lint/a11y/noStaticElementInteractions: Decorative 3D canvas responds to hover vortex and click shockwave. */
    <div
      ref={containerRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      onClick={handleClick}
      className="relative mb-2 w-full cursor-crosshair select-none"
    >
      <canvas
        ref={canvasRef}
        aria-label="Interactive 3D particle VETRA typography"
        data-vt-hero-canvas=""
        className="block w-full"
      />
    </div>
  );
}
