/** Resize public Storyblok assets; preserve local, external and signed URLs. */
export function newsImageUrl(src: string, width: number): string {
  if (!Number.isInteger(width) || width <= 0) return src;
  try {
    const url = new URL(src);
    if (url.protocol !== "https:" || !url.hostname.endsWith(".storyblok.com") ||
        !url.pathname.startsWith("/f/") || url.pathname.includes("/m/") ||
        url.search || url.hash || url.username || url.password) return src;
    url.pathname = `${url.pathname.replace(/\/$/, "")}/m/${width}x0/filters:format(webp)`;
    return url.href;
  } catch {
    return src;
  }
}
