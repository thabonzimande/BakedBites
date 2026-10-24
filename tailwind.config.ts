import type { Config } from "tailwindcss";
import type { PluginAPI } from "tailwindcss/types/config";
import { cinematicQuery } from "./lib/motion";

const config: Config = {
  darkMode: ["class"],
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        bb: {
          hot: "hsl(var(--bb-hot) / <alpha-value>)",
          berry: "hsl(var(--bb-berry) / <alpha-value>)",
          rose: "hsl(var(--bb-rose) / <alpha-value>)",
          blush: "hsl(var(--bb-blush) / <alpha-value>)",
          cream: "hsl(var(--bb-cream) / <alpha-value>)",
          ink: "hsl(var(--bb-ink) / <alpha-value>)",
          "ink-pink": "hsl(var(--bb-ink-pink) / <alpha-value>)",
        },
        background: "hsl(var(--background) / <alpha-value>)",
        foreground: "hsl(var(--foreground) / <alpha-value>)",
        primary: {
          DEFAULT: "hsl(var(--primary) / <alpha-value>)",
          foreground: "hsl(var(--primary-foreground) / <alpha-value>)",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary) / <alpha-value>)",
          foreground: "hsl(var(--secondary-foreground) / <alpha-value>)",
        },
        accent: {
          DEFAULT: "hsl(var(--accent) / <alpha-value>)",
          foreground: "hsl(var(--accent-foreground) / <alpha-value>)",
        },
        card: {
          DEFAULT: "hsl(var(--card) / <alpha-value>)",
          foreground: "hsl(var(--card-foreground) / <alpha-value>)",
        },
        muted: {
          DEFAULT: "hsl(var(--muted) / <alpha-value>)",
          foreground: "hsl(var(--muted-foreground) / <alpha-value>)",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive) / <alpha-value>)",
          foreground: "hsl(var(--destructive-foreground) / <alpha-value>)",
          soft: "hsl(var(--destructive-soft) / <alpha-value>)",
        },
        success: {
          DEFAULT: "hsl(var(--success) / <alpha-value>)",
          foreground: "hsl(var(--success-foreground) / <alpha-value>)",
          soft: "hsl(var(--success-soft) / <alpha-value>)",
        },
        border: "hsl(var(--border) / <alpha-value>)",
        input: "hsl(var(--input) / <alpha-value>)",
        ring: "hsl(var(--ring) / <alpha-value>)",
      },
      fontFamily: {
        heading: ["var(--font-fraunces)", "Georgia", "serif"],
        body: ["var(--font-figtree)", "system-ui", "sans-serif"],
      },
      fontSize: {
        "display-xl": [
          "clamp(2.75rem, 1.6rem + 5vw, 5.5rem)",
          { lineHeight: "1", letterSpacing: "-0.03em" },
        ],
        "display-lg": [
          "clamp(2.25rem, 1.5rem + 3.2vw, 3.75rem)",
          { lineHeight: "1.05", letterSpacing: "-0.02em" },
        ],
        "display-md": [
          "clamp(1.75rem, 1.35rem + 1.6vw, 2.5rem)",
          { lineHeight: "1.1", letterSpacing: "-0.015em" },
        ],
        "display-sm": [
          "clamp(1.25rem, 1.1rem + 0.6vw, 1.5rem)",
          { lineHeight: "1.15", letterSpacing: "-0.01em" },
        ],
        lede: ["clamp(1.0625rem, 1rem + 0.35vw, 1.25rem)", { lineHeight: "1.55" }],
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
      boxShadow: {
        hard: "4px 4px 0 0 hsl(var(--bb-ink))",
        "hard-sm": "2px 2px 0 0 hsl(var(--bb-ink))",
        "hard-berry": "4px 4px 0 0 hsl(var(--bb-berry))",
      },
      transitionTimingFunction: {
        pop: "var(--ease-pop)",
        crisp: "var(--ease-crisp)",
      },
      transitionDuration: {
        press: "var(--dur-press)",
        ui: "var(--dur-ui)",
        reveal: "var(--dur-reveal)",
      },
      keyframes: {
        "slide-up": {
          "0%": { opacity: "0", transform: "translateY(10px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "accordion-down": {
          from: { height: "0" },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: "0" },
        },
      },
      animation: {
        "slide-up": "slide-up var(--dur-ui) var(--ease-pop)",
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
      },
    },
  },
  plugins: [
    require("tailwindcss-animate"),
    ({ addVariant }: PluginAPI): void => {
      addVariant("cinematic", `@media ${cinematicQuery}`);
    },
  ],
};

export default config;
