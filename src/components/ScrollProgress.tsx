import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export function ScrollProgress() {
  const thumbRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    gsap.to(thumbRef.current, {
      top: "calc(100% - 32px)",
      ease: "none",
      scrollTrigger: {
        trigger: "#scroll-container",
        start: "top top",
        end: "bottom bottom",
        scrub: true,
      },
    });
  }, []);

  return (
    <div className="scroll-progress-track">
      <div ref={thumbRef} className="scroll-progress-thumb" />
    </div>
  );
}
