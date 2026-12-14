// Perspective contour lines also provide a lightweight, static hero.
export function Terrain() {
  return (
    <svg
      aria-hidden="true"
      className="terrain"
      viewBox="0 0 1440 360"
      preserveAspectRatio="none"
    >
      {Array.from({ length: 36 }, (_, i) => (
        <path
          key={i}
          fill="none"
          stroke="#bbff49"
          strokeOpacity={0.43 - i * 0.011}
          strokeWidth=".8"
          d={`M-30 ${55 + i * 5} Q140 ${235 - i * 3} 360 ${192 + i * 3} T830 ${242 + i * 3} C1050 ${240 - i * 3} 1180 ${-40 + i * 7} 1490 ${132 + i * 4}`}
        />
      ))}
    </svg>
  );
}
