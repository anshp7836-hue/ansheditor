import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./data/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        skyHero: "#0C8AF8",
        skyLight: "#76C5FF",
        skyMist: "#EAF5FF",
        manila: "#E6B975",
        manilaLight: "#F2D59E",
        paperCream: "#FBF8F2",
        paperDesk: "#EFECE6",
        blushPink: "#F8DCE6",
        burgundy: "#8C1D35",
        burgundyDeep: "#651225",
        ink: "#1B1716",
        inkMuted: "#5E554F",
      },
      fontFamily: {
        serif: ["var(--font-serif)", "Georgia", "serif"],
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        script: ["var(--font-script)", "cursive"],
        mono: ["var(--font-mono)", "monospace"],
      },
      boxShadow: {
        polaroid: "0 18px 40px -12px rgba(27, 23, 22, 0.24), 0 2px 8px rgba(27, 23, 22, 0.08)",
        folder: "0 24px 60px -16px rgba(27, 23, 22, 0.22)",
        glass: "0 10px 30px -8px rgba(12, 138, 248, 0.25), inset 0 1px 0 rgba(255, 255, 255, 0.55)",
      },
    },
  },
  plugins: [],
};

export default config;
