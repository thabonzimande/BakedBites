export type SwirlVariant = "marble" | "wave" | "puddle";

interface SwirlProps {
  variant: SwirlVariant;
  drift: boolean;
  className: string;
}

/** Marbled pink blobs echoing the logo badge fill. Decorative only. */
export function Swirl({ variant, drift, className }: SwirlProps): React.ReactNode {
  const groupClass = drift ? "swirl-drift origin-center" : undefined;

  if (variant === "wave") {
    return (
      <svg
        viewBox="0 0 1440 80"
        preserveAspectRatio="none"
        aria-hidden
        focusable="false"
        className={className}
      >
        <path
          className="fill-bb-blush"
          d="M0 34C180 6 330 66 530 42S870 0 1050 26s290 40 390 8V80H0Z"
        />
        <path
          className="fill-bb-rose"
          d="M0 50C210 22 370 76 570 54S910 16 1090 42s250 30 350 2V80H0Z"
        />
        <path
          className="fill-bb-hot"
          d="M0 64C230 44 410 84 610 66S950 40 1130 58s230 18 310-2V80H0Z"
        />
      </svg>
    );
  }

  if (variant === "puddle") {
    return (
      <svg
        viewBox="0 0 400 400"
        aria-hidden
        focusable="false"
        className={className}
      >
        <g className={groupClass}>
          <path
            className="fill-bb-berry"
            d="M330 70c50 44 70 120 40 186s-110 116-190 110S30 300 20 220 60 70 130 40s150-14 200 30Z"
          />
          <path
            className="fill-bb-rose"
            d="M300 150c26 40 20 96-18 126s-100 34-140 6-50-84-24-120 72-52 112-48 50 0 70 36Z"
          />
        </g>
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 400 400"
      aria-hidden
      focusable="false"
      className={className}
    >
      <g className={groupClass}>
        <path
          className="fill-bb-blush"
          d="M322 58c52 40 80 110 64 176s-70 124-140 140S100 364 54 310 0 170 30 110 118 6 190 4s80 14 132 54Z"
        />
        <path
          className="fill-bb-rose"
          d="M44 150c44-38 108-34 146 4s52 100 104 116 84-8 98 24c-34 52-102 76-166 60s-112-58-142-104S6 186 44 150Z"
        />
        <path
          className="fill-bb-hot"
          d="M246 30c34 4 64 30 70 64s-14 62-48 72-70-4-84-36 0-64 24-82 22-20 38-18Z"
        />
        <path
          className="fill-bb-berry"
          d="M120 300c24-10 54 0 64 22s-2 46-26 54-50-2-58-24 0-42 20-52Z"
        />
      </g>
    </svg>
  );
}
