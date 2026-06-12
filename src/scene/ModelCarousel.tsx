/**
 * MODEL CAROUSEL  ($Z / iK / rK / YZ in Sage source)
 *
 * Architecture (desktop layout, iK + rK):
 *
 *   contentGroup  → the outer container that slides into view
 *     position starts: (0, -10, -5)
 *     scroll 3400–4600: y  -10 → 0   (enter)
 *     scroll 6600–8800: y   0  → 2   (exit upward)
 *
 *   carouselGroup (child of contentGroup)
 *     rotation.x: 0 → -5 rad  over scroll 4000–10000
 *     Contains 5 items stacked at y = 0, -2, -4, -6, -8
 *     Like a vertical ferris wheel: spinning x-rotation sweeps each item
 *     into and out of the camera's field of view.
 *
 *   4 Model groups (rK) — positioned to the right side:
 *     Each model appears with a yoyo scale animation (0.3 → 1 → 0.3)
 *     and rotates 180° (yoyo) at staggered scroll windows.
 *
 * ── PROXY MODELS ──────────────────────────────────────────────────────────────
 * Sage loads GLTF files (Upload.glb, coin.glb, etc.) that we can't include.
 * We substitute geometric primitives that share similar visual weight:
 *   ww (Upload)  → OctahedronGeometry  (diamond shape, suggests "upload")
 *   Ew (Coin)    → CylinderGeometry    (flat disc, coin-like)
 *   Tw (Klutz)   → TorusKnotGeometry   (complex tangle)
 *   bw (Dollar)  → IcosahedronGeometry (faceted gem)
 * Each is metallic white, matching Sage's material style.
 *
 * ── CAROUSEL ITEMS (Yq array from Sage source) ────────────────────────────────
 *   [0] text only: "< how it works >"
 *   [1] "Upload model"  + ww geometry
 *   [2] "Get tokens"    + Ew geometry
 *   [3] "own Models"    + Tw geometry
 *   [4] "earn"          + bw geometry
 */
import { useRef, useEffect } from "react";
import { Text } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

// Exact data from Sage's Yq and Xq arrays
const ITEMS = [
  { text1: null,           text2: "< how it works >",                              modelIdx: null },
  { text1: "Upload model", text2: "Upload or Link Model",                           modelIdx: 0 },
  { text1: "Get tokens",   text2: "purchase model access tokens — bytes",           modelIdx: 1 },
  { text1: "own Models",   text2: "Own & utilize the model as you please",          modelIdx: 2 },
  { text1: "earn",         text2: "earn a percentage & incentivizing high quality", modelIdx: 3 },
];

// PROXY models — each mimics the visual role of the original GLTF
function ModelProxy({ index, innerRef }: { index: number; innerRef: React.Ref<THREE.Group> }) {
  const meshRef = useRef<THREE.Mesh>(null);

  // Idle spin — each model gently rotates so it never looks static
  useFrame(({ clock }) => {
    if (meshRef.current) {
      meshRef.current.rotation.y = clock.elapsedTime * 0.4 + index * Math.PI * 0.5;
    }
  });

  const sharedMat = (
    <meshStandardMaterial
      color="#ffffff"
      metalness={0.6}
      roughness={0.25}
      envMapIntensity={1.2}
    />
  );

  const geometry = [
    // ww proxy — Upload model: upward-pointing octahedron (diamond)
    <octahedronGeometry args={[0.45, 1]} />,
    // Ew proxy — Coin: flat cylinder
    <cylinderGeometry args={[0.4, 0.4, 0.12, 32]} />,
    // Tw proxy — Klutz: torus knot (complex, interesting silhouette)
    <torusKnotGeometry args={[0.28, 0.1, 80, 16]} />,
    // bw proxy — Dollar: icosahedron (gem-like facets)
    <icosahedronGeometry args={[0.4, 1]} />,
  ][index];

  return (
    <group ref={innerRef}>
      <mesh ref={meshRef}>
        {geometry}
        {sharedMat}
      </mesh>
      {/* Subtle point light per model for drama */}
      <pointLight color="#aaaaff" intensity={1.5} distance={3} />
    </group>
  );
}

