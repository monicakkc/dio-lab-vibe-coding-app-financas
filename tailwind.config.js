/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Inter"', "ui-sans-serif", "system-ui", "sans-serif"],
        display: ['"Fraunces"', "Georgia", "serif"],
      },
      colors: {
        paper: "#F6F4EE",
        ink: "#15231F",
        muted: "#6E7A74",
        line: "#E5E0D3",
        forest: {
          50: "#EEF5F1",
          100: "#D8EAE1",
          200: "#B2D5C5",
          300: "#84BAA4",
          400: "#529A81",
          500: "#2F7D66",
          600: "#1F6453",
          700: "#1A5044",
          800: "#163F37",
          900: "#12332D",
        },
        clay: {
          50: "#FCF1EE",
          100: "#F8DFD8",
          400: "#D97A63",
          500: "#C05A4A",
          600: "#A3463A",
        },
        gold: {
          50: "#FDF6E7",
          100: "#F9EAC6",
          300: "#EFCF83",
          400: "#E8B44A",
          500: "#D99E2B",
        },
      },
      boxShadow: {
        card: "0 1px 2px rgba(21,35,31,0.04), 0 8px 24px -12px rgba(21,35,31,0.14)",
        lift: "0 18px 40px -18px rgba(21,35,31,0.35)",
      },
      keyframes: {
        rise: {
          "0%": { opacity: "0", transform: "translateY(10px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        pop: {
          "0%": { opacity: "0", transform: "scale(.96)" },
          "100%": { opacity: "1", transform: "scale(1)" },
        },
      },
      animation: {
        rise: "rise .35s ease-out both",
        pop: "pop .2s ease-out both",
      },
    },
  },
  plugins: [],
};
