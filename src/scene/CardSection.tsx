/**
 * CARD SECTION  (JZ / nK / CZ in Sage source)
 *
 * Three "feature cards" that rise up from below and each flip
 * individually on a scroll-triggered yoyo.
 *
 * cardGroup scroll animation (nK):
 *   Start: (0, -10, 0)
 *   scroll 7000–11000 px: y -10 → 20  (group rises and exits)
 *
 * Individual card rotations (nK):
 *   Card 1: x=-2, y=-2.5 → rotation.y  0 → -π   (7580–8000 px)
 *   Card 2: x= 2, y=-5.5 → rotation.y  0 →  π   (7900–8320 px)
 *   Card 3: x=-2, y=-8.5 → rotation.y  0 → -π   (8100–8520 px)
 *
 * Each card is a 3D plane with two visible faces (front / back).
 * THREE.DoubleSide material + transparent background so the 3D scene
 * shows through the "window" of each card.
 *
 * The content matches the Sage Yq section labels:
 *   Card 1 — "creators earn"
 *   Card 2 — "users Get tokens"
 *   Card 3 — "dev Upload model"
 */
import { useRef, useEffect } from "react";
import { Text, RoundedBox } from "@react-three/drei";
import * as THREE from "three";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const CARDS = [
  {
    label: "creators earn",
    sub: "earn a percentage & incentivizing\nhigh quality models",
    x: -2,
    y: -2.5,
    rotDir: -1,     // negative π → flips left
    startScroll: 7580,
    endOffset: 420,
  },
  {
    label: "users Get tokens",
    sub: "purchase model access\ntokens — bytes",
    x: 2,
    y: -5.5,
    rotDir: 1,      // positive π → flips right
    startScroll: 7900,
    endOffset: 420,
  },
  {
    label: "dev Upload model",
    sub: "Upload or Link Model",
    x: -2,
    y: -8.5,
    rotDir: -1,
    startScroll: 8100,
    endOffset: 420,
  },
];

// One card in 3D space
function Card3D({
  label,
  sub,
  position,
  innerRef,
}: {
  label: string;
  sub: string;
  position: [number, number, number];
  innerRef: React.Ref<THREE.Group>;
}) {
  return (
    <group ref={innerRef} position={position}>
      {/* Card body — semi-transparent white border */}
      <RoundedBox args={[2.8, 1.8, 0.04]} radius={0.08} smoothness={4}>
        <meshBasicMaterial
          color="#ffffff"
          transparent
          opacity={0.06}
          side={THREE.DoubleSide}
        />
      </RoundedBox>

      {/* Card border outline (slightly larger, wireframe) */}
      <RoundedBox args={[2.82, 1.82, 0.045]} radius={0.08} smoothness={4}>
        <meshBasicMaterial
          color="#ffffff"
          transparent
          opacity={0.2}
          wireframe
        />
      </RoundedBox>

      {/* Title */}
      <Text
        position={[0, 0.3, 0.05]}
        fontSize={0.35}
        color="white"
        anchorX="center"
        anchorY="middle"
        letterSpacing={0.04}
        renderOrder={2}
      >
        {label.toUpperCase()}
      </Text>

      {/* Description */}
      <Text
        position={[0, -0.2, 0.05]}
        fontSize={0.1}
        color="white"
        anchorX="center"
        anchorY="middle"
        letterSpacing={0.05}
        fillOpacity={0.5}
        maxWidth={2.4}
        textAlign="center"
        renderOrder={2}
      >
        {sub}
      </Text>
    </group>
  );
}

export function CardSection() {
  const cardGroupRef = useRef<THREE.Group>(null);
  // Declare each ref individually — hooks cannot be called inside array literals
  const cardRef0 = useRef<THREE.Group>(null);
  const cardRef1 = useRef<THREE.Group>(null);
  const cardRef2 = useRef<THREE.Group>(null);
  const cardRefs = [cardRef0, cardRef1, cardRef2];

  useEffect(() => {
    const group = cardGroupRef.current;
    if (!group) return;

    // ── nK: card group rises over full end section ─────────────────────────
    gsap.set(group.position, { x: 0, y: -10, z: 0 });
    gsap.timeline({
      scrollTrigger: {
        trigger: "#scroll-container",
        start: "top+=7000 top",
        end: "+=4000",          // 7000 → 11000 px
        scrub: true,
        toggleActions: "play none none reverse",
      },
    }).to(group.position, { y: 20 });

    // ── nK: individual card flip rotations ────────────────────────────────
    // Each card rotates around Y by ±π (180°) on its own scroll window
    CARDS.forEach((c, i) => {
      const ref = cardRefs[i].current;
      if (!ref) return;

      // Set initial rotation
      gsap.set(ref.rotation, { x: 0, y: 0, z: 0 });

      gsap.to(ref.rotation, {
        y: c.rotDir * Math.PI,   // flip direction per card
        scrollTrigger: {
          trigger: "#scroll-container",
          start: `top+=${c.startScroll} top`,
          end: `+=${c.endOffset}`,
          scrub: true,
          toggleActions: "play none none reverse",
        },
      });
    });
  }, []);

  return (
    <group ref={cardGroupRef}>
      {CARDS.map((c, i) => (
        <Card3D
          key={i}
          label={c.label}
          sub={c.sub}
          position={[c.x, c.y, 0]}
          innerRef={cardRefs[i]}
        />
      ))}
    </group>
  );
}
