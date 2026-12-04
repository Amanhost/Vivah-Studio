/** Original line ornaments. These are not copied from any design tool. */

export function CornerFlourish({ color }: { color: string }) {
  return (
    <svg width="72" height="72" viewBox="0 0 72 72" aria-hidden>
      <path d="M8 40c18-2 24-14 24-28" fill="none" stroke={color} strokeWidth="1.2" />
      <path d="M14 48c16 0 22-10 24-24" fill="none" stroke={color} strokeWidth="0.8" />
      <circle cx="10" cy="38" r="1.6" fill={color} />
    </svg>
  );
}

export function LeafSprig({ color }: { color: string }) {
  return (
    <svg width="88" height="36" viewBox="0 0 88 36" aria-hidden>
      <path d="M4 20h80" stroke={color} strokeWidth="0.8" />
      <path d="M24 20c2-10 10-14 16-14-2 8-8 12-16 14zM64 20c-2-10-10-14-16-14 2 8 8 12 16 14z" fill={color} opacity="0.85" />
    </svg>
  );
}

export function GeoStar({ color }: { color: string }) {
  return (
    <svg width="36" height="36" viewBox="0 0 36 36" aria-hidden>
      <path d="M18 4l3 10h10l-8 6 3 10-8-6-8 6 3-10-8-6h10z" fill="none" stroke={color} strokeWidth="0.8" />
    </svg>
  );
}

export function MandalaMark({ color }: { color: string }) {
  return (
    <svg width="48" height="48" viewBox="0 0 48 48" aria-hidden>
      <circle cx="24" cy="24" r="16" fill="none" stroke={color} strokeWidth="0.8" />
      <circle cx="24" cy="24" r="8" fill="none" stroke={color} strokeWidth="0.8" />
      <path d="M24 6v6M24 36v6M6 24h6M36 24h6M11 11l4 4M33 33l4 4M11 37l4-4M33 15l4-4" stroke={color} strokeWidth="0.7" />
    </svg>
  );
}

export function Hairline({ color }: { color: string }) {
  return (
    <svg width="140" height="12" viewBox="0 0 140 12" aria-hidden>
      <path d="M0 6h58M82 6h58" stroke={color} strokeWidth="0.7" />
      <circle cx="70" cy="6" r="2" fill="none" stroke={color} strokeWidth="0.7" />
    </svg>
  );
}
