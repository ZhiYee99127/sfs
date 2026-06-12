import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { motion } from "framer-motion";
import { PulseVisualizer } from "./PulseVisualizer";

gsap.registerPlugin(ScrollTrigger);

const SECTIONS = [
  {
    label: "02 — Design",
    title: ["Crafted with", "precision."],
    desc: "Every pixel intentional. Every interaction deliberate.",
    cards: ["Typography", "Grid System"],
    // 15–38% of 5000px = 750–1900px
    enterStart: "15% top",
    enterEnd: "26% top",
    exitStart: "32% top",
    exitEnd: "40% top",
  },
  {
    label: "03 — Motion",
    title: ["Fluid", "animations."],
    desc: "Smooth, physics-based motion that feels alive and responsive.",
    cards: ["GSAP", "Three.js"],
    // 40–63%
    enterStart: "40% top",
    enterEnd: "51% top",
    exitStart: "57% top",
    exitEnd: "65% top",
  },
  {
    label: "04 — Experience",
    title: ["Beyond the", "ordinary."],
    desc: "Interactive experiences that leave a lasting impression on every visitor.",
    cards: ["Interaction", "Emotion"],
    // 65–88%
    enterStart: "65% top",
    enterEnd: "76% top",
    exitStart: "82% top",
    exitEnd: "90% top",
  },
];

export function ScrollSections() {
  const refsMap = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    refsMap.current.forEach((el, i) => {
      if (!el) return;
      const sec = SECTIONS[i];
      const line = el.querySelector<HTMLElement>(".sec-line");
      const label = el.querySelector<HTMLElement>(".sec-label");
      const title = el.querySelectorAll<HTMLElement>(".sec-title-row");
      const desc = el.querySelector<HTMLElement>(".sec-desc");

      // Enter
      const enterTl = gsap.timeline({
        scrollTrigger: {
          trigger: "#scroll-container",
          start: sec.enterStart,
          end: sec.enterEnd,
          scrub: 1,
        },
      });
      enterTl
        .fromTo(el, { opacity: 0 }, { opacity: 1 })
        .fromTo(line, { scaleX: 0, transformOrigin: "left" }, { scaleX: 1 }, 0)
        .fromTo(label, { x: -25, opacity: 0 }, { x: 0, opacity: 1 }, 0.1)
        .fromTo(title, { y: 55, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.15 }, 0.2)
        .fromTo(desc, { y: 25, opacity: 0 }, { y: 0, opacity: 1 }, 0.5);

      // Exit
      gsap.fromTo(
        el,
        { y: 0, opacity: 1 },
        {
          y: -70,
          opacity: 0,
          ease: "none",
          scrollTrigger: {
            trigger: "#scroll-container",
            start: sec.exitStart,
            end: sec.exitEnd,
            scrub: 1,
          },
        },
      );
    });
  }, []);

  return (
    <>
      {SECTIONS.map((sec, i) => (
        <div
          key={i}
          ref={(el) => { refsMap.current[i] = el; }}
          className="scroll-section"
          style={{ opacity: 0 }}
        >
          <div className="sec-line" />
          <div className="sec-label">{sec.label}</div>
          {sec.title.map((row, j) => (
            <h2 key={j} className="sec-title-row">
              {row}
            </h2>
          ))}
          <p className="sec-desc">{sec.desc}</p>

          <div className="sec-cards">
            {sec.cards.map((card, j) => (
              <motion.div
                key={card}
                className="sec-card"
                whileHover={{
                  scale: 1.03,
                  borderColor: "rgba(255,255,255,0.35)",
                  background: "rgba(255,255,255,0.07)",
                }}
                transition={{ duration: 0.2 }}
              >
                <div className="sec-card-dot" style={{ animationDelay: `${j * 0.3}s` }} />
                <span className="sec-card-label">{card}</span>
              </motion.div>
            ))}
          </div>

          {/* Show pulse visualizer in section 2 */}
          {i === 1 && (
            <div style={{ marginTop: "28px" }}>
              <PulseVisualizer />
            </div>
          )}
        </div>
      ))}
    </>
  );
}
