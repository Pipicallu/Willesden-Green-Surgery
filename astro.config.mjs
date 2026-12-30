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
        sectionPage: "storyblok/SectionPage",
        pageHero: "storyblok/PageHero",
        cardGridSection: "storyblok/CardGridSection",
        accordionSection: "storyblok/AccordionSection",
        resourcesSection: "storyblok/ResourcesSection",
        textSection: "storyblok/TextSection",
        textImageSection: "storyblok/TextImageSection",
        highlightsSection: "storyblok/HighlightsSection",
        textAccordionSection: "storyblok/TextAccordionSection",
        peopleSection: "storyblok/PeopleSection",
        referralSection: "storyblok/ReferralSection",
        locationsSection: "storyblok/LocationsSection",
        noticeSection: "storyblok/NoticeSection",
        ppgSection: "storyblok/PpgSection",
        ppgMeetingSection: "storyblok/PpgMeetingSection",
        newsArticle: "storyblok/NewsArticle",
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
