import base from "../vite.config.js";
// Add this static page after the regular build without replacing its files.
export default {
  ...base,
  build: {
    emptyOutDir: false,
    copyPublicDir: false,
    rollupOptions: { input: "1600.html" },
  },
};
