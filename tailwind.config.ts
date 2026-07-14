import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        espresso: {
          950: "#1c130f",
          900: "#2a1c15",
          800: "#3c281d",
          700: "#4f3527",
        },
        cream: "#f6efe3",
        latte: "#e9dcc3",
        copper: "#b5793f",
        clay: "#a4522f",
        sage: "#6f7c5e",
      },
      fontFamily: {
        display: ["var(--font-fraunces)", "serif"],
        body: ["var(--font-worksans)", "sans-serif"],
      },
      borderRadius: {
        xl2: "1.25rem",
      },
      boxShadow: {
        soft: "0 20px 45px -20px rgba(28,19,15,0.35)",
      },
    },
  },
  plugins: [],
};
export default config;
