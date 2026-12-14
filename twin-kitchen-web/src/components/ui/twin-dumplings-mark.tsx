import type { ReactElement } from "react";

export interface TwinDumplingsMarkProps {
  readonly size?: number;
  readonly inverted?: boolean;
  readonly className?: string;
}

/**
 * Maskot SVG linework sepasang dimsum kembar (Twin Dumplings)
 * menggunakan token warna CSS custom properties dari DESIGN.md.
 */
export function TwinDumplingsMark({
  size = 38,
  inverted = false,
  className = "",
}: TwinDumplingsMarkProps): ReactElement {
  const strokeColor = inverted
    ? "var(--color-warm-cream)"
    : "var(--color-charcoal-ink)";
  const bodyFill = "var(--color-warm-cream)";
  const basketFill = "var(--color-bamboo-gold)";
  const cheekFill = "var(--color-chili-red)";
  const eyeFill = "var(--color-charcoal-ink)";

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 44"
      fill="none"
      aria-hidden="true"
      className={`shrink-0 ${className}`.trim()}
    >
      {/* Klakat bambu */}
      <rect
        x="4"
        y="30"
        width="40"
        height="9"
        rx="4"
        fill={basketFill}
        stroke={strokeColor}
        strokeWidth="2"
      />
      <line
        x1="10"
        y1="34.5"
        x2="38"
        y2="34.5"
        stroke={strokeColor}
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      {/* Dimsum kembar kiri */}
      <path
        d="M6 30C6 21 10.5 14 17 14C23.5 14 27 21 27 30H6Z"
        fill={bodyFill}
        stroke={strokeColor}
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <circle cx="13.5" cy="23" r="1.2" fill={eyeFill} />
      <circle cx="19.5" cy="23" r="1.2" fill={eyeFill} />
      <path
        d="M15 25.5C16 26.5 17 26.5 18 25.5"
        stroke={eyeFill}
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <circle cx="11.2" cy="24.5" r="1.4" fill={cheekFill} fillOpacity="0.35" />

      {/* Dimsum kembar kanan */}
      <path
        d="M21 30C21 20.5 25.5 13 32 13C38.5 13 42 20.5 42 30H21Z"
        fill={bodyFill}
        stroke={strokeColor}
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path
        d="M28.5 14.5C29.5 16.2 30.8 17 32 17C33.2 17 34.5 16.2 35.5 14.5"
        stroke={eyeFill}
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <circle cx="28.5" cy="22.5" r="1.2" fill={eyeFill} />
      <circle cx="35" cy="22.5" r="1.2" fill={eyeFill} />
      <path
        d="M30.2 25.2C31.2 26.3 32.8 26.3 33.8 25.2"
        stroke={eyeFill}
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <circle cx="37.2" cy="24.2" r="1.4" fill={cheekFill} fillOpacity="0.35" />
    </svg>
  );
}
