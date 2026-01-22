import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/**/*.{js,ts,jsx,tsx,mdx}", // scan your app code
    "./components/**/*.{js,ts,jsx,tsx,mdx}", // if you keep UI components outside src
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          main: "#7065F0",
        },
      },
      spacing: {
        128: "32rem",
        144: "36rem",
      },
      borderRadius: {
        "4xl": "2rem",
      },
    },
  },
  plugins: [], // add plugins here if needed later
};

export default config;
