/**
 * LOADER
 *
 * Exact copy of Sage's loader:
 *   - "Sage" title  (NecroCosmic font → we use a serif placeholder)
 *   - "AI model marketplace..." description
 *   - Canvas animation: 4 geometric dots that pulse (replaces the R3F model Sage has)
 *   - Progress bar fills to 100 % in ~2 s
 *   - On 100 %: 1 s hold → GSAP opacity 0 → onComplete fires
 *
 * Animation technique: pure GSAP timeline (no scroll trigger).
 * gsap.timeline() chains animations; each .to()/.from() runs sequentially
 * or in parallel via the position param ("-=0.3" overlaps by 300 ms).
 */
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { useStore } from "../store/useStore";

export function Loader() {
  const rootRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLDivElement>(null);
  const descRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const setIsLoaderReady = useStore((s) => s.setIsLoaderReady);
  const setIsSceneReady = useStore((s) => s.setIsSceneReady);
  const setLoadingProgress = useStore((s) => s.setLoadingProgress);

  useEffect(() => {
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext("2d")!;
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    // ── Canvas animation ──────────────────────────────────────────────────────
    // 80 orbiting dots arranged in concentric rings.
    // Each dot drifts toward the center over 2 s (simulating a loading vortex).
    const cx = canvas.width / 2;
    const cy = canvas.height / 2;

    const dots = Array.from({ length: 80 }, (_, i) => {
      const angle = (i / 80) * Math.PI * 2 + Math.random() * 0.4;
      const dist = 60 + Math.random() * 260;
      return {
        angle,
        dist,
        speed: 0.003 + Math.random() * 0.004, // rotation speed (rad/frame)
        r: Math.random() * 2 + 0.5,            // dot radius (px)
        alpha: Math.random() * 0.4 + 0.15,     // opacity
      };
    });

    let rafId: number;
    let elapsed = 0;

    const drawCanvas = () => {
      elapsed += 1 / 60; // approx seconds at 60 fps
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      for (const d of dots) {
        d.angle += d.speed;
        // Slowly collapse toward center as loading progresses
        d.dist = Math.max(0, d.dist - elapsed * 0.04);
        const x = cx + Math.cos(d.angle) * d.dist;
        const y = cy + Math.sin(d.angle) * d.dist;
        ctx.beginPath();
        ctx.arc(x, y, d.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255,255,255,${d.alpha})`;
        ctx.fill();
      }
      rafId = requestAnimationFrame(drawCanvas);
    };
    drawCanvas();

    // ── Progress simulation ───────────────────────────────────────────────────
    // Sage increments progress 0 → 100 by loading GLTF assets sequentially.
    // We simulate it with a simple counter that ticks every 50 ms.
    let progress = 0;
    const interval = setInterval(() => {
      progress = Math.min(100, progress + Math.random() * 8 + 4);
      setLoadingProgress(progress);

      // Grow the progress bar
      if (barRef.current) {
        gsap.to(barRef.current, {
          width: `${progress}%`,
          duration: 0.3,
          ease: "power2.out",
          overwrite: true,
        });
      }

      if (progress >= 100) {
        clearInterval(interval);
        // Sage: 1 s hold after 100 % before fading out
        setTimeout(() => {
          setIsLoaderReady(true); // allow main scene to start preloading
          gsap.to(rootRef.current, {
            opacity: 0,
            duration: 1,
            ease: "power2.out",
            onComplete: () => {
              cancelAnimationFrame(rafId);
              // Mark scene ready → Lenis starts, GSAP triggers fire
              setIsSceneReady(true);
            },
          });
        }, 1000);
      }
    }, 60);

    // ── Entrance animation ────────────────────────────────────────────────────
    // Simple stagger: title → description appear from below
    const tl = gsap.timeline();
    tl.from(titleRef.current, { y: 30, opacity: 0, duration: 0.8, ease: "power3.out" })
      .from(descRef.current, { y: 20, opacity: 0, duration: 0.6, ease: "power2.out" }, "-=0.4");

    return () => {
      cancelAnimationFrame(rafId);
      clearInterval(interval);
      tl.kill();
    };
  }, [setIsLoaderReady, setIsSceneReady, setLoadingProgress]);

  return (
    <div ref={rootRef} className="loader-root">
      {/* Orbiting dots canvas — sits behind text */}
      <canvas ref={canvasRef} className="loader-canvas" />

      {/* "Sage" — matches original font size and weight */}
      <div className="text-container">
        <h3 ref={titleRef} className="loader-brand">
          Sage
          {/* Superscript ® — matches the original CSS :after pseudo-element */}
          <sup className="loader-brand-reg">®</sup>
        </h3>
        <p ref={descRef} className="loader-desc">
          AI model marketplace for anyone to upload their
          <br />
          custom models and monetize them
        </p>
      </div>

      {/* Progress bar — bottom of screen, matching Sage layout */}
      <div className="loader-progress-wrap">
        <div className="loader-track">
          <div ref={barRef} className="loader-bar" />
        </div>
      </div>
    </div>
  );
}
