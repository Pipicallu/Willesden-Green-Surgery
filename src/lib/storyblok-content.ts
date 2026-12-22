import { createElement } from "react";
import { icons, type LucideIcon } from "lucide-react";
import {
  renderRichText,
  storyblokEditable,
  type SbBlokData,
  type StoryblokRichTextNode,
} from "@storyblok/astro";

export interface StoryblokLink {
  linktype?: "url" | "story" | "asset" | "email";
  url?: string;
  cached_url?: string;
  anchor?: string;
  story?: { full_slug: string };
}

export interface ActionBlok extends SbBlokData {
  label: string;
  link: StoryblokLink;
}

export interface StoryblokAsset {
  filename?: string;
  alt?: string;
}

export function imageProps(image?: StoryblokAsset, caption?: string) {
  const dimensions = image?.filename?.match(/\/(\d+)x(\d+)\//);
  const width = Number(dimensions?.[1]);
  const height = Number(dimensions?.[2]);
  return image?.filename
    ? {
        src: image.filename, description: image.alt || "", caption,
        ...(width > 0 && height > 0 ? { width, height } : {}),
      }
    : undefined;
}

export function contactHref(value: string = "", kind: "email" | "phone") {
  if (!value.trim()) return "";
  return kind === "phone"
    ? `tel:${value.replace(/[^\d+]/g, "")}`
    : `mailto:${value.trim()}`;
}

export function linkHref(link?: StoryblokLink) {
  if (!link) return "";
  const destination = link.url || link.cached_url || "";
  if (link.linktype === "email") return `mailto:${destination}`;
  if (link.linktype === "story") {
    const slug = link.story?.full_slug || link.cached_url || "";
    return `/${slug.replace(/^\/+/, "")}${link.anchor ? `#${link.anchor}` : ""}`;
  }
  return destination;
}

export function actionProps(actions?: ActionBlok[]) {
  const action = actions?.[0];
  const link = linkHref(action?.link);
  return action?.label && link
    ? { label: action.label, link, editorAttributes: storyblokEditable(action) }
    : undefined;
}

export function richTextContent(value?: StoryblokRichTextNode | string) {
  if (!value || typeof value === "string") return value || "";
  // Storyblok can store an untouched optional field as an empty paragraph.
  const hasContent = (node: StoryblokRichTextNode): boolean =>
    Boolean(node.text?.trim()) || ["image", "blok", "horizontal_rule"].includes(node.type) ||
    Boolean(node.content?.some(hasContent));
  if (!hasContent(value)) return "";
  return createElement("div", {
    dangerouslySetInnerHTML: { __html: renderRichText(value) || "" },
  });
}

// Resolved during Astro rendering. The registry is never sent to the browser.
export function lucideIcon(name?: string): LucideIcon | undefined {
  return name && Object.hasOwn(icons, name)
    ? icons[name as keyof typeof icons]
    : undefined;
}
