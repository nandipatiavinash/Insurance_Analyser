import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class"],
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        navy: {
          950: "#04080f",
          900: "#080e1c",
          800: "#0d1526",
          700: "#111d35",
          600: "#172347",
        },
        brand: {
          50:  "#eef3ff",
          100: "#dce7ff",
          200: "#b1c9ff",
          300: "#7ba3ff",
          400: "#4a78f7",
          500: "#2555eb",
          600: "#1640d6",
          700: "#1232ae",
          800: "#152a8d",
          900: "#172870",
        },
        success: "#10b981",
        warning: "#f59e0b",
        danger:  "#ef4444",
      },
      fontFamily: {
        display: ["'Instrument Serif'", "Georgia", "serif"],
        sans:    ["'DM Sans'", "system-ui", "sans-serif"],
        mono:    ["'JetBrains Mono'", "monospace"],
      },
      backgroundImage: {
        "gradient-radial":  "radial-gradient(var(--tw-gradient-stops))",
        "gradient-conic":   "conic-gradient(from 180deg at 50% 50%, var(--tw-gradient-stops))",
        "hero-glow":        "radial-gradient(ellipse 80% 50% at 50% -20%, rgba(37,85,235,0.3), transparent)",
        "card-glow":        "radial-gradient(ellipse 100% 100% at 50% 0%, rgba(37,85,235,0.08), transparent)",
      },
      animation: {
        "fade-up":        "fadeUp 0.6s ease-out forwards",
        "fade-in":        "fadeIn 0.4s ease-out forwards",
        "slide-in-right": "slideInRight 0.5s ease-out forwards",
        "pulse-slow":     "pulse 3s ease-in-out infinite",
        "shimmer":        "shimmer 2s linear infinite",
      },
      keyframes: {
        fadeUp: {
          "0%":   { opacity: "0", transform: "translateY(24px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        fadeIn: {
          "0%":   { opacity: "0" },
          "100%": { opacity: "1" },
        },
        slideInRight: {
          "0%":   { opacity: "0", transform: "translateX(32px)" },
          "100%": { opacity: "1", transform: "translateX(0)" },
        },
        shimmer: {
          "0%":   { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
      },
      boxShadow: {
        "glow-brand": "0 0 40px rgba(37,85,235,0.2)",
        "glow-sm":    "0 0 20px rgba(37,85,235,0.1)",
        "card":       "0 1px 3px rgba(0,0,0,0.05), 0 4px 24px rgba(0,0,0,0.06)",
        "card-hover": "0 4px 12px rgba(0,0,0,0.08), 0 16px 48px rgba(0,0,0,0.1)",
      },
    },
  },
  plugins: [],
};

export default config;
