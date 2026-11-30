export function formatDate(date: string | null): string {
  if (!date) return "";
  return new Date(date).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" });
}

export function slugify(title: string): string {
  return title.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80);
}

export function toParagraphs(body: string): string[] {
  return body.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
}

export type BodyBlock =
  | { type: "paragraph"; text: string }
  | { type: "image"; alt: string; url: string }
  | { type: "video"; alt: string; url: string };

const IMAGE_RE = /^!\[([^\]]*)\]\(([^)\s]+)\)$/;
const VIDEO_RE = /^\[video(?::([^\]]*))?\]\(([^)\s]+)\)$/;

export function parseBodyBlocks(body: string): BodyBlock[] {
  return toParagraphs(body).map((chunk) => {
    const img = chunk.match(IMAGE_RE);
    if (img?.[2]) return { type: "image", alt: (img[1] ?? "").trim(), url: img[2] };
    const vid = chunk.match(VIDEO_RE);
    if (vid?.[2]) return { type: "video", alt: (vid[1] ?? "").trim(), url: vid[2] };
    return { type: "paragraph", text: chunk };
  });
}
