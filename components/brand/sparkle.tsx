interface SparkleProps {
  className: string;
}

/** Four-point star from the logo; decorative, inherits `currentColor`. */
export function Sparkle({ className }: SparkleProps): React.ReactNode {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden
      focusable="false"
      className={className}
    >
      <path d="M12 0c.7 6.4 4.9 10.9 12 12-7.1 1.1-11.3 5.6-12 12-.7-6.4-4.9-10.9-12-12C7.1 10.9 11.3 6.4 12 0Z" />
    </svg>
  );
}
