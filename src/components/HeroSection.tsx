import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { motion } from "framer-motion";

gsap.registerPlugin(ScrollTrigger);

export function HeroSection() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const taglineRef = useRef<HTMLParagraphElement>(null);
  const ctaRef = useRef<HTMLDivElement>(null);
  const scrollHintRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Entrance animation — plays once after mount
    const tl = gsap.timeline();
    tl.from(titleRef.current, { y: 60, opacity: 0, duration: 1, ease: "power3.out" })
      .from(taglineRef.current, { y: 30, opacity: 0, duration: 0.7, ease: "power2.out" }, "-=0.5")
      .from(ctaRef.current, { y: 20, opacity: 0, duration: 0.6, ease: "power2.out" }, "-=0.4")
      .from(scrollHintRef.current, { opacity: 0, duration: 0.5 }, "-=0.2");

    // Scroll-driven exit
    gsap.to(sectionRef.current, {
      y: -100,
      opacity: 0,
      ease: "none",
      scrollTrigger: {
        trigger: "#scroll-container",
        start: "top top",
        end: "14% top",
        scrub: 1,
      },
    });

    return () => {
      tl.kill();
    };
  }, []);

  return (
    <div ref={sectionRef} className="hero-section">
      <div className="hero-eyebrow">01 — Welcome</div>
      <h1 ref={titleRef} className="hero-title">
        SFS<span className="hero-title-dot">.</span>
      </h1>
      <p ref={taglineRef} className="hero-tagline">
        Scroll-driven experiences, crafted with precision.
      </p>
      <div ref={ctaRef} style={{ marginTop: "40px", pointerEvents: "auto" }}>
        <motion.button
          className="hero-btn"
          whileHover={{ scale: 1.05, borderColor: "rgba(255,255,255,0.6)" }}
          whileTap={{ scale: 0.95 }}
        >
          Discover
        </motion.button>
      </div>
      <div ref={scrollHintRef} className="scroll-hint">
        <div className="scroll-hint-line" />
        <span>Scroll</span>
      </div>
    </div>
  );
}
