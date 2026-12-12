import { useEffect, useRef } from "react";

interface ParticleCanvasProps {
  count?: number;
  maxRadius?: number;
  speed?: number;
  className?: string;
}

/**
 * Lightweight, visibility-aware floating particle canvas.
 * Pauses animation offscreen / when tab is hidden and uses a pre-rendered
 * glow sprite instead of per-frame ctx.shadowBlur Gaussian blurs.
 */
const ParticleCanvas = ({
  count = 28,
  maxRadius = 1.6,
  speed = 0.25,
  className = "absolute inset-0 pointer-events-none z-0 w-full h-full opacity-50"
}: ParticleCanvasProps) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReducedMotion) return;

    // Pre-render a soft glowing dot sprite once to avoid per-frame shadowBlur
    const spriteSize = 32;
    const sprite = document.createElement("canvas");
    sprite.width = spriteSize;
    sprite.height = spriteSize;
    const sCtx = sprite.getContext("2d");
    if (sCtx) {
      const half = spriteSize / 2;
      const grad = sCtx.createRadialGradient(half, half, 0, half, half, half);
      grad.addColorStop(0, "rgba(96, 165, 250, 1)");
      grad.addColorStop(0.25, "rgba(59, 130, 246, 0.7)");
      grad.addColorStop(1, "rgba(59, 130, 246, 0)");
      sCtx.fillStyle = grad;
      sCtx.fillRect(0, 0, spriteSize, spriteSize);
    }

    let animationFrameId = 0;
    let isVisible = false;
    let isTabVisible = document.visibilityState !== "hidden";

    // Render at 1x CSS pixels (soft particles don't need high-DPI)
    let width = (canvas.width = canvas.parentElement?.clientWidth || window.innerWidth);
    let height = (canvas.height = canvas.parentElement?.clientHeight || window.innerHeight);

    const particleCount = width < 768 ? Math.min(count, 16) : count;
    const particles = Array.from({ length: particleCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      radius: Math.random() * maxRadius + 0.6,
      vx: (Math.random() - 0.5) * speed,
      vy: (Math.random() - 0.5) * speed,
      alpha: Math.random() * 0.45 + 0.2,
      pulse: Math.random() * Math.PI * 2,
      pulseSpeed: 0.03 + Math.random() * 0.03
    }));

    const ro = new ResizeObserver((entries) => {
      const rect = entries[0]?.contentRect;
      if (!rect || !canvas) return;
      const nextW = Math.max(1, Math.round(rect.width));
      const nextH = Math.max(1, Math.round(rect.height));
      if (nextW !== width || nextH !== height) {
        width = canvas.width = nextW;
        height = canvas.height = nextH;
      }
    });
    if (canvas.parentElement) {
      ro.observe(canvas.parentElement);
    }

    let lastFrameTime = 0;
    const frameInterval = 1000 / 30; // 30fps is silky-smooth for slow drifting dust

    const render = (now: number) => {
      if (!isVisible || !isTabVisible) {
        animationFrameId = 0;
        return;
      }

      animationFrameId = requestAnimationFrame(render);

      if (now - lastFrameTime < frameInterval) return;
      lastFrameTime = now;

      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.pulse += p.pulseSpeed;

        if (p.x < 0) p.x = width;
        else if (p.x > width) p.x = 0;
        if (p.y < 0) p.y = height;
        else if (p.y > height) p.y = 0;

        const alpha = Math.max(0.1, Math.min(0.8, p.alpha + Math.sin(p.pulse) * 0.2));
        const drawSize = p.radius * 7;

        ctx.globalAlpha = alpha;
        ctx.drawImage(sprite, p.x - drawSize / 2, p.y - drawSize / 2, drawSize, drawSize);
      }
      ctx.globalAlpha = 1;
    };

    const startLoop = () => {
      if (!animationFrameId && isVisible && isTabVisible) {
        lastFrameTime = 0;
        animationFrameId = requestAnimationFrame(render);
      }
    };

    const stopLoop = () => {
      if (animationFrameId) {
        cancelAnimationFrame(animationFrameId);
        animationFrameId = 0;
      }
    };

    const io = new IntersectionObserver(
      (entries) => {
        isVisible = entries.some((e) => e.isIntersecting);
        if (isVisible) startLoop();
        else stopLoop();
      },
      { threshold: 0.01 }
    );
    io.observe(canvas);

    const onVisChange = () => {
      isTabVisible = document.visibilityState !== "hidden";
      if (isTabVisible) startLoop();
      else stopLoop();
    };
    document.addEventListener("visibilitychange", onVisChange);

    return () => {
      stopLoop();
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVisChange);
    };
  }, [count, maxRadius, speed]);

  return <canvas ref={canvasRef} className={className} />;
};

export default ParticleCanvas;
