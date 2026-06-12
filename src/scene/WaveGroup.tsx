/**
 * WAVE GROUP  (IZ / jZ / eK / sK in Sage source)
 *
 * A glowing wireframe plane mesh that plays the "opening cinematic":
 *   1. Starts behind the camera at z = -10
 *   2. Rushes toward the viewer to z = 7  →  scroll 0 – 1000 px  (jZ / eK)
 *   3. Fades to opacity 0 simultaneously  →  scroll 0 – 1000 px
 *   4. At the end of the experience (scroll 9000 – 11000 px), the wave
 *      rises on Y by 16 units as an outro element  (sK)
 *
 * ── Why the wave looks small without this fix ─────────────────────────────────
 *
 *   Three values control perceived wave "bigness":
 *
 *   1. GEOMETRY SIZE (planeGeometry args[0/1])
 *      The plane was 18×18 world-units.  At fov=25, z=18 camera, the visible
 *      half-height is tan(12.5°) × 18 ≈ 4 units — so 18 units only just
 *      fills 2× the screen height.  We move to 60×60 so the wave extends
 *      well beyond every edge, especially after the steep X-tilt.
 *
 *   2. SEGMENT COUNT (planeGeometry args[2/3])
 *      Sine-wave displacement is computed per-vertex.  40×40 = 1 681 vertices
 *      means each "cell" is 0.45 units wide — at large amplitude the mesh
 *      looks angular.  80×80 = 6 561 vertices halves the cell size so
 *      curves stay smooth at 2+ unit amplitude.
 *
 *   3. VERTEX DISPLACEMENT AMPLITUDE (the multiplier on Math.sin)
 *      Was 0.12 / 0.08 — barely perceptible at screen scale.
 *      Now 2.2 / 1.8 / 0.9 — peaks ≈ 5 world-units tall, clearly visible
 *      through the perspective projection.
 *
 * ── Three-layer wave formula ──────────────────────────────────────────────────
 *
 *   z = A₁·sin(kx·x + ω₁·t)          ← primary long swell (x-direction)
 *     + A₂·sin(ky·y + ω₂·t)          ← secondary swell (y-direction)
 *     + A₃·sin(kd·(x+y) + ω₃·t)      ← diagonal ripple (cross-hatch detail)
 *
 *   A = amplitude (world units), k = spatial frequency, ω = time frequency
 *   Lower k  → fewer, wider waves (more dramatic)
 *   Higher ω → faster oscillation
 *
 * ── Original-position cache ───────────────────────────────────────────────────
 *   We store the flat vertex positions (origXY) once on first frame.
 *   Each frame we read from origXY instead of pos.getX/Y(), which always
 *   returns the undisplaced x/y regardless of our z mutations.
 *   This is cleaner and avoids any potential drift.
 *
 * ── GSAP ScrollTrigger scrub ──────────────────────────────────────────────────
 *   scrub: true ties animation progress directly to scroll position (0→1).
 *   No easing so the value tracks the scrollbar 1:1.
 */
