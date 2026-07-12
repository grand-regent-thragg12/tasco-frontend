import type { Config } from "tailwindcss";

export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#f2ebff",
          100: "#e1d1ff",
          200: "#c3a3ff",
          300: "#a575ff",
          400: "#8747ff",
          500: "#7d00ff",
          600: "#6400cc",
          700: "#4b0099",
          800: "#320066",
          900: "#190033",
        },
      },
    },
  },
  plugins: [],
} satisfies Config;
