import { useStoryblokApi } from "@storyblok/astro";

export interface NewsPreview {
  id: string;
  title: string;
  summary: string;
  href: string;
  pinned: boolean;
  image?: { src: string; alt: string; width?: number; height?: number };
  publishedAt?: string;
}

export interface NewsStory {
  id: number | string;
  uuid?: string;
  name?: string;
  full_slug: string;
  is_folder?: boolean;
  first_published_at?: string | null;
  created_at?: string | null;
  content: {
    component?: string;
    title?: string;
    summary?: string;
    pinned?: unknown;
    publicationDate?: string;
    image?: { filename?: string; alt?: string };
  };
}

function publicationDate(value?: string | null): string | undefined {
  if (!value) return;
  const match = /^(\d{4})-(\d{2})-(\d{2})(?:[ T](\d{2}):(\d{2})(?::(\d{2})(?:\.\d{1,3})?)?(Z|[+-]\d{2}:?\d{2})?)?$/.exec(value.trim());
  if (!match) return;
  const [, year, month, day, hour = "00", minute = "00", second = "00", offset] = match;
  const calendar = new Date(0);
  calendar.setUTCFullYear(Number(year), Number(month) - 1, Number(day));
  calendar.setUTCHours(Number(hour), Number(minute), Number(second), 0);
  if (Number(year) < 1 || calendar.getUTCFullYear() !== Number(year) || calendar.getUTCMonth() + 1 !== Number(month) ||
      calendar.getUTCDate() !== Number(day) || calendar.getUTCHours() !== Number(hour) ||
      calendar.getUTCMinutes() !== Number(minute) || calendar.getUTCSeconds() !== Number(second)) return;
  const date = offset ? new Date(value.trim().replace(" ", "T")) : calendar;
  return Number.isFinite(date.getTime()) ? date.toISOString() : undefined;
}

/** Return only the small, serializable fields needed by news cards and menus. */
export function normalizeNewsStory(story: NewsStory): NewsPreview | undefined {
  if (story.is_folder || story.content?.component !== "newsArticle" || !story.full_slug?.startsWith("news/")) return;
  const segments = story.full_slug.split("/");
  if (segments.some(segment => !segment || segment === "." || segment === ".." || /[?#\\]/.test(segment))) return;
  const title = story.content.title?.trim() || story.name?.trim();
  if (!title) return;
  const asset = story.content.image;
  const dimensions = asset?.filename?.match(/\/(\d+)x(\d+)\//);
  const width = Number(dimensions?.[1]), height = Number(dimensions?.[2]);
  const publishedAt = publicationDate(story.content.publicationDate) || publicationDate(story.first_published_at) || publicationDate(story.created_at);

  return {
    id: story.uuid || String(story.id),
    title,
    summary: story.content.summary?.trim() || "",
    href: `/${story.full_slug}`,
    pinned: story.content.pinned === true,
    ...(asset?.filename ? { image: {
      src: asset.filename,
      alt: asset.alt?.trim() || title,
      ...(width > 0 && height > 0 ? { width, height } : {}),
    } } : {}),
    ...(publishedAt ? { publishedAt } : {}),
  };
}

export async function getNewsPreviews({ pinnedOnly = false, limit }: { pinnedOnly?: boolean; limit?: number } = {}): Promise<NewsPreview[]> {
  if (limit !== undefined && (!Number.isInteger(limit) || limit < 0)) throw new RangeError("The news limit must be a non-negative integer.");
  if (limit === 0) return [];
  const api = useStoryblokApi();
  const previews = new Map<string, NewsPreview>();
  const perPage = 100;
  for (let page = 1; ; page++) {
    const { data, total } = await api.get("cdn/stories", {
      version: import.meta.env.DEV ? "draft" : "published",
      content_type: "newsArticle",
      starts_with: "news/",
      excluding_fields: "body",
      sort_by: "first_published_at:desc",
      per_page: perPage,
      page,
      ...(pinnedOnly ? { filter_query: { pinned: { is: "true" } } } : {}),
    });
    if (!Array.isArray(data?.stories)) throw new Error("Storyblok did not return a news article list.");
    for (const story of data.stories as NewsStory[]) {
      const preview = normalizeNewsStory(story);
      if (preview && (!pinnedOnly || preview.pinned)) previews.set(preview.id, preview);
    }
    if (data.stories.length < perPage || (typeof total === "number" && total >= data.stories.length && page * perPage >= total)) break;
  }

  // Sort before limiting so an editorial publication date takes priority even
  // when the story itself was first published earlier than another article.
  const ordered = [...previews.values()].sort((a, b) =>
    Date.parse(b.publishedAt || "1970-01-01") - Date.parse(a.publishedAt || "1970-01-01") || a.href.localeCompare(b.href, "en"),
  );
  return limit === undefined ? ordered : ordered.slice(0, limit);
}
