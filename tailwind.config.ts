import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        // Apna TV "Coffee" brand palette (sampled from the app logo)
        coffee: {
          bg: "#160D06",        // deep espresso background
          surface: "#23150C",   // panels / sidebar
          card: "#2A1810",      // cards
          card2: "#3A2418",     // hover / raised
          border: "#3D2A1C",
          primary: "#C0906F",   // caramel accent
          primaryDark: "#A6764F",
          cream: "#F3EAD8",     // primary text
          muted: "#B8A894",     // secondary text
        },
        ok: "#5FBF8F",
        warn: "#E0A458",
        danger: "#D9776A",
      },
      fontFamily: {
        sans: ["system-ui", "Segoe UI", "Roboto", "sans-serif"],
      },
      boxShadow: {
        glow: "0 0 0 1px rgba(192,144,111,0.15), 0 8px 30px rgba(0,0,0,0.5)",
      },
    },
  },
  plugins: [],
};

export default config;
