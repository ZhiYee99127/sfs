/**
 * NOISE OVERLAY  (zW in Sage source → <div className="noise">)
 *
 * A fixed full-screen div that renders animated film grain.
 *
 * HOW IT WORKS (CSS only):
 *   1. The ::before pseudo-element has a background-image pointing to a
 *      noise PNG tiled at 100 px.  We generate the noise in a canvas
 *      once, convert it to a data-URL, and inject it as a CSS variable.
 *   2. The element is sized 200 % × 200 % and positioned at -50 % / -50 %
 *      so translating it by up to ±15 % never exposes the edge.
 *   3. A @keyframes animation randomly translates the element on a
 *      steps(1) timing — giving a "new frame every step" film-grain feel.
 *
 * opacity: 0.6 + mix-blend-mode: overlay — this lets the grain interact
 * with both dark and light content beneath it.
 *
 * Performance: the element uses will-change: auto (inherited), GPU-
 * composited by the browser.  No JS runs per frame for this effect.
 */
import { useEffect } from "react";

export function NoiseOverlay() {
  useEffect(() => {
    // Generate a 128×128 random-pixel texture once, store as CSS variable
    const c = document.createElement("canvas");
    c.width = 128;
    c.height = 128;
    const ctx = c.getContext("2d")!;
    const img = ctx.createImageData(128, 128);
    for (let i = 0; i < img.data.length; i += 4) {
      const v = (Math.random() * 255) | 0;
      img.data[i] = v;
      img.data[i + 1] = v;
      img.data[i + 2] = v;
      img.data[i + 3] = 255; // full alpha; opacity comes from CSS
    }
    ctx.putImageData(img, 0, 0);
    document.documentElement.style.setProperty(
      "--noise-url",
      `url(${c.toDataURL()})`,
    );
  }, []);

  return <div className="noise" />;
}
