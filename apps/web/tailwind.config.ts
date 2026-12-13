import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          green: "#008060",
          "green-dark": "#00664D",
          "green-light": "#ECFDF5",
          orange: "#F47920",
          "orange-light": "#FFF7ED",
          red: "#EE2526",
          "red-light": "#FEF2F2",
        },
        surface: {
          bg: "#F8FAF9",
          card: "#FFFFFF",
          muted: "#F1F5F9",
          border: "#E2E8F0",
        },
      },
      fontFamily: {
        heading: ["var(--font-rubik)", "sans-serif"],
        sans: ["var(--font-nunito)", "sans-serif"],
      },
    },
  },
  plugins: [],
};

export default config;
