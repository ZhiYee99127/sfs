/**
 * FINAL SECTION  (aK + "pave the way" text from Sage source)
 *
 * The outro scene that rises into view at the very end of the experience
 * (scroll 10 000 – 11 000 px).
 *
 * Content (from Sage source, Qq.style / "pave the way"):
 *   • Large "pave the way" text (fontSize: 1.01 in Sage's 3D units)
 *   • Position [3.5, -9.35, 0] in Sage; here centred for our layout
 *
 * aK animation (Sage source):
 *   gsap.set(r.position, { x:0, y:-20, z:0 })
 *   gsap.timeline({scrollTrigger:{start:"top+=10000", end:"+=1000"}})
 *     .to(r.position, { y:0 })
 *
 * The section lifts from y=-20 to y=0 — a 1000 px scroll window so
 * it feels like a quick "reveal" at the very end.
 */
import { useRef, useEffect } from "react";
import { Text } from "@react-three/drei";
import * as THREE from "three";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export function FinalSection() {
  const groupRef = useRef<THREE.Group>(null);

  useEffect(() => {
    const group = groupRef.current;
    if (!group) return;

    // aK (Sage source):
    gsap.set(group.position, { x: 0, y: -20, z: 0 });
    gsap.timeline({
      scrollTrigger: {
        trigger: "#scroll-container",
        start: "top+=10000 top",
        end: "+=1000",           // 10000 → 11000 px
        scrub: true,
        toggleActions: "play none none reverse",
      },
    }).to(group.position, { y: 0 });
  }, []);

  return (
    <group ref={groupRef}>
      {/**
       * "pave the way" — Sage uses fontSize: 1.01 in world units,
       * NecroCosmic font.  We match visually with a large serif-style
       * size using the default font.
       */}
      <Text
        position={[0, 0.5, 0]}
        fontSize={1.0}
        color="white"
        anchorX="center"
        anchorY="middle"
        letterSpacing={0.05}
        renderOrder={2}
      >
        pave the way
      </Text>

      {/* Supporting subline (own addition for context) */}
      <Text
        position={[0, -0.7, 0]}
        fontSize={0.14}
        color="white"
        anchorX="center"
        anchorY="middle"
        letterSpacing={0.06}
        fillOpacity={0.4}
        renderOrder={2}
      >
        {"< how it works >"}
      </Text>
    </group>
  );
}
