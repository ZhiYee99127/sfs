/**
 * SCROLL TRACKER  (mJ in Sage source)
 *
 * A small circular progress ring that shows how far the user has scrolled.
 *
 * Visual trick: conic-gradient(white X%, transparent X%)
 *   As X goes 0 → 100, a white wedge fills a circle clockwise.
 *   This is pure CSS — no canvas, no SVG arc calculations.
 *
 * GSAP tracks progress over 0 → 11 400 px of scroll (Sage's exact value)
 * via the onUpdate callback of a ScrollTrigger.
 *
 * trackScroll-container: outer semi-transparent ring
 * trackScroll-back:      inner black disc that masks the fill
 * trackScroll:           the conic-gradient layer
 */
import { useEffect, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export function ScrollTracker() {
  const [progress, setProgress] = useState(0); // 0–1

  useEffect(() => {
    /**
     * Sage source (mJ):
     *   gsap.to({}, {
     *     scrollTrigger: {
     *       start: 0, end: "+=11400",
     *       onUpdate: self => setProgress(self.progress)
     *     }
     *   })
     *
     * We animate a dummy object and read progress from onUpdate.
     * Math.trunc(r*100) gives integer % → prevents sub-pixel jitter.
     */
    gsap.to(
      {},
      {
        scrollTrigger: {
          trigger: "#scroll-container",
          start: "top top",
          end: "+=11400",
          scrub: true,
          toggleActions: "play none none reverse",
          onUpdate: (self) => setProgress(self.progress),
        },
      },
    );
  }, []);

  const pct = Math.trunc(progress * 100); // integer 0–100

  return (
    /**
     * trackScroll-container: no longer position:fixed here — the Header
     * renders this component inside its right slot, so the container just
     * needs to be inline-block sized correctly.
     * The outer ring uses rgba(255,255,255,0.3) background so it's always
     * visible on both dark and light areas.
     */
    <div className="trackScroll-container">
      {/* Solid black disc on top — punches a hole in the conic gradient */}
      <div className="trackScroll-back" />
      {/* Conic-gradient arc — the "pie chart" fill technique */}
      <div
        className="trackScroll"
        style={{
          background: `conic-gradient(
            rgba(255,255,255,0.9) calc(${pct} * 1%),
            transparent              calc(${pct} * 1%)
          )`,
        }}
      />
    </div>
  );
}
