// const config = {
//   plugins: ["@tailwindcss/postcss"],
//   tailwindcss: { config: "./tailwind.config.mts" },
// };

// export default config;

export default {
  plugins: {
    '@tailwindcss/postcss': {}, // Use the dedicated PostCSS plugin package
    autoprefixer: {},
  },
};
