import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import type { StoryblokRichTextNode } from "@storyblok/astro";
import { contactHref, imageProps, richTextContent } from "./storyblok-content";

describe("section content adapters", () => {
  it("omits empty optional rich text so it does not create an empty disclosure", () => {
    const empty = { type: "doc", content: [{ type: "paragraph" }] } as StoryblokRichTextNode;
    expect(richTextContent(empty)).toBe("");
    expect(richTextContent(undefined)).toBe("");
  });

  it("renders inline links and lists from CMS rich text on the server", () => {
    const body = {
      type: "doc", content: [{ type: "paragraph", content: [{
        type: "text", text: "online portal", marks: [{ type: "link", attrs: { href: "https://example.com/portal", linktype: "url" } }],
      }] }, { type: "bullet_list", content: [{ type: "list_item", content: [{ type: "paragraph", content: [{ type: "text", text: "Bring your letter" }] }] }] }],
    } as StoryblokRichTextNode;
    const html = renderToStaticMarkup(richTextContent(body));
    expect(html).toContain('href="https://example.com/portal"');
    expect(html).toContain(">online portal</a>");
    expect(html).toContain("<ul><li><p>Bring your letter</p></li></ul>");
  });

  it("retains asset alt text, caption and intrinsic dimensions", () => {
    expect(imageProps({ filename: "https://a.storyblok.com/f/123/765x393/photo.jpg", alt: "Practice team" }, "Team photo")).toEqual({
      src: "https://a.storyblok.com/f/123/765x393/photo.jpg", description: "Practice team", caption: "Team photo", width: 765, height: 393,
    });
    expect(imageProps({ filename: "" })).toBeUndefined();
    expect(imageProps({ filename: "https://a.storyblok.com/f/123/0x0/image.svg" })).not.toHaveProperty("width");
  });

  it("creates callable telephone and email links without changing their display values", () => {
    expect(contactHref("+44 20 7946 0000", "phone")).toBe("tel:+442079460000");
    expect(contactHref(" reception@example.com ", "email")).toBe("mailto:reception@example.com");
    expect(contactHref(undefined, "email")).toBe("");
  });
});
