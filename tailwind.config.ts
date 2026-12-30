import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        royal: {
          50: "#EEF3FC",
          100: "#D7E3F8",
          200: "#B2C8F1",
          300: "#82A6E8",
          400: "#4F7DDD",
          500: "#2856C5",
          600: "#1B42A3",
          700: "#153484",
          800: "#112A6B",
          900: "#0D2054", // Primary GGRC Royal Blue
          950: "#071234", // Deep Sanctuary Royal Blue
        },
        gold: {
          50: "#FDF9EC",
          100: "#F9EFCD",
          200: "#F2DC96",
          300: "#EAC65F",
          400: "#E1B236",
          500: "#D4AF37", // Primary GGRC Gold
          600: "#B38B22",
          700: "#8C681B",
          800: "#72531C",
          900: "#5F441B",
        },
        ink: {
          50: "#F8FAFC",
          100: "#E2E8F0",
          200: "#CBD5E1",
          300: "#94A3B8",
          400: "#64748B",
          500: "#475569",
          600: "#334155",
          700: "#1E293B",
          800: "#132147",
          900: "#0B1738",
          950: "#07112B",
        },
      },
      fontFamily: {
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        serif: ["var(--font-serif)", "Georgia", "serif"],
      },
      maxWidth: {
        reading: "68ch",
      },
    },
  },
  plugins: [],
};

export default config;
