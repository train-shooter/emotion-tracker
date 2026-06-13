import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}"
  ],
  theme: {
    extend: {
      colors: {
        ink: "#23302f",
        mist: "#eef5f1",
        leaf: "#4d8d72",
        coral: "#d98673",
        line: "#dbe6e1"
      },
      boxShadow: {
        soft: "0 18px 50px rgba(36, 51, 48, 0.08)"
      }
    }
  },
  plugins: []
};

export default config;
