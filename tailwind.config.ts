import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class"],
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./src/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        pulse: ["system-ui", "ui-sans-serif", "Inter", "sans-serif"],
      },
      colors: {
        pulse: {
          cyan: "#22f7ff",
          teal: "#14f4d1",
          lime: "#a3e635",
          magenta: "#ec4899",
          amber: "#fbbf24",
          void: "#020617",
        },
      },
      backgroundImage: {
        "pulse-grid":
          "radial-gradient(circle at 0% 0%, rgba(56,189,248,0.45), transparent 55%), radial-gradient(circle at 100% 0%, rgba(236,72,153,0.4), transparent 55%), radial-gradient(circle at 0% 100%, rgba(163,230,53,0.35), transparent 60%)",
      },
      boxShadow: {
        "pulse-soft":
          "0 0 40px rgba(56,189,248,0.7), 0 0 90px rgba(236,72,153,0.5)",
      },
      keyframes: {
        "pulse-ripple": {
          "0%": { transform: "scale(0.6)", opacity: 0.9 },
          "70%": { transform: "scale(1.4)", opacity: 0 },
          "100%": { transform: "scale(1.4)", opacity: 0 },
        },
        "pulse-wave": {
          "0%": { transform: "translateX(-100%)" },
          "100%": { transform: "translateX(100%)" },
        },
        "pulse-float": {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-8px)" },
        },
      },
      animation: {
        "pulse-ripple": "pulse-ripple 2.4s cubic-bezier(0.4,0.0,0.2,1) infinite",
        "pulse-wave": "pulse-wave 3s linear infinite",
        "pulse-float": "pulse-float 18s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};

export default config;


