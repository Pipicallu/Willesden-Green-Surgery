import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const { get } = vi.hoisted(() => ({ get: vi.fn() }));
vi.mock("@storyblok/astro", () => ({ useStoryblokApi: () => ({ get }) }));

import { getNewsPreviews, normalizeNewsStory, type NewsStory } from "./news";
import { newsImageUrl } from "./news-image";

const article = (id: number, fields: Partial<NewsStory["content"]> = {}): NewsStory => ({
  id, uuid: `news-${id}`, name: `News ${id}`, full_slug: `news/article-${id}`,
  first_published_at: "2026-12-01T12:00:00Z", created_at: "2026-11-01T12:00:00Z",
  content: { component: "newsArticle", title: `Article ${id}`, summary: "Practice update", pinned: false, ...fields },
});

beforeEach(() => get.mockReset());
afterEach(() => vi.unstubAllEnvs());

describe("news previews", () => {
  it("resizes public Storyblok assets while preserving other images and signed URLs", () => {
    expect(newsImageUrl("https://a.storyblok.com/f/123/1200x627/award.png", 144)).toBe("https://a.storyblok.com/f/123/1200x627/award.png/m/144x0/filters:format(webp)");
    expect(newsImageUrl("https://a2.storyblok.com/f/123/600x400/photo.png", 640)).toBe("https://a2.storyblok.com/f/123/600x400/photo.png/m/640x0/filters:format(webp)");
    for (const url of [
      "/GPA-Winner-tiles.png", "https://example.com/f/123/cover.jpg", "https://a.storyblok.com.evil.test/f/123/image.png",
      "https://a.storyblok.com/f/123/photo.png?token=private", "https://a.storyblok.com/f/123/photo.png/m/300x0",
      "http://a.storyblok.com/f/123/photo.png", "https://api.storyblok.com/v2/stories", "not an image URL",
    ]) expect(newsImageUrl(url, 144)).toBe(url);
    expect(newsImageUrl("https://a.storyblok.com/f/123/photo.png", 0)).toBe("https://a.storyblok.com/f/123/photo.png");
  });

  it("returns a serializable preview with local navigation and asset dimensions, excluding article content", () => {
    const story = { ...article(1, { title: "  Award news  ", pinned: true, image: {
      filename: "https://a.storyblok.com/f/123/1200x627/award.png", alt: " Award winners ",
    } }), content: { ...article(1).content, title: "  Award news  ", pinned: true, image: {
      filename: "https://a.storyblok.com/f/123/1200x627/award.png", alt: " Award winners ",
    }, body: { type: "doc", content: [{ type: "paragraph", text: "Full story" }] } } };
    const preview = normalizeNewsStory(story);
    expect(preview).toEqual({
      id: "news-1", title: "Award news", summary: "Practice update", href: "/news/article-1", pinned: true,
      image: { src: "https://a.storyblok.com/f/123/1200x627/award.png", alt: "Award winners", width: 1200, height: 627 },
      publishedAt: "2026-12-01T12:00:00.000Z",
    });
    expect(preview).not.toHaveProperty("body");
    expect(normalizeNewsStory(article(2, { image: { filename: "" } }))).not.toHaveProperty("image");
  });

  it("requires a real boolean pinned value and ignores non-article or invalid routes", () => {
    expect(normalizeNewsStory(article(1, { pinned: "true" }))?.pinned).toBe(false);
    expect(normalizeNewsStory(article(1, { pinned: true }))?.pinned).toBe(true);
    for (const full_slug of ["news", "team", "news/../home", "news/article#anchor", "news/"]) {
      expect(normalizeNewsStory({ ...article(1), full_slug })).toBeUndefined();
    }
    expect(normalizeNewsStory({ ...article(1), is_folder: true })).toBeUndefined();
    expect(normalizeNewsStory(article(1, { component: "sectionPage" }))).toBeUndefined();
  });

  it("normalizes editorial dates and falls back through valid publication and creation dates", () => {
    expect(normalizeNewsStory(article(1, { publicationDate: "2026-12-20 09:30" }))?.publishedAt).toBe("2026-12-20T09:30:00.000Z");
    expect(normalizeNewsStory(article(1, { publicationDate: "2026-12-20T09:30:00+01:00" }))?.publishedAt).toBe("2026-12-20T08:30:00.000Z");
    expect(normalizeNewsStory(article(1, { publicationDate: "2026-02-30" }))?.publishedAt).toBe("2026-12-01T12:00:00.000Z");
    expect(normalizeNewsStory({ ...article(1), first_published_at: null })?.publishedAt).toBe("2026-11-01T12:00:00.000Z");
    expect(normalizeNewsStory({ ...article(1), first_published_at: "invalid", created_at: null })).not.toHaveProperty("publishedAt");
  });

  it("fetches draft cards in development, filtering pinned stories on the API and limiting after sorting", async () => {
    vi.stubEnv("DEV", true);
    get.mockResolvedValue({ data: { stories: [
      article(1, { pinned: true, publicationDate: "2026-12-10" }),
      article(2, { pinned: true, publicationDate: "2026-12-30" }),
      article(3, { pinned: "true", publicationDate: "2026-12-31" }),
      article(4, { pinned: true, publicationDate: "2026-12-20" }),
    ] } });
    const cards = await getNewsPreviews({ pinnedOnly: true, limit: 2 });
    expect(cards.map(card => card.id)).toEqual(["news-2", "news-4"]);
    expect(get).toHaveBeenCalledExactlyOnceWith("cdn/stories", {
      version: "draft", content_type: "newsArticle", starts_with: "news/", excluding_fields: "body",
      sort_by: "first_published_at:desc", per_page: 100, page: 1, filter_query: { pinned: { is: "true" } },
    });
    expect(get.mock.calls[0][1]).not.toHaveProperty("cv");
  });

  it("uses published content in production and paginates the full archive without a pinned filter", async () => {
    vi.stubEnv("DEV", false);
    get.mockResolvedValueOnce({ data: { stories: Array.from({ length: 100 }, (_, index) => article(index)) }, total: 101 });
    get.mockResolvedValueOnce({ data: { stories: [article(100)] }, total: 101 });
    const cards = await getNewsPreviews();
    expect(cards).toHaveLength(101);
    expect(get).toHaveBeenCalledTimes(2);
    expect(get.mock.calls[0][1]).toMatchObject({ version: "published", page: 1 });
    expect(get.mock.calls[1][1]).toMatchObject({ version: "published", page: 2 });
    expect(get.mock.calls[0][1]).not.toHaveProperty("filter_query");
    expect(cards.map(card => card.href)).toEqual([...cards].sort((a, b) => a.href.localeCompare(b.href, "en")).map(card => card.href));
  });

  it("stops at a known pagination total, deduplicates repeated stories and handles empty content", async () => {
    get.mockResolvedValueOnce({ data: { stories: Array.from({ length: 100 }, (_, index) => article(index)) }, total: 100 });
    expect(await getNewsPreviews()).toHaveLength(100);
    expect(get).toHaveBeenCalledTimes(1);
    get.mockResolvedValueOnce({ data: { stories: [article(1), article(1)] } });
    expect(await getNewsPreviews()).toHaveLength(1);
    get.mockResolvedValueOnce({ data: { stories: [] } });
    expect(await getNewsPreviews()).toEqual([]);
    expect(await getNewsPreviews({ limit: 0 })).toEqual([]);
    expect(get).toHaveBeenCalledTimes(3);
  });

  it("surfaces CMS errors and rejects invalid limits rather than masking unavailable news as empty", async () => {
    get.mockRejectedValueOnce(new Error("Storyblok unavailable"));
    await expect(getNewsPreviews()).rejects.toThrow("Storyblok unavailable");
    get.mockResolvedValueOnce({ data: {} });
    await expect(getNewsPreviews()).rejects.toThrow("Storyblok did not return a news article list");
    for (const limit of [-1, 1.5, NaN]) await expect(getNewsPreviews({ limit })).rejects.toThrow(RangeError);
  });
});
