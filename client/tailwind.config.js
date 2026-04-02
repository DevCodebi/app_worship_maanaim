/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: {
          50: "#f4f6f8",
          100: "#e8ecf0",
          200: "#cfd8e3",
          300: "#a8b8c9",
          400: "#7d92a8",
          500: "#5f7389",
          600: "#4a5c70",
          700: "#3d4b5c",
          800: "#35404f",
          900: "#1e2836",
          950: "#141c28",
        },
        worship: {
          deep: "#1a3a4a",
          accent: "#c9a227",
          mist: "#e8f0f3",
          coral: "#c45c4a",
        },
      },
      fontFamily: {
        sans: ['"DM Sans"', "system-ui", "sans-serif"],
        display: ['"Fraunces"', "Georgia", "serif"],
      },
      boxShadow: {
        soft: "0 4px 24px -4px rgba(30, 40, 54, 0.12)",
        card: "0 8px 32px -8px rgba(26, 58, 74, 0.15)",
        glow: "0 0 32px -4px rgba(34, 211, 238, 0.35)",
        "glow-lg": "0 0 48px -6px rgba(34, 211, 238, 0.4)",
      },
    },
  },
  plugins: [],
};
