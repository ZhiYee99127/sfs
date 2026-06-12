/**
 * HEADER  (fK in Sage source)
 *
 * Three-column fixed nav bar that slides into view on first scroll.
 *
 * ── Layout ────────────────────────────────────────────────────────────────────
 *
 *   [  Sage (logo)  ]   [ Enter App btn ]   [ ⬤ scroll tracker ]
 *      left slot           center slot           right slot
 *
 * ── mix-blend-mode: difference trick ─────────────────────────────────────────
 * The inner wrapper uses `mix-blend-mode: difference`.
 * White text/icons on this layer appear as black over white backgrounds and
 * white over dark backgrounds — automatically readable everywhere.
 * The scroll tracker (conic ring) sits OUTSIDE the blend wrapper so it keeps
 * its real colours.
 *
 * ── Scroll animation ($J in Sage source) ─────────────────────────────────────
 *   gsap.set(el, { y: 200 })    ← starts 200 px below viewport bottom edge
 *   scroll 200 → 1400 px: y → 0  ← rises up into position
 * Effect: header is hidden behind the loader and rises in as the user
 * first touches the scroll.
 *
 * ── Enter App button hover (Framer Motion) ───────────────────────────────────
 * Two <span> siblings, stacked via absolute positioning inside overflow:hidden.
 *   Span 1: y=11 → y=-20 on hover (slides out upward)
 *   Span 2: y=16 → y=-12 on hover (slides in from below)
 * Only one is clipped-visible at a time → text appears to scroll vertically.
 */
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { motion } from "framer-motion";
import { ScrollTracker } from "./ScrollTracker";

gsap.registerPlugin(ScrollTrigger);

export function Header() {
  const headerRef = useRef<HTMLDivElement>(null);
  const [hovered, setHovered] = useState(false);

  useEffect(() => {
    const el = headerRef.current;
    if (!el) return;

    // $J animation: start below, rise into position on first scroll
    gsap.set(el, { y: 100 });
    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: "#scroll-container",
        start: "top+=100 top",
        end: "+=1200",
        scrub: true,
        toggleActions: "play none none reverse",
      },
    });
    tl.to(el, { y: 0, ease: "power1.inOut" });

    return () => { tl.kill(); };
  }, []);

  const scrollToTop = () =>
    gsap.to(window, { scrollTo: 0, duration: 2, ease: "power3.inOut" });

  return (
    /**
     * Outer shell: fixed full-screen, pointer-events: none.
     * This div is NOT blend-difference so the scroll tracker
     * retains its real conic-gradient colour.
     */
    <div className="header-shell">
      {/**
       * The blended inner bar — mix-blend-difference applies here
       * so the Sage logo + Enter App text invert against the scene.
       */}
      <div ref={headerRef} className="header-bar">

        {/* ── LEFT — Sage logo ──────────────────────────────────────────────── */}
        <div className="header-col header-left">
          <button
            className="header-logo pointer-events-auto"
            onClick={scrollToTop}
            aria-label="Scroll to top"
          >
            {/* Circular "S" badge matching Sage's icon style */}
            <span className="header-logo-badge">S</span>
            <span className="header-logo-text">age</span>
          </button>
        </div>

        {/* ── CENTER — "Enter App" button ──────────────────────────────────── */}
        <div className="header-col header-center pointer-events-auto">
          {/**
           * ── Button anatomy ────────────────────────────────────────────────
           *
           *   .btn-wrapper  (padding: 2px → the 2 px gap IS the border area)
           *     overflow: hidden  → clips the spinning gradient to rounded rect
           *     isolation: isolate → breaks out of header mix-blend-difference
           *       so bg/text colours are real values, not inverted against scene
           *
           *     .btn-spin-border  (conic-gradient, rotates 1 round on hover)
           *     .btn-enter        (the button: black → white on hover)
           *       .btn-bg-fill    (white overlay, opacity 0 → 1 on hover)  z:1
           *       .btn-label      (text, color white → black on hover)      z:2
           */}
          <div
            className="btn-wrapper"
            onMouseEnter={() => setHovered(true)}
            onMouseLeave={() => setHovered(false)}
          >

            {/**
             * ── EFFECT 1: SPINNING BORDER ─────────────────────────────────
             *
             * A conic-gradient div placed inside the 2 px padding gap.
             * The gradient: one bright-white "comet" arc (~20% wide)
             * on a mostly-transparent base.
             *
             *   At rest   → opacity 0.25, rotate 0  (faint static border)
             *   On hover  → opacity 1.0, rotate 360 once then holds
             *
             * repeat: 0 = exactly one full 360° revolution.
             * ease: "easeInOut" → ramps up, peaks, decelerates to a stop.
             *
             * When hover ends: rotate snaps to 0 (duration 0), opacity fades.
             * Next hover re-triggers a clean 0 → 360 sweep.
             */}
            <motion.div
              className="btn-spin-border"
              initial={{ opacity: 0.25, rotate: 0 }}
              animate={
                hovered
                  ? { opacity: 1, rotate: 360 }
                  : { opacity: 0.25, rotate: 0 }
              }
              transition={
                hovered
                  ? {
                      opacity: { duration: 0.15 },
                      rotate: { duration: 1.4, ease: "easeInOut", repeat: 0 },
                    }
                  : {
                      opacity: { duration: 0.5 },
                      rotate: { duration: 0 }, // snap border back instantly
                    }
              }
            />

            {/**
             * ── BUTTON SHELL ──────────────────────────────────────────────
             * Always black background; the white fill (below) overlays it.
             */}
            <motion.button
              className="btn-enter"
              whileTap={{ scale: 0.96 }}
              aria-label="Enter App"
            >

              {/**
               * ── EFFECT 2: GENTLE WHITE BACKGROUND ────────────────────
               *
               * A white div that fades in over the black button on hover.
               * opacity 0 → 1 with ease "easeInOut" over 0.45 s.
               * "Gently" means we avoid a sudden flash — it's a smooth dissolve.
               *
               * z-index: 1 (below text at z-index 2).
               */}
              <motion.span
                className="btn-bg-fill"
                animate={{ opacity: hovered ? 1 : 0 }}
                transition={{ duration: 0.45, ease: "easeInOut" }}
              />

              {/**
               * ── TEXT: ALWAYS CENTERED, AUTO COLOR ────────────────────
               *
               * Single span — no vertical slide, just sits still at centre.
               *
               * Color transition white → black:
               *   Framer Motion animates color directly.
               *   white (#fff) at rest → black (#000) on hover.
               *   Duration matches the bg fade (0.45 s) so text and bg
               *   shift together rather than one leading the other.
               *
               * z-index: 2 → always above the white fill.
               */}
              <motion.span
                className="btn-label"
                animate={{ color: hovered ? "#000000" : "#ffffff" }}
                transition={{ duration: 0.4, ease: "easeInOut" }}
              >
                Enter App
              </motion.span>

            </motion.button>
          </div>
        </div>

        {/* ── RIGHT — conic-gradient scroll progress ring ──────────────────── */}
        {/**
         * Rendered OUTSIDE the mix-blend wrapper so the conic gradient
         * keeps its actual white/transparent colours (blend-difference
         * would invert the white fill).
         * pointer-events: none — purely decorative.
         */}
        <div className="header-col header-right">
          <div className="header-tracker">
            <ScrollTracker />
          </div>
        </div>

      </div>
    </div>
  );
}