export function ModelCarousel() {
  const contentGroupRef = useRef<THREE.Group>(null);
  const carouselGroupRef = useRef<THREE.Group>(null);

  /**
   * Refs for the 4 desktop model groups.
   * React rules: hooks must be called unconditionally and never in a loop.
   * We declare 4 individual refs instead of useRef inside an array literal.
   */
  const modelRef0 = useRef<THREE.Group>(null);
  const modelRef1 = useRef<THREE.Group>(null);
  const modelRef2 = useRef<THREE.Group>(null);
  const modelRef3 = useRef<THREE.Group>(null);
  const modelRefs = [modelRef0, modelRef1, modelRef2, modelRef3];

  useEffect(() => {
    const content = contentGroupRef.current;
    const carousel = carouselGroupRef.current;
    if (!content || !carousel) return;

    // ── iK: contentGroup entrance / exit ──────────────────────────────────
    gsap.set(content.position, { x: 0, y: -10, z: -5 });

    // Enter (3400–4600 px)
    gsap.timeline({
      scrollTrigger: {
        trigger: "#scroll-container",
        start: "top+=3400 top",
        end: "+=1200",
        scrub: true,
        toggleActions: "play none none reverse",
      },
    }).to(content.position, { y: 0 });

    // Exit (6600–8800 px)
    gsap.timeline({
      scrollTrigger: {
        trigger: "#scroll-container",
        start: "top+=6600 top",
        end: "+=2200",
        scrub: true,
        toggleActions: "play none none reverse",
      },
    }).to(content.position, { y: 2 });

    // ── iK: carouselGroup spin (x rotation, ferris-wheel effect) ──────────
    // rotation.x -= 5 rad over 4000–10000 px (6000 px range)
    gsap.timeline({
      scrollTrigger: {
        trigger: "#scroll-container",
        start: "top+=4000 top",
        end: "+=6000",
        scrub: true,
        toggleActions: "play none none reverse",
      },
    }).to(carousel.rotation, { x: -5, ease: "none" });

    // ── rK: individual model scale + rotation yoyo ─────────────────────────
    // Desktop positions (from Sage rK source, exact values):
    //   Model 4 (bw/Dollar):  x=2.5,  y=0.13, z=-0.15, scroll 4680–6680
    //   Model 3 (Tw/Klutz):   x=2.3,  y=0,    z=-0.15, scroll 5020–7020
    //   Model 2 (Ew/Coin):    x=1.55, y=-0.1,  z=-0.15, scroll 5500–7500
    //   Model 1 (ww/Upload):  x=2.1,  y=-0.1,  z=-0.15, scroll 5880–7880
    const modelConfigs = [
      { pos: [2.1,  -0.1,  -0.15], startScroll: 5880, model: modelRefs[0] },  // ww
      { pos: [1.55, -0.1,  -0.15], startScroll: 5500, model: modelRefs[1] },  // Ew
      { pos: [2.3,   0,    -0.15], startScroll: 5020, model: modelRefs[2] },  // Tw
      { pos: [2.5,   0.13, -0.15], startScroll: 4680, model: modelRefs[3] },  // bw
    ] as const;

    modelConfigs.forEach(({ pos, startScroll, model }) => {
      if (!model.current) return;
      gsap.set(model.current.position, { x: pos[0], y: pos[1], z: pos[2] });
      gsap.set(model.current.scale, { x: 0.3, y: 0.3, z: 0.3 });

      // Scale yoyo: 0.3 → 1 → 0.3 over 1500 px
      gsap.to(model.current.scale, {
        x: 1, y: 1, z: 1,
        yoyo: true,    // auto-reverses back to 0.3
        repeat: 1,     // one yoyo = forward + backward
        repeatDelay: 1,
        scrollTrigger: {
          trigger: "#scroll-container",
          start: `top+=${startScroll} top`,
          end: "+=1500",
          scrub: true,
          toggleActions: "play none none reverse",
        },
      });

      // Rotation yoyo: +180° → back (over 2000 px, same window)
      gsap.to(model.current.rotation, {
        y: `+=${Math.PI}`,
        yoyo: true,
        repeat: 1,
        repeatDelay: 1,
        scrollTrigger: {
          trigger: "#scroll-container",
          start: `top+=${startScroll} top`,
          end: "+=2000",
          scrub: true,
          toggleActions: "play none none reverse",
        },
      });
    });
  }, []);

  return (
    <group ref={contentGroupRef}>
      {/**
       * carouselGroup: think of it as a vertical wheel.
       * The 5 items are arranged at y = 0, -2, -4, -6, -8.
       * Rotating the group around X spins each item in and out of view.
       */}
      <group ref={carouselGroupRef}>
        {ITEMS.map((item, i) => (
          <group key={i} position={[0, -i * 2, 0]}>
            {/* Primary label (larger) */}
            {item.text1 && (
              <Text
                position={[0, 0, 0]}
                fontSize={0.4}
                color="white"
                anchorX="center"
                anchorY="middle"
                letterSpacing={0.05}
                renderOrder={1}
              >
                {item.text1.toUpperCase()}
              </Text>
            )}
            {/* Secondary label (smaller, offset below) */}
            <Text
              position={[0, item.text1 ? -0.4 : 0, 0]}
              fontSize={0.14}
              color="white"
              anchorX="center"
              anchorY="middle"
              letterSpacing={0.05}
              fillOpacity={0.5}
              renderOrder={1}
            >
              {item.text2}
            </Text>
          </group>
        ))}
      </group>

      {/* ── Desktop model groups (rK) — positioned to the right ────────────── */}
      {modelRefs.map((ref, i) => (
        <ModelProxy key={i} index={i} innerRef={ref} />
      ))}
    </group>
  );
}
