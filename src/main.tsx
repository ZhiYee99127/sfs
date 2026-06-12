/**
 * React 19 StrictMode intentionally double-invokes effects (mount → unmount → mount)
 * to help detect side-effect bugs.  However, @react-three/fiber (R3F) v9 hasn't
 * been updated to handle this yet: on the fake-unmount R3F disposes THREE.js
 * objects, then on the real-mount it tries to call .destroy() on them — crash.
 *
 * Fix: remove StrictMode for this project.
 * Sage's own build also doesn't use StrictMode in production.
 */
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.tsx";

createRoot(document.getElementById("root")!).render(<App />);
