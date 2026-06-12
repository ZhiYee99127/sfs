/**
 * APP  (yQ / _Q in Sage source)
 *
 * ── Scroll architecture ───────────────────────────────────────────────────────
 *
 *   body / window   ← native scroll source
 *     └── Lenis     ← smooths the scroll, drives GSAP ScrollTrigger
 *
 *   DOM tree:
 *     <body>
 *       <canvas />           ← R3F MainScene (position: fixed, z-index: 1)
 *       <div #ui-layer />    ← HTML overlays (position: fixed, z-index: 9999)
 *         <Header />           top nav: logo | Enter App | scroll tracker
 *         <Footer />           overlay wordmark + fixed bottom bar
 *       <div #scroll-container style="height:12600px" />  ← scroll driver
 *
 * ── Boot sequence ─────────────────────────────────────────────────────────────
 *   1. Loader mounts → progress bar fills → 1 s hold → fade out
 *   2. setIsLoaderReady(true)  → main content (3D + UI) mounts
 *   3. Loader fully hidden → setIsSceneReady(true) → Lenis starts
 *   4. ScrollTrigger.refresh() → all trigger positions recalculated
 */
import { useEffect } from "react";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ScrollToPlugin } from "gsap/ScrollToPlugin";
import { Loader } from "./components/Loader";
import { MainScene } from "./scene/MainScene";
import { NoiseOverlay } from "./components/NoiseOverlay";
import { Header } from "./ui/Header";
import { Footer } from "./ui/Footer";
import { useStore } from "./store/useStore";
import "./App.css";

gsap.registerPlugin(ScrollTrigger, ScrollToPlugin);

/** Matches Sage's 12 600 px scroll container */
const SCROLL_HEIGHT = 12_600;

export default function App() {
  const isLoaderReady = useStore((s) => s.isLoaderReady);
  const isSceneReady = useStore((s) => s.isSceneReady);

  useEffect(() => {
    if (!isSceneReady) return;

    /**
     * Lenis smooth scroll (yQ in Sage source):
     *   syncTouch: true      — smooth on trackpad/touch too
     *   duration: 1.2        — inertia length in seconds
     *   easing               — exponential decay (feels snappy then settles)
     *
     * GSAP integration:
     *   lenis.on("scroll", ScrollTrigger.update)
     *     → ScrollTrigger recalculates every time Lenis moves
     *   gsap.ticker.add(t => lenis.raf(t * 1000))
     *     → Lenis runs on the GSAP clock (shared rAF, avoids double-RAF)
     *   lagSmoothing(0)
     *     → Prevents GSAP from "catching up" after a hidden tab resumes
     */
    const lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      syncTouch: true,
    });

    lenis.on("scroll", ScrollTrigger.update);
    const tick = (t: number) => lenis.raf(t * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    // Refresh after Lenis is attached so all scroll positions are accurate
    ScrollTrigger.refresh();

    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
    };
  }, [isSceneReady]);

  return (
    <>
      {/* ── Loader: always mounted, fades out via GSAP ──────────────────── */}
      <Loader />

      {/* ── Main experience: mounts once loader is fully done ───────────── */}
      {isLoaderReady && (
        <>
          {/* R3F canvas — fixed, full-screen, z-index: 1 */}
          <MainScene />

          {/* Film grain overlay — fixed, z-index: 9 999 999, mix-blend: overlay */}
          {/* <NoiseOverlay /> */}

          {/* HTML UI layer — fixed, z-index: 9999, pointer-events: none wrapper */}
          <div id="ui-layer">
            {/* Header: Sage logo | Enter App | scroll progress ring */}
            <Header />
            {/* Footer: scroll-driven wordmark overlay + fixed social bottom bar */}
            <Footer />
          </div>

          {/**
           * Scroll driver — 12 600 px tall, no visual content.
           * This is the only element that makes the page scrollable.
           * All GSAP ScrollTrigger animations reference it as their trigger.
           */}
          <div id="scroll-container" style={{ height: SCROLL_HEIGHT }} />
        </>
      )}
    </>
  );
}
