/**
 * FOOTER  (dK in Sage source)
 *
 * Two independent layers:
 *
 * ── Layer 1: Scroll-driven hero overlay ───────────────────────────────────────
 *   mainGroupRef — fullscreen div centred on screen.
 *   Contains the large "Sage" wordmark + "Own the future of AI" badges.
 *   QJ animation: y 0 → -3400 as user scrolls 200 → 1600 px.
 *   Effect: the whole "intro portal" slides upward revealing the 3D scene.
 *
 * ── Layer 2: Fixed bottom bar ─────────────────────────────────────────────────
 *   Always visible at the bottom of the screen.
 *
 *   [  X  ●  ➤  ]      [ ○○○○ ]      [ ▐▌ sound ]
 *    social links       animscroller    sound toggle
 *
 *   Social links fade out at scroll 200 → 600 px (same as AnimScroller).
 *   They're not needed once the 3D experience begins.
 *
 * ── Social icon button style (.icon_lk in Sage CSS) ──────────────────────────
 *   height/width: 50 px, border-radius: 50%
 *   Layered structure: outer ring → inner black disc → content
 *   Hover: a white disc (icon_lk-content_hover) scales in via Framer Motion.
 */
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { motion } from "framer-motion";
import { AnimScroller } from "./AnimScroller";
import { SoundBtn } from "./SoundBtn";

gsap.registerPlugin(ScrollTrigger);

// Social links — Sage links to X, Medium, and Telegram
const SOCIAL = [
  {
    label: "X / Twitter",
    href: "https://x.com",
    icon: (
      // X (formerly Twitter) logo
      <svg viewBox="0 0 24 24" fill="currentColor" width="16" height="16">
        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.746l7.73-8.835L1.254 2.25H8.08l4.253 5.622L18.244 2.25zM17.083 19.77h1.833L7.084 4.126H5.117L17.083 19.77z" />
      </svg>
    ),
  },
  {
    label: "Medium",
    href: "https://medium.com",
    icon: (
      // Medium "M" logo
      <svg viewBox="0 0 24 24" fill="currentColor" width="16" height="16">
        <path d="M13.54 12a6.8 6.8 0 01-6.77 6.82A6.8 6.8 0 010 12a6.8 6.8 0 016.77-6.82A6.8 6.8 0 0113.54 12zm7.42 0c0 3.54-1.51 6.42-3.38 6.42-1.87 0-3.39-2.88-3.39-6.42s1.52-6.42 3.39-6.42 3.38 2.88 3.38 6.42M24 12c0 3.17-.53 5.75-1.19 5.75-.66 0-1.19-2.58-1.19-5.75s.53-5.75 1.19-5.75C23.47 6.25 24 8.83 24 12z"/>
      </svg>
    ),
  },
  {
    label: "Telegram",
    href: "https://telegram.org",
    icon: (
      // Telegram "send" arrow
      <svg viewBox="0 0 24 24" fill="currentColor" width="16" height="16">
        <path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z"/>
      </svg>
    ),
  },
];

// Circular icon button — matches Sage's .icon_lk style
function SocialBtn({
  href,
  label,
  icon,
}: {
  href: string;
  label: string;
  icon: React.ReactNode;
}) {
  const [hovered, setHovered] = useState(false);

  return (
    <motion.a
      href={href}
      target="_blank"
      rel="noreferrer"
      aria-label={label}
      className="icon-lk pointer-events-auto"
      onHoverStart={() => setHovered(true)}
      onHoverEnd={() => setHovered(false)}
      whileTap={{ scale: 0.92 }}
    >
      {/**
       * White "hover disc" — Sage: .icon_lk-content_hover
       * Scales in from 0 to fill the button on hover.
       */}
      <motion.span
        className="icon-lk-hover"
        animate={{ scale: hovered ? 1 : 0, opacity: hovered ? 1 : 0 }}
        transition={{ duration: 0.25, ease: "easeOut" }}
      />
      {/* Inner black disc (always present above the hover disc) */}
      <span className="icon-lk-inner">{icon}</span>
    </motion.a>
  );
}

// useState needs to be in scope — import it
import { useState } from "react";

export function Footer() {
  const mainGroupRef = useRef<HTMLDivElement>(null);
  const socialFadeRef = useRef<HTMLDivElement>(null);
  const animScrollerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const main = mainGroupRef.current;
    const social = socialFadeRef.current;
    const scroller = animScrollerRef.current;
    if (!main || !social || !scroller) return;

    // ── QJ: hero overlay rises off screen ─────────────────────────────────
    gsap.set(main, { x: 0, y: 0 });
    const overlayTl = gsap.timeline({
      scrollTrigger: {
        trigger: "#scroll-container",
        start: "top+=200 top",
        end: "+=1400",
        scrub: true,
        toggleActions: "play none none reverse",
      },
    });
    overlayTl.to(main, { y: -3400, ease: "power1.inOut" });

    // ── Social + AnimScroller fade out together ────────────────────────────
    gsap.set([social, scroller], { opacity: 1 });
    const fadeTl = gsap.timeline({
      scrollTrigger: {
        trigger: "#scroll-container",
        start: "top+=200 top",
        end: "+=400",
        scrub: true,
        toggleActions: "play none none reverse",
      },
    });
    fadeTl.to([social, scroller], { opacity: 0, ease: "power1.inOut" });

    return () => {
      overlayTl.kill();
      fadeTl.kill();
    };
  }, []);

  return (
    <>
      {/* ════════════════════════════════════════════════════════════════════
          LAYER 1 — Scroll-driven intro overlay (rises up on first scroll)
          ════════════════════════════════════════════════════════════════════ */}
      <div ref={mainGroupRef} className="footer-overlay">

        {/* Dashed pill badges */}
        <div className="footer-badges">
          <div className="ai-border">
            <p className="footer-badge-text">Own the future of AI</p>
          </div>
          <div className="ai-border">
            <p className="footer-badge-text">No technical expertise required</p>
          </div>
        </div>

        {/**
         * 160 px "Sage" wordmark — the centrepiece of the intro.
         * Uses Cinzel (NecroCosmic substitute).
         */}
        <div className="footer-wordmark">
          <p className="wordmark-text">Sage</p>
        </div>

        {/* Attribution link with slide-on-hover effect */}
        <div className="footer-credit">
          <span className="footer-divider">—</span>
          <a
            href="https://fantik.studio"
            target="_blank"
            rel="noreferrer"
            className="footer-link"
          >
            <span className="footer-link-top">fantik.studio</span>
            <span className="footer-link-bot">fantik.studio</span>
          </a>
        </div>
      </div>

      {/* ════════════════════════════════════════════════════════════════════
          LAYER 2 — Fixed bottom bar (always visible)
          Layout: [ social icons | anim scroller | sound btn ]
          ════════════════════════════════════════════════════════════════════ */}
      <div className="footer-bar">

        {/* LEFT — Social icon links (fade out after first scroll) */}
        <div ref={socialFadeRef} className="footer-bar-col footer-bar-left">
          {SOCIAL.map((s) => (
            <SocialBtn key={s.label} {...s} />
          ))}
        </div>

        {/* CENTER — AnimScroller (pulsing dots) */}
        <div ref={animScrollerRef} className="footer-bar-col footer-bar-center">
          <AnimScroller />
        </div>

        {/* RIGHT — Sound toggle button (always visible) */}
        <div className="footer-bar-col footer-bar-right">
          <SoundBtn />
        </div>

      </div>
    </>
  );
}
