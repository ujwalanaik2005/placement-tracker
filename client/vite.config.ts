import { defineConfig, type UserConfig } from "vite";
import react from "@vitejs/plugin-react";

interface VitestOptions {
  environment: "jsdom";
  environmentOptions: {
    jsdom: {
      url: string;
    };
  };
  setupFiles: string[];
}

const config: UserConfig & { test: VitestOptions } = {
  plugins: [react()],
  test: {
    environment: "jsdom",
    environmentOptions: {
      jsdom: {
        url: "http://localhost",
      },
    },
    setupFiles: ["./src/test/setup.ts"],
  },
};

export default defineConfig(config);
