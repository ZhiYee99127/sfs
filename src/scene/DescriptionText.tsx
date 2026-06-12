/**
 * DESCRIPTION TEXT  (DZ / tK in Sage source)
 *
 * A group of 3D text lines rendered with @react-three/drei's <Text>
 * component (troika-three-text under the hood — it draws text as an SDF
 * texture so it's crisp at any zoom level).
 *
 * Content (exact from Sage source, DZ component):
 *   "Sage is a platform that
 *    democratizes investment in
 *    artificial intelligence by
 *    ..."
 *
 * GSAP scroll timeline (tK in Sage source):
 *
 *   Initial position: x=-1.5, y=-10, z=0  (below the camera view)
 *
 *   Phase 1 (500–1000 px):  y: -10 → 1.5  (enter from below)
 *   Phase 2 (4000–6000 px): y:  1.5 → 10  (exit upward)
 *   Phase 3 (500–5500 px):  z: 0 → 6     (drift toward camera the entire time)
 *
 * The z-drift makes the text feel like it's "coming closer" as you scroll,
 * giving depth to a flat text block.
 *
 * Each line is positioned at [0, -i * 0.3, 0] within the group.
 * fillOpacity: 0.5 → semi-transparent, matching Sage's subdued text style.
 */
import { useRef, useEffect } from "react";
import { Text } from "@react-three/drei";
import * as THREE from "three";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

// Exact copy from Sage source (DZ component, `r` array)
const LINES = [
  "Sage is a platform that",
  "democratizes investment in",
  "artificial intelligence by",
  "allowing users to buy, sell,",
  "and trade fractionalized",
  "ownership shares in AI models.",
  "Facilitated through",
  "customizable bonding",
  "curves and secured by",
  "smart contracts.",
];

export function DescriptionText() {
  const groupRef = useRef<THREE.Group>(null);

  useEffect(() => {
    const group = groupRef.current;
    if (!group) return;

    /**
     * tK (Sage source):
     *   gsap.set(group.position, { x:-1.5, y:-10, z:0 })
     *   Phase 1: y  -10 → 1.5  (scroll 500 – 1000)
     *   Phase 2: y  1.5 → 10   (scroll 4000 – 6000)
     *   Phase 3: z  0   → 6    (scroll 500 – 5500)
     */
    gsap.set(group.position, { x: -1.5, y: -10, z: 0 });

    // Phase 1 — entrance
    gsap.timeline({
      scrollTrigger: {
        trigger: "#scroll-container",
        start: "top+=500 top",
        end: "+=500",            // 500 → 1000 px
        scrub: true,
        toggleActions: "play none none reverse",
      },
    }).to(group.position, { y: 1.5, x: -1.5 });

    // Phase 2 — exit upward
    gsap.timeline({
      scrollTrigger: {
        trigger: "#scroll-container",
        start: "top+=4000 top",
        end: "+=2000",           // 4000 → 6000 px
        scrub: true,
        toggleActions: "play none none reverse",
      },
    }).to(group.position, { y: 10 });

    // Phase 3 — drift toward camera (entire lifespan)
    gsap.timeline({
      scrollTrigger: {
        trigger: "#scroll-container",
        start: "top+=500 top",
        end: "+=5000",           // 500 → 5500 px
        scrub: true,
        toggleActions: "play none none reverse",
      },
    }).to(group.position, { z: 6 });
  }, []);

  return (
    <group ref={groupRef}>
      {LINES.map((line, i) => (
        <Text
          key={i}
          position={[0, -i * 0.3, 0]}   // stack lines 0.3 units apart
          fontSize={0.14}                 // matches Kq.style.fontSize in Sage
          color="white"
          anchorX="center"
          anchorY="middle"
          letterSpacing={0.05}
          fillOpacity={0.5}              // semi-transparent (Sage style)
          renderOrder={1}
        >
          {line}
        </Text>
      ))}
    </group>
  );
}
