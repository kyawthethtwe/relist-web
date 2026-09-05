import type { Config } from "tailwindcss";
import animate from "tailwindcss-animate";
export default {
  darkMode: ["class"],
  // Scan all of src: helpers outside components/ and app/ (e.g. src/lib) also
  // emit class names, and those were previously never generated.
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    container: {
      center: true,
      padding: "2rem",
      screens: {
        "2xl": "1400px",
      },
    },
    extend: {
      fontFamily: {
        sans: ["var(--font-archivo)", "Archivo", "Helvetica", "Arial", "sans-serif"],
        display: ["var(--font-archivo)", "Archivo", "Helvetica", "Arial", "sans-serif"],
        mono: ["var(--font-plex-mono)", "IBM Plex Mono", "ui-monospace", "monospace"],
      },
      colors: {
        border: "hsl(var(--border) / <alpha-value>)",
        input: "hsl(var(--input) / <alpha-value>)",
        ring: "hsl(var(--ring) / <alpha-value>)",
        background: "hsl(var(--background) / <alpha-value>)",
        foreground: "hsl(var(--foreground) / <alpha-value>)",
        primary: {
          DEFAULT: "hsl(var(--primary) / <alpha-value>)",
          foreground: "hsl(var(--primary-foreground) / <alpha-value>)",
          hover: "hsl(var(--relist-lime-hover) / <alpha-value>)",
          deep: "hsl(var(--relist-lime-deep) / <alpha-value>)",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary) / <alpha-value>)",
          foreground: "hsl(var(--secondary-foreground) / <alpha-value>)",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive) / <alpha-value>)",
          foreground: "hsl(var(--destructive-foreground) / <alpha-value>)",
        },
        muted: {
          DEFAULT: "hsl(var(--muted) / <alpha-value>)",
          foreground: "hsl(var(--muted-foreground) / <alpha-value>)",
        },
        accent: {
          DEFAULT: "hsl(var(--accent) / <alpha-value>)",
          foreground: "hsl(var(--accent-foreground) / <alpha-value>)",
        },
        popover: {
          DEFAULT: "hsl(var(--popover) / <alpha-value>)",
          foreground: "hsl(var(--popover-foreground) / <alpha-value>)",
        },
        card: {
          DEFAULT: "hsl(var(--card) / <alpha-value>)",
          foreground: "hsl(var(--card-foreground) / <alpha-value>)",
        },
        /* Brand primitives, addressable directly: bg-lime, text-ink, border-line */
        lime: {
          DEFAULT: "hsl(var(--relist-lime) / <alpha-value>)",
          hover: "hsl(var(--relist-lime-hover) / <alpha-value>)",
          deep: "hsl(var(--relist-lime-deep) / <alpha-value>)",
          dark: "hsl(var(--relist-lime-dark) / <alpha-value>)",
          dim: "hsl(var(--relist-lime-dim) / <alpha-value>)",
        },
        ink: {
          DEFAULT: "hsl(var(--relist-ink) / <alpha-value>)",
          soft: "hsl(var(--relist-ink-soft) / <alpha-value>)",
          muted: "hsl(var(--relist-ink-muted) / <alpha-value>)",
          faint: "hsl(var(--relist-ink-faint) / <alpha-value>)",
          raise: "hsl(var(--relist-ink-raise) / <alpha-value>)",
          raise2: "hsl(var(--relist-ink-raise-2) / <alpha-value>)",
          border: "hsl(var(--relist-ink-border) / <alpha-value>)",
          meta: "hsl(var(--relist-ink-meta) / <alpha-value>)",
          mute: "hsl(var(--relist-ink-mute) / <alpha-value>)",
        },
        paper: {
          DEFAULT: "hsl(var(--relist-paper) / <alpha-value>)",
          dim: "hsl(var(--relist-paper-dim) / <alpha-value>)",
          faint: "hsl(var(--relist-paper-faint) / <alpha-value>)",
        },
        line: {
          DEFAULT: "hsl(var(--relist-line) / <alpha-value>)",
          soft: "hsl(var(--relist-line-soft) / <alpha-value>)",
          strong: "hsl(var(--relist-line-strong) / <alpha-value>)",
          track: "hsl(var(--relist-line-track) / <alpha-value>)",
          control: "hsl(var(--relist-line-control) / <alpha-value>)",
          hover: "hsl(var(--relist-line-hover) / <alpha-value>)",
        },
        mist: "hsl(var(--relist-mist) / <alpha-value>)",
        /* Dashboard status pills and table chrome. */
        limewash: {
          DEFAULT: "hsl(var(--relist-lime-wash) / <alpha-value>)",
          foreground: "hsl(var(--relist-lime-text) / <alpha-value>)",
        },
        amberwash: {
          DEFAULT: "hsl(var(--relist-amber-wash) / <alpha-value>)",
          foreground: "hsl(var(--relist-amber-text) / <alpha-value>)",
        },
        rowwash: "hsl(var(--relist-row-wash) / <alpha-value>)",
        danger: {
          DEFAULT: "hsl(var(--relist-danger-text) / <alpha-value>)",
          line: "hsl(var(--relist-danger-line) / <alpha-value>)",
        },
        wash: "hsl(var(--relist-wash) / <alpha-value>)",
        ochre: "hsl(var(--relist-ochre) / <alpha-value>)",
        olive: "hsl(var(--relist-olive) / <alpha-value>)",
        /* Legacy aliases kept so existing markup keeps resolving to the brand. */
        highlight: {
          DEFAULT: "hsl(var(--relist-lime) / <alpha-value>)",
          light: "hsl(var(--relist-lime-hover) / <alpha-value>)",
        },
        dark: "hsl(var(--relist-ink) / <alpha-value>)",
      },
      borderRadius: {
        sm: "var(--radius-sm)",
        DEFAULT: "var(--radius-sm)",
        md: "var(--radius-sm)",
        lg: "var(--radius)",
        xl: "var(--radius)",
        "2xl": "var(--radius)",
        "3xl": "var(--radius)",
      },
      keyframes: {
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
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
      },
    },
  },
  plugins: [animate],
} satisfies Config;
