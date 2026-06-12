/**
 * MAIN 3D SCENE  (HZ in Sage source)
 *
 * This is the @react-three/fiber Canvas that holds ALL the 3D content.
 * It is rendered `position: fixed` over the full viewport — the CSS makes
 * it a static backdrop while the DOM scroll container (#scroll-container)
 * drives all the GSAP animations.
 *
 * Camera setup (exact from Sage source):
 *   PerspectiveCamera — fov: 25, position: [0, -0.25, 18], near: 0.01, far: 1000
 *   fov 25 = "telephoto" lens: objects appear compressed in depth.
 *   Keeping the camera at z=18 and using a narrow fov is how Sage achieves
 *   the "looking into a contained world" feeling.
 *
 * NZ (CameraZoom):
 *   Sage has a zustand `zoomLevel` store that allows sections to temporarily
 *   zoom in.  The camera lerps toward (18 / zoomLevel) each frame.
 *   We simplify: camera stays at z=18.
 *
 * Lighting matches Sage:
 *   <ambientLight intensity={0.5} />
 *   <pointLight position={[10, 10, 10]} />
 *
 * gl props (from pQ in Sage):
 *   antialias: false — performance choice; the noise overlay hides aliasing
 *   alpha: true      — transparent canvas background (body is black)
 *
 * Scene children follow the same order as HZ in Sage:
 *   WaveGroup, DescriptionText, ModelCarousel, CardSection, FinalSection
 */
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment } from "@react-three/drei";
import { useRef } from "react";
import { WaveGroup } from "./WaveGroup";
import { DescriptionText } from "./DescriptionText";
import { ModelCarousel } from "./ModelCarousel";
import { CardSection } from "./CardSection";
import { FinalSection } from "./FinalSection";

/**
 * CameraZoom (NZ in Sage)
 * Lerps camera.position.z toward a target each frame.
 * factor 0.1 → smooth spring-like follow.
 */
function CameraZoom() {
  const { camera } = useThree();
  const targetZ = useRef(18);

  useFrame(() => {
    // Lerp toward target: position.z += (target - position.z) * 0.1
    camera.position.z += (targetZ.current - camera.position.z) * 0.1;
  });

  return null; // no mesh, pure logic component
}

export function MainScene() {
  return (
    <Canvas
      /**
       * gl props match Sage pQ desktop canvas:
       *   antialias: false  — faster rendering on complex scenes
       *   alpha: true       — transparent background
       *   stencil: false    — not needed, saves memory
       */
      gl={{ antialias: false, alpha: true, stencil: false }}
      /**
       * camera prop sets the initial PerspectiveCamera.
       * fov: 25 is the "telephoto zoom" that makes the 3D world feel
       * like you're peering through a lens.
       */
      camera={{ fov: 25, position: [0, -0.25, 18], near: 0.01, far: 1000 }}
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        width: "100vw",
        height: "100vh",
        zIndex: 1, // behind HTML UI (z-index: 9999)
        pointerEvents: "none",
      }}
    >
      {/* ── Lighting (exact from HZ) ──────────────────────────────────────── */}
      <ambientLight intensity={0.5} />
      <pointLight position={[10, 10, 10]} />

      {/* ── Camera with smooth z-lerp ─────────────────────────────────────── */}
      <CameraZoom />

      {/* ── Scene elements in narrative order ────────────────────────────── */}

      {/* 1. Opening wave grid (0 – 1000 px) */}
      <WaveGroup />

      {/* 2. Description paragraph in 3D (500 – 6000 px) */}
      <DescriptionText />

      {/* 3. Carousel + desktop models (3400 – 8800 px) */}
      <ModelCarousel />

      {/* 4. Feature card flip section (7000 – 11000 px) */}
      <CardSection />

      {/* 5. "pave the way" outro (10000 – 11000 px) */}
      <FinalSection />

      {/**
       * Environment (UM in Sage):
       * Loads an HDRI sky probe for image-based lighting.
       * backgroundIntensity/environmentIntensity: 3 (from Sage).
       * "studio" preset gives neutral metallic reflections.
       */}
      <Environment preset="studio" environmentIntensity={0.8} />
    </Canvas>
  );
}
