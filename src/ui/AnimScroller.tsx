/**
 * ANIM SCROLLER  (KZ in Sage source)
 *
 * Four small white dots that pulse with a staggered GSAP timeline.
 * They visually suggest "scroll down".
 *
 * Animation technique:
 *   gsap.timeline({ repeat: -1 })
 *     .to(dot[0], { opacity:1, yoyo:true, repeat:1 }, 0 * 0.1)
 *     .to(dot[1], { opacity:1, yoyo:true, repeat:1 }, 1 * 0.1)
 *     ...
 *
 * yoyo: true makes the tween play forward then backward (opacity 0.4 → 1 → 0.4).
 * stagger via i*0.1 offsets gives a wave effect.
 */
import { useEffect, useRef } from "react";
import gsap from "gsap";

export function AnimScroller() {
  const dotsRef = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const dots = dotsRef.current.filter(Boolean) as HTMLDivElement[];

    // Set starting opacity for all dots
    gsap.set(dots, { opacity: 0.4 });

    // Build a repeating timeline where each dot pulses in sequence
    const tl = gsap.timeline({ repeat: -1 });

    dots.forEach((dot, i) => {
      tl.to(
        dot,
        {
          opacity: 1,
          duration: 0.3,
          yoyo: true,   // automatically reverses back to opacity 0.4
          repeat: 1,
          ease: "power1.inOut",
        },
        i * 0.1,        // stagger offset in seconds
      );
    });

    return () => { tl.kill(); };
  }, []);

  return (
    <div className="anim-scroller">
      {[0, 1, 2, 3].map((i) => (
        <div
          key={i}
          ref={(el) => { dotsRef.current[i] = el; }}
          className="anim-scroller-dot"
        />
      ))}
    </div>
  );
}
