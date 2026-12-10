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
        parchment: "#D6C19A",
        "old-paper": "#BFA77E",
        "faded-sepia": "#8B6B47",
        "antique-leather": "#493021",
        "deep-leather": "#302017",
        "dark-ink": "#292018",
        "antique-gold": "#A88A50",
        "vintage-cream": "#E6D6B8",
        "muted-brown": "#6F5138",
      },
      fontFamily: {
        heading: ["var(--font-cormorant)", "Georgia", "serif"],
        chapter: ["var(--font-cinzel)", "Georgia", "serif"],
        body: ["var(--font-baskerville)", "Georgia", "serif"],
        fell: ["var(--font-im-fell)", "Georgia", "serif"],
        hand: ["var(--font-caveat)", "cursive"],
        ui: ["var(--font-inter)", "system-ui", "sans-serif"],
      },
      boxShadow: {
        "book-cover": "0 30px 70px rgba(8, 5, 3, 0.85), 0 10px 25px rgba(8, 5, 3, 0.65)",
        "book-open": "0 35px 90px rgba(5, 3, 2, 0.88), 0 12px 32px rgba(5, 3, 2, 0.7)",
        "inner-gutter": "inset 22px 0 36px -14px rgba(41, 32, 24, 0.42)",
        "inner-gutter-right": "inset -22px 0 36px -14px rgba(41, 32, 24, 0.36)",
      },
    },
  },
  plugins: [],
};

export default config;
