import { Newspaper } from "lucide-react";
import type { NewsPreview } from "@/lib/news";
import { newsImageUrl } from "@/lib/news-image";

export interface NewsPreviewListProps {
  articles: NewsPreview[];
  onNavigate?: () => void;
}

function publishedDate(value?: string) {
  if (!value) return undefined;
  const date = new Date(value);
  return Number.isFinite(date.getTime())
    ? new Intl.DateTimeFormat("en-GB", {
        day: "numeric", month: "short", year: "numeric", timeZone: "Europe/London",
      }).format(date)
    : undefined;
}

export default function NewsPreviewList({ articles, onNavigate }: NewsPreviewListProps) {
  return (
    <ul className="space-y-3">
      {articles.map((article) => {
        const date = publishedDate(article.publishedAt);

        return (
          <li key={article.id} className="min-w-0">
            <a
              href={article.href}
              onClick={onNavigate}
              className="group flex min-w-0 items-start gap-3 rounded-lg border border-border bg-card p-3 text-foreground transition-colors hover:bg-accent/40 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
            >
              {article.image ? (
                <img
                  src={newsImageUrl(article.image.src, 144)}
                  alt=""
                  width="72"
                  height="72"
                  loading="lazy"
                  decoding="async"
                  className="size-18 shrink-0 rounded-lg object-cover"
                />
              ) : (
                <span className="flex size-18 shrink-0 items-center justify-center rounded-lg bg-accent" aria-hidden="true">
                  <Newspaper className="size-7 text-icon" strokeWidth={1.5} />
                </span>
              )}
              <span className="flex min-w-0 flex-1 flex-col gap-1">
                {date && <time dateTime={article.publishedAt} className="text-subtle font-normal text-primary/80">{date}</time>}
                <span className="line-clamp-3 text-base font-semibold leading-snug [overflow-wrap:anywhere] group-hover:text-link">{article.title}</span>
              </span>
            </a>
          </li>
        );
      })}
    </ul>
  );
}
