const DELAYS = [0, 0.4, 0.2, 0.6, 0.8, 0.3, 0.5];

export function PulseVisualizer() {
  return (
    <div className="pulse-container">
      {DELAYS.map((delay, i) => (
        <span key={i} className="pulse-bar" style={{ animationDelay: `${delay}s` }} />
      ))}
    </div>
  );
}
