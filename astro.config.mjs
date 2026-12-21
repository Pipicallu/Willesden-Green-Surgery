// @ts-check
import { defineConfig } from "astro/config";
import { loadEnv } from "vite";
import path from "path";

import react from "@astrojs/react";

import tailwindcss from "@tailwindcss/vite";

import { storyblok } from "@storyblok/astro";

const env = loadEnv(process.env.NODE_ENV ?? "development", process.cwd(), "");

// https://astro.build/config
export default defineConfig({
  integrations: [
    react(),
    storyblok({
      accessToken: env.STORYBLOK_ACCESS_TOKEN,
      apiOptions: {
        region: "eu",
      },
      components: {
        page: "storyblok/Page",
        hero: "storyblok/Hero",
        teamMemberCard: "storyblok/TeamMemberCard",
        teamSection: "storyblok/TeamSection",
        teamCategory: "storyblok/TeamCategory",
      },
    }),
  ],

  vite: {
    plugins: [tailwindcss()],
    resolve: {
      alias: {
        "@": path.resolve("./src"),
      },
    },
  },
});
