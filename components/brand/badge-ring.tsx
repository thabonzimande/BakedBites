interface BadgeRingProps {
  className: string;
}

const RING_TEXT = "EST. 2022 • CUSTOM CAKES • SWEET TREATS • ";

/** Slowly rotating text ring around the logo's circular badge shape. Decorative. */
export function BadgeRing({ className }: BadgeRingProps): React.ReactNode {
  return (
    <svg
      viewBox="0 0 200 200"
      aria-hidden
      focusable="false"
      className={className}
    >
      <defs>
        <path
          id="bb-badge-ring-path"
          d="M100 100m-82 0a82 82 0 1 1 164 0a82 82 0 1 1-164 0"
        />
      </defs>
      <g className="ring-spin origin-center">
        <circle cx="100" cy="100" r="98" className="fill-bb-cream" />
        <text
          className="fill-bb-ink font-body text-[13px] font-semibold"
          textLength="512"
          lengthAdjust="spacing"
        >
          <textPath href="#bb-badge-ring-path">{RING_TEXT}</textPath>
        </text>
      </g>
    </svg>
  );
}