import { useRef, useEffect } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export function WaveGroup() {
  const groupRef = useRef<THREE.Group>(null);
  const meshRef  = useRef<THREE.Mesh>(null);

  /**
   * origXY: flat copy of the plane's x/y vertex coords captured on first frame.
   * Reading from this instead of live pos.getX/Y avoids any potential float
   * accumulation over thousands of frames.
   */
  const origXY = useRef<Float32Array | null>(null);

  useEffect(() => {
    const group = groupRef.current;
    const mesh  = meshRef.current;
    if (!group || !mesh) return;

    const mat = mesh.material as THREE.MeshBasicMaterial;

    // ── Opening: z -10 → 7 over scroll 0–1000 px ────────────────────────────
    gsap.set(group.position, { x: 0, y: 0, z: -10 });
    const enterTl = gsap.timeline({
      scrollTrigger: {
        trigger: "#scroll-container",
        start: "top top",
        end: "+=1000",
        scrub: true,
        toggleActions: "play none none reverse",
      },
    });
    enterTl.to(group.position, { z: 7, y: 0, x: 0, ease: "none" });

    // ── Fade out: opacity 0.18 → 0 over scroll 0–1000 px ────────────────────
    const fadeTl = gsap.timeline({
      scrollTrigger: {
        trigger: "#scroll-container",
        start: "top top",
        end: "+=1000",
        scrub: true,
        toggleActions: "play none none reverse",
      },
    });
    fadeTl.to(mat, { opacity: 0, ease: "none" });

    // ── Outro: wave lifts off-screen at scroll 9000–11000 px (sK) ────────────
    const outroTl = gsap.timeline({
      scrollTrigger: {
        trigger: "#scroll-container",
        start: "top+=9000 top",
        end: "+=2000",
        scrub: true,
        toggleActions: "play none none reverse",
      },
    });
    outroTl.to(group.position, { y: "+=16", ease: "none" });

    return () => {
      enterTl.kill();
      fadeTl.kill();
      outroTl.kill();
    };
  }, []);

  useFrame(({ clock }) => {
    const mesh = meshRef.current;
    if (!mesh) return;

    const geo = mesh.geometry as THREE.PlaneGeometry;
    const pos = geo.attributes.position as THREE.BufferAttribute;
    const t   = clock.elapsedTime;

    // ── Cache original flat positions once ───────────────────────────────────
    if (!origXY.current) {
      // pos.array layout: [x0,y0,z0, x1,y1,z1, ...]
      origXY.current = new Float32Array(pos.count * 2);
      for (let i = 0; i < pos.count; i++) {
        origXY.current[i * 2]     = pos.getX(i); // original x
        origXY.current[i * 2 + 1] = pos.getY(i); // original y
      }
    }

    const xy = origXY.current;

    for (let i = 0; i < pos.count; i++) {
      const x = xy[i * 2];
      const y = xy[i * 2 + 1];

      /**
       * Three-layer sine wave:
       *
       *  Layer 1 — primary long X-swell
       *    k = 0.30  (≈ 1 full wave every 21 units → ~3 waves across 60-unit plane)
       *    A = 2.2   (peaks 2.2 units above / below flat plane)
       *    ω = 0.35  (slow drift)
       *
       *  Layer 2 — secondary Y-swell (perpendicular direction)
       *    k = 0.25  (slightly lower freq for variety)
       *    A = 1.8
       *    ω = 0.28
       *
       *  Layer 3 — diagonal ripple (adds cross-hatch texture to big waves)
       *    k = 0.55  (higher freq, smaller amp → detail on top of swells)
       *    A = 0.85
       *    ω = 0.55
       *
       * Total peak-to-peak range ≈ (2.2 + 1.8 + 0.85) × 2 ≈ 9.7 units
       * Visible as dramatic rolling hills in the wireframe.
       */
      const z =
        Math.sin(x * 0.30 + t * 0.35) * 2.2 +
        Math.sin(y * 0.25 + t * 0.28) * 1.8 +
        Math.sin((x + y) * 0.55 + t * 0.55) * 0.85;

      pos.setZ(i, z);
    }

    pos.needsUpdate = true;
    geo.computeVertexNormals(); // keeps lighting correct on non-wireframe passes
  });

  return (
    <group ref={groupRef}>
      <mesh
        ref={meshRef}
        /**
         * Rotation:
         *   X = -Math.PI / 2.5 ≈ -72°  → steep backward tilt (landscape perspective)
         *   Y = 0
         *   Z = 10 rad ≈ 213° effective → diagonal orientation across screen
         *
         * This combination makes the grid appear to stretch into the horizon,
         * exactly like the Sage wave shot.
         */
        rotation={[-Math.PI / 2.5, 0, 10]}
      >
        {/**
         * 60×60 world-units, 80×80 segments = 6 561 vertices.
         * Larger than the viewport at fov=25 so waves extend beyond every edge.
         * 80 segments gives a ≈0.75-unit cell — smooth at 2+ unit amplitude.
         */}
        <planeGeometry args={[60, 60, 80, 80]} />

        <meshBasicMaterial
          color="#ffffff"
          wireframe
          transparent
          /**
           * opacity: 0.18  — same as before.
           * Lower than 0.2 keeps it "data surface / hologram" aesthetic.
           * GSAP drives this to 0 on scroll.
           */
          opacity={0.18}
          depthWrite={false}
        />
      </mesh>
    </group>
  );
}
