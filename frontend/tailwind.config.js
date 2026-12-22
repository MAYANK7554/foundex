/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        pine: { DEFAULT: "#12463D", dark: "#0D352E", light: "#1C5C50", line: "#2F6B5F" },
        pink: "#F9B9C6", // lost
        sky: "#9FD0E6", // found
        sun: "#FFD45C",
        brick: { DEFAULT: "#CF3722", dark: "#AD2B19" }, // main action, errors
        ink: "#173A34",
        soft: "#47645E", // secondary text
        rule: "#B9CBC6",
        mist: "#E8EFED",
      },
      fontFamily: {
        display: ["Gabarito", "Trebuchet MS", "sans-serif"],
        body: ["Figtree", "Segoe UI", "sans-serif"],
      },
    },
  },
  plugins: [],
};
