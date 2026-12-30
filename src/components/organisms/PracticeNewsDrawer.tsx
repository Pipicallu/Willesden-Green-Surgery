import { useEffect, useState } from "react";
import { Dialog } from "radix-ui";
import { ArrowRight, ChevronLeft, X } from "lucide-react";
import NewsPreviewList from "@/components/molecules/NewsPreviewList";
import type { NewsPreview } from "@/lib/news";

export interface PracticeNewsDrawerProps {
  articles: NewsPreview[];
}

export default function PracticeNewsDrawer({ articles }: PracticeNewsDrawerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const pinnedArticles = articles.filter((article) => article.pinned).slice(0, 3);

  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 1280px)");
    const closeOnMobile = () => {
      if (!desktop.matches) setIsOpen(false);
    };

    desktop.addEventListener("change", closeOnMobile);
    return () => desktop.removeEventListener("change", closeOnMobile);
  }, []);

  return (
    <Dialog.Root open={isOpen} onOpenChange={setIsOpen}>
      <Dialog.Trigger asChild>
        <button
          type="button"
          className="fixed right-0 top-1/2 z-40 hidden min-h-14 -translate-y-1/2 items-center gap-3 rounded-l-lg border border-r-0 border-border bg-card px-4 py-3 font-semibold text-primary shadow-sm transition-colors hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring xl:inline-flex"
        >
          <span className="h-6 w-1 rounded-full bg-icon" aria-hidden="true" />
          <span>Practice news</span>
          <ChevronLeft className="size-5 text-icon" aria-hidden="true" />
        </button>
      </Dialog.Trigger>

      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[60] hidden bg-primary/35 backdrop-blur-sm data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:duration-200 data-[state=closed]:duration-200 motion-reduce:animate-none! xl:block" />
        <Dialog.Content
          aria-describedby={undefined}
          className="fixed inset-y-0 right-0 z-[70] hidden h-dvh w-full max-w-md flex-col rounded-l-lg bg-muted text-foreground shadow-xl outline-none data-[state=open]:animate-in data-[state=open]:slide-in-from-right data-[state=closed]:animate-out data-[state=closed]:slide-out-to-right data-[state=open]:duration-300 data-[state=closed]:duration-200 motion-reduce:animate-none! xl:flex"
        >
          <div className="flex shrink-0 items-center justify-between gap-4 px-6 py-6 sm:px-8">
            <Dialog.Title className="text-subsection tracking-subsection">Practice news</Dialog.Title>
            <Dialog.Close asChild>
              <button
                type="button"
                aria-label="Close practice news"
                className="flex size-11 shrink-0 items-center justify-center rounded-full bg-accent text-icon transition-colors hover:bg-icon-background/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                <X className="size-5" aria-hidden="true" />
              </button>
            </Dialog.Close>
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-6 pb-8 sm:px-8">
            {pinnedArticles.length > 0 ? (
              <NewsPreviewList articles={pinnedArticles} onNavigate={() => setIsOpen(false)} />
            ) : (
              <p className="rounded-lg bg-card p-5 text-primary/80">Practice updates will appear here.</p>
            )}
            <a
              href="/news"
              onClick={() => setIsOpen(false)}
              className="mt-6 inline-flex min-h-12 items-center gap-3 rounded-sm font-semibold text-link underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
            >
              <span>All practice news</span>
              <ArrowRight className="size-5 shrink-0" aria-hidden="true" />
            </a>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
