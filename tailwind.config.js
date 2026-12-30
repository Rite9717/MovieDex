/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{html,js,jsx}"],
  darkMode: "class",
  theme: {
    extend: {
      fontFamily: {
        display: ['"Plus Jakarta Sans"', "Inter", "system-ui", "sans-serif"],
        sans: ["Inter", "system-ui", "sans-serif"],
        mono: ['"JetBrains Mono"', "ui-monospace", "monospace"],
      },
      colors: {
        cinema: {
          bg: "#090B10",
          surface: "#0F131B",
          card: "#141923",
          elevated: "#1A202E",
          border: "#222A3A",
        },
        brand: {
          cyan: "#06B6D4",
          teal: "#14B8A6",
          amber: "#F59E0B",
        },
      },
      boxShadow: {
        glow: "0 0 40px -12px rgba(6, 182, 212, 0.35)",
        card: "0 8px 30px -12px rgba(0, 0, 0, 0.45)",
      },
      screens: {
        xs: "480px",
      },
    },
  },
  plugins: [],
};
