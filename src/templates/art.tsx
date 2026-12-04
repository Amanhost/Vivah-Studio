export function Flourish({ color }: { color: string }) {
  return (
    <svg width="148" height="16" viewBox="0 0 148 16" aria-hidden>
      <path d="M2 8h48M98 8h48" stroke={color} strokeWidth="1" />
      <path d="M74 2c6 3 8 4 12 6-4 2-6 3-12 6-6-3-8-4-12-6 4-2 6-3 12-6z" fill={color} />
      <circle cx="74" cy="8" r="1.4" fill="#fffaf3" />
    </svg>
  );
}

export function FloralCorner({ color, flip }: { color: string; flip?: boolean }) {
  return (
    <svg
      width="120"
      height="120"
      viewBox="0 0 120 120"
      aria-hidden
      style={{ transform: flip ? 'scaleX(-1)' : undefined }}
    >
      <path d="M8 92c28-6 42-28 46-58" fill="none" stroke={color} strokeWidth="1.2" />
      <path d="M18 78c16 8 22 20 24 34" fill="none" stroke={color} strokeWidth="1" />
      <circle cx="54" cy="34" r="8" fill="none" stroke={color} strokeWidth="1" />
      <circle cx="70" cy="48" r="5" fill="none" stroke={color} strokeWidth="1" />
      <circle cx="40" cy="52" r="4" fill="none" stroke={color} strokeWidth="1" />
    </svg>
  );
}

export function GeoBand({ primary, secondary }: { primary: string; secondary: string }) {
  return (
    <svg width="100%" height="54" viewBox="0 0 794 54" preserveAspectRatio="none" aria-hidden>
      <rect width="794" height="54" fill={primary} />
      <g fill="none" stroke={secondary} strokeWidth="1">
        {Array.from({ length: 18 }, (_, index) => (
          <polygon key={index} points={`${22 + index * 44},8 ${40 + index * 44},27 ${22 + index * 44},46 ${4 + index * 44},27`} />
        ))}
      </g>
    </svg>
  );
}

export function Kolam({ color }: { color: string }) {
  return (
    <svg width="120" height="14" viewBox="0 0 120 14" aria-hidden>
      <path d="M4 7h112" stroke={color} strokeWidth="1" />
      <circle cx="60" cy="7" r="3" fill="none" stroke={color} />
      <circle cx="48" cy="7" r="1.5" fill={color} />
      <circle cx="72" cy="7" r="1.5" fill={color} />
    </svg>
  );
}
