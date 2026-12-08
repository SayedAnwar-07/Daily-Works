import DOMPurify from "dompurify";

const TAGS = ["p", "br", "strong", "b", "em", "i", "u", "s", "span", "ul", "ol", "li", "blockquote", "h2", "h3", "img"];

export function getNoteData(html = "") {
  const safe = DOMPurify.sanitize(html, {
    ALLOWED_TAGS: TAGS,
    ALLOWED_ATTR: ["src", "alt", "style"],
  });
  const document = new DOMParser().parseFromString(safe, "text/html");
  const images = [...document.body.querySelectorAll("img")];
  const cover = images[0]?.getAttribute("src") || null;
  const imageCount = images.length;
  images.forEach((image) => image.remove());
  const blocks = [...document.body.querySelectorAll("p, h2, h3, li, blockquote")];
  const lines = (blocks.length ? blocks.map((node) => node.textContent || "") : [document.body.textContent || ""])
    .map((line) => line.trim()).filter(Boolean);
  return {
    title: lines[0]?.slice(0, 90) || (imageCount ? "Image note" : "Untitled note"),
    excerpt: lines.slice(1).join(" ").slice(0, 220),
    cover,
    imageCount,
  };
}

export function getNoteStats(html = "") {
  const document = new DOMParser().parseFromString(html, "text/html");
  return {
    characters: Array.from((document.body.textContent || "").trim()).length,
    images: document.body.querySelectorAll("img").length,
  };
}
