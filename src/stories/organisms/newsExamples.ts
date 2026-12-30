import type { NewsPreview } from "@/lib/news";

// Illustrative Storybook fixtures; publication is controlled in Storyblok.
export const newsExamples: NewsPreview[] = [
  {
    id: "news-gpa-example",
    title: "General Practice Team of the Year",
    summary: "An example of an award announcement from the practice.",
    href: "/news/general-practice-awards",
    pinned: true,
    image: { src: "/GPA-Winner-tiles.png", alt: "General Practice Awards winner graphic" },
  },
  {
    id: "news-hsj-example",
    title: "Primary Care Provider of the Year",
    summary: "An example of another award announcement.",
    href: "/news/hsj-awards",
    pinned: true,
    image: { src: "/hsj-awards-2026_winners.png", alt: "HSJ Awards winner graphic" },
  },
  {
    id: "news-ppg-example",
    title: "Get involved with your Patient Participation Group",
    summary: "An example of a community update with no thumbnail.",
    href: "/news/patient-participation-group",
    pinned: true,
  },
];
