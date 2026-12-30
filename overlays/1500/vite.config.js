import overlay from "../vite.config.js";

export default {
  ...overlay,
  build: {
    ...overlay.build,
    rollupOptions: { input: "1500.html" },
  },
};
