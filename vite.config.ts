import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// https://vite.dev/config/
export default defineConfig({
  // Required so assets resolve correctly when hosted under
  // https://<user>.github.io/hr-tasks/
  base: "/hr-tasks/",
  plugins: [react()],
});
