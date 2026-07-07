import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        navy: {
          DEFAULT: "#0A1D37",
          light: "#123059",
          dark: "#06132A",
        },
        saffron: {
          DEFAULT: "#FF9933",
          dark: "#E97C00",
        },
        "india-green": {
          DEFAULT: "#138808",
          dark: "#0E6606",
        },
        "soft-blue": "#EEF4FB",
      },
      fontFamily: {
        sans: [
          "ui-sans-serif",
          "system-ui",
          "-apple-system",
          "Segoe UI",
          "Roboto",
          "Helvetica Neue",
          "Arial",
          "sans-serif",
        ],
      },
      boxShadow: {
        card: "0 10px 30px -12px rgba(10, 29, 55, 0.18)",
        "card-hover": "0 20px 40px -12px rgba(10, 29, 55, 0.28)",
      },
      backgroundImage: {
        "hero-radial":
          "radial-gradient(1200px 600px at 100% -10%, rgba(255,153,51,0.12), transparent), radial-gradient(1000px 500px at -10% 10%, rgba(19,136,8,0.10), transparent)",
      },
    },
  },
  plugins: [],
};

export default config;
