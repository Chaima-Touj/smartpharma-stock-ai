import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./lib/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#152420",
        midnight: "#07110f",
        mist: "#f5f7f2",
        moss: "#315c4b",
        mint: "#8ed6b0",
        coral: "#e66b58",
        amber: "#f4b860"
      },
      boxShadow: {
        soft: "0 18px 50px rgba(21,36,32,0.08)"
      }
    }
  },
  plugins: []
};

export default config;
