import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        ink: "#101010",
        paper: "#FFFFFF",
        mist: "#E6E6E6",
      },
      fontFamily: {
        sans: [
          '"Founders Grotesk"',
          '"Helvetica Neue"',
          "Helvetica",
          "Arial",
          "ui-sans-serif",
          "system-ui",
          "sans-serif",
        ],
        mono: ['"Founders Grotesk"', '"Helvetica Neue"', "Arial", "sans-serif"],
      },
      transitionTimingFunction: {
        // Curva suave, sin rebote: la base de todas las animaciones del deck.
        soft: "cubic-bezier(0.22, 1, 0.36, 1)",
      },
    },
  },
  plugins: [],
};

export default config;
