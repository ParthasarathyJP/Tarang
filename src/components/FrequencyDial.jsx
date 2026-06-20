// A decorative tuner-dial strip: a ruler of tick marks with four station
// markers, one per module. Purely visual — reinforces the "tuning into a
// channel" concept that the whole app is built around.
export default function FrequencyDial({ activeIndex = -1 }) {
  const colors = ['#E94F37', '#F2A541', '#6C63FF', '#2EC4B6'];
  const ticks = Array.from({ length: 41 }, (_, i) => i);

  return (
    <svg
      viewBox="0 0 400 40"
      preserveAspectRatio="none"
      className="freq-dial"
      role="presentation"
      aria-hidden="true"
    >
      <line x1="0" y1="28" x2="400" y2="28" stroke="var(--border)" strokeWidth="1" />
      {ticks.map((i) => {
        const x = (i / (ticks.length - 1)) * 400;
        const tall = i % 5 === 0;
        return (
          <line
            key={i}
            x1={x}
            y1={28}
            x2={x}
            y2={tall ? 16 : 22}
            stroke="var(--border)"
            strokeWidth="1"
          />
        );
      })}
      {colors.map((color, i) => {
        const x = 40 + i * 110;
        const active = i === activeIndex;
        return (
          <circle
            key={i}
            cx={x}
            cy={28}
            r={active ? 6 : 4}
            fill={color}
            opacity={active ? 1 : 0.8}
          />
        );
      })}
    </svg>
  );
}
