import { useEffect, useRef } from "react";

interface Bubble {
  x: number;
  y: number;
  r: number;
  vy: number;
  swayAmp: number;
  swayFreq: number;
  phase: number;
  alpha: number;
}

interface Plankton {
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  phase: number;
  pulse: number;
  tint: string;
  alpha: number;
}

function rand(min: number, max: number) {
  return min + Math.random() * (max - min);
}

/**
 * Restrained ambient underwater backdrop shared behind secondary AQUALENS views.
 * Renders soft sunlight rays via CSS and sparse rising bubbles / plankton via a
 * single lightweight 2D canvas that pauses when hidden or under reduced motion.
 */
export function UnderwaterBackdrop() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduceMotion =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(1.5, window.devicePixelRatio || 1);
    let rafId = 0;
    let paused = false;
    let lastTime = 0;
    let elapsed = 0;

    let bubbles: Bubble[] = [];
    let plankton: Plankton[] = [];

    const seed = () => {
      const bCount = width < 768 ? 10 : 18;
      bubbles = Array.from({ length: bCount }, () => ({
        x: rand(0.02, 0.98) * width,
        y: rand(0, 1) * height,
        r: rand(1.2, 3.6),
        vy: rand(9, 20),
        swayAmp: rand(5, 14),
        swayFreq: rand(0.35, 0.8),
        phase: rand(0, Math.PI * 2),
        alpha: rand(0.09, 0.24),
      }));

      const pCount = width < 768 ? 22 : 38;
      plankton = Array.from({ length: pCount }, (_, i) => ({
        x: rand(0, width),
        y: rand(0, height),
        r: rand(0.7, 1.6),
        vx: rand(-3.5, 4.0),
        vy: rand(-1.8, 2.2),
        phase: rand(0, Math.PI * 2),
        pulse: rand(0.3, 0.75),
        tint:
          i % 3 === 0
            ? "231, 240, 217"
            : i % 3 === 1
              ? "168, 232, 213"
              : "57, 198, 176",
        alpha: rand(0.08, 0.22),
      }));
    };

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(1.5, window.devicePixelRatio || 1);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      seed();
    };

    const render = (t: number) => {
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < plankton.length; i++) {
        const p = plankton[i];
        const a = p.alpha * (0.65 + 0.35 * Math.sin(t * p.pulse + p.phase));
        ctx.fillStyle = `rgba(${p.tint}, ${a.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }

      for (let i = 0; i < bubbles.length; i++) {
        const b = bubbles[i];
        const bx = b.x + Math.sin(t * b.swayFreq + b.phase) * b.swayAmp;
        ctx.beginPath();
        ctx.arc(bx, b.y, b.r, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(168, 232, 213, ${b.alpha.toFixed(3)})`;
        ctx.lineWidth = Math.max(0.6, b.r * 0.18);
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(
          bx - b.r * 0.3,
          b.y - b.r * 0.3,
          Math.max(0.4, b.r * 0.2),
          0,
          Math.PI * 2,
        );
        ctx.fillStyle = `rgba(255, 255, 255, ${(b.alpha * 0.85).toFixed(3)})`;
        ctx.fill();
      }
    };

    const frame = (now: number) => {
      if (paused) return;
      if (!lastTime) lastTime = now;
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      elapsed += dt;

      for (let i = 0; i < bubbles.length; i++) {
        const b = bubbles[i];
        b.y -= b.vy * dt;
        if (b.y < -12) {
          b.y = height + rand(8, 28);
          b.x = rand(0.02, 0.98) * width;
        }
      }

      for (let i = 0; i < plankton.length; i++) {
        const p = plankton[i];
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        if (p.x < -8) p.x = width + 8;
        if (p.x > width + 8) p.x = -8;
        if (p.y < -8) p.y = height + 8;
        if (p.y > height + 8) p.y = -8;
      }

      render(elapsed);
      rafId = requestAnimationFrame(frame);
    };

    resize();
    render(0);

    if (!reduceMotion) {
      rafId = requestAnimationFrame(frame);
    }

    let timer: ReturnType<typeof setTimeout> | undefined;
    const onResize = () => {
      if (timer) clearTimeout(timer);
      timer = setTimeout(() => {
        resize();
        render(elapsed);
      }, 150);
    };

    const onVisibility = () => {
      if (document.hidden) {
        paused = true;
        if (rafId) cancelAnimationFrame(rafId);
        rafId = 0;
      } else if (!reduceMotion) {
        paused = false;
        lastTime = 0;
        rafId = requestAnimationFrame(frame);
      }
    };

    window.addEventListener("resize", onResize);
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      if (timer) clearTimeout(timer);
      window.removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return (
    <div
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      aria-hidden="true"
    >
      {/* Subtle underwater light shafts coming softly from above */}
      <div className="aq-backdrop-ray aq-backdrop-ray--a" />
      <div className="aq-backdrop-ray aq-backdrop-ray--b" />
      <div className="aq-backdrop-ray aq-backdrop-ray--c" />
      <canvas ref={canvasRef} className="block h-full w-full" />
    </div>
  );
}
