/**
 * SOUND BUTTON  (uK in Sage source)
 *
 * A circle-container button with an icon-animation inside it.
 * When clicked it toggles background music on/off.
 * The inner "bars" are the PulseVisualizer animation when sound is ON,
 * and static shorter bars when sound is OFF (same pattern as Sage's
 * circle-container → icon-animation).
 *
 * Framer Motion handles the hover: scale 1.05, slightly brighter border.
 */
import { motion } from "framer-motion";
import { useStore } from "../store/useStore";

export function SoundBtn() {
  const isSoundOn = useStore((s) => s.isSoundOn);
  const toggleSound = useStore((s) => s.toggleSound);

  // 5 bars with staggered animation delays (matches pulse CSS animation)
  const DELAYS = [0, 0.4, 0.2, 0.6, 0.8];

  return (
    <motion.div
      className="sound-btn pointer-events-auto"
      onClick={toggleSound}
      whileHover={{ scale: 1.08 }}
      whileTap={{ scale: 0.93 }}
    >
      {/* Inner black disc */}
      <div className="sound-btn-back">
        {/* Pulse bars — active when sound is on */}
        <div className="icon-animation">
          {DELAYS.map((delay, i) => (
            <span
              key={i}
              className={`pulse-line ${isSoundOn ? "active" : ""}`}
              style={{ animationDelay: `${delay}s` }}
            />
          ))}
        </div>
      </div>
    </motion.div>
  );
}
