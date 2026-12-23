import type { ImageSource } from "@atlas-gourmand/ui";
import type { LabelEntry } from "../slices/journal";

/*
 * The image a label is shared as — 1080 × 1080, drawn on a canvas in the reader's language: a
 * ruled page of the journal, a handwritten line, the label (its striped placeholder until the
 * picture exists), its name, the journal's name — no reader's name, no date. It is saved as a PNG,
 * never uploaded anywhere.
 */

const SIZE = 1080;

/** A token's value, read from the page — the image uses the journal's inks. */
function token(name: string, fallback: string): string {
  const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return v || fallback;
}

const INK_TOKEN: Record<string, string> = {
  red: "--visa-red",
  blue: "--visa-blue",
  green: "--visa-green",
  purple: "--visa-purple",
  sepia: "--visa-sepia",
  teal: "--visa-teal",
  rust: "--visa-rust",
  black: "--visa-black",
  bordeaux: "--visa-bordeaux",
};

/** The label's picture, decoded; none when it has none or it can't be read (offline). */
async function loadPicture(picture?: ImageSource): Promise<HTMLImageElement | undefined> {
  if (!picture) return undefined;
  const image = new Image();
  image.src = typeof picture === "string" ? picture : picture.src;
  try {
    await image.decode();
    return image;
  } catch {
    return undefined;
  }
}

/** The striped label that stands in until its picture exists, centered on the origin. */
function drawPlaceholder(
  ctx: CanvasRenderingContext2D,
  shape: LabelEntry["shape"],
  w: number,
  h: number,
  { card, stripe, ink }: { card: string; stripe: string; ink: string },
) {
  const outline = (inset: number) => {
    ctx.beginPath();
    if (shape === "round" || shape === "oval")
      ctx.ellipse(0, 0, w / 2 - inset, h / 2 - inset, 0, 0, Math.PI * 2);
    else ctx.roundRect(-w / 2 + inset, -h / 2 + inset, w - 2 * inset, h - 2 * inset, 14);
  };
  outline(0);
  ctx.fillStyle = card;
  ctx.fill();
  ctx.save();
  ctx.clip();
  ctx.strokeStyle = stripe;
  ctx.lineWidth = 14;
  // Diagonal stripes over the whole label: they start far enough left to reach its lower corner.
  for (let x = -w / 2 - 2 * h; x < w / 2; x += 28) {
    ctx.beginPath();
    ctx.moveTo(x, -h);
    ctx.lineTo(x + h * 2, h);
    ctx.stroke();
  }
  ctx.restore();
  ctx.strokeStyle = ink;
  ctx.lineWidth = 10;
  outline(5);
  ctx.stroke();
  ctx.lineWidth = 3;
  outline(22);
  ctx.stroke();
}

/** Draws the label's share image and hands it to the browser to save. */
export async function saveLabelImage(
  label: Pick<LabelEntry, "shape" | "ink" | "picture">,
  words: { title: string; line: string; tagline: string },
  slug: string,
) {
  const canvas = document.createElement("canvas");
  canvas.width = SIZE;
  canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const [picture] = await Promise.all([loadPicture(label.picture), document.fonts?.ready]);
  const paper = token("--paper-1", "#f5eedd");
  const card = token("--paper-0", "#fcf9f1");
  const stripe = token("--paper-2", "#ece0c6");
  const rule = token("--line-soft", "#dccfae");
  const ink = token("--ink-900", "#2b2620");
  const muted = token("--ink-700", "#4c4335");
  const accent = token("--visa-red-text", "#a8432f");
  const labelInk = token(INK_TOKEN[label.ink] ?? "--visa-red", "#b0472f");
  // The journal's faces, as the tokens name them (with every script behind them)
  const display = token("--font-display", "Georgia, serif");
  const hand = token("--font-hand", "cursive");
  // The ruled page
  ctx.fillStyle = paper;
  ctx.fillRect(0, 0, SIZE, SIZE);
  ctx.strokeStyle = rule;
  ctx.lineWidth = 2;
  for (let y = 78; y < SIZE; y += 78) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(SIZE, y);
    ctx.stroke();
  }
  ctx.textAlign = "center";
  ctx.fillStyle = muted;
  ctx.font = `54px ${hand}`;
  ctx.fillText(words.line, SIZE / 2, 140);
  // The label, tilted like it was pasted
  const w = label.shape === "tall" ? 380 : label.shape === "round" ? 470 : 560;
  const h =
    label.shape === "round"
      ? w
      : label.shape === "oval"
        ? w / 1.45
        : label.shape === "rect"
          ? w / 1.5
          : w / 0.78;
  const cy = 520;
  ctx.save();
  ctx.translate(SIZE / 2, cy);
  ctx.rotate((-4 * Math.PI) / 180);
  if (picture) {
    // Cut out in its shape already: its paper alone casts the shadow, as on the page.
    ctx.shadowColor = "rgba(43, 38, 32, 0.18)";
    ctx.shadowBlur = 24;
    ctx.shadowOffsetY = 12;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(picture, -w / 2, -h / 2, w, h);
  } else drawPlaceholder(ctx, label.shape, w, h, { card, stripe, ink: labelInk });
  ctx.restore();
  // Its name, and the journal's
  ctx.fillStyle = ink;
  ctx.font = `600 84px ${display}`;
  ctx.fillText(words.title, SIZE / 2, Math.min(SIZE - 210, cy + h / 2 + 130));
  ctx.font = `600 40px ${display}`;
  ctx.fillText("Atlas Gourmand", SIZE / 2, SIZE - 96);
  ctx.fillStyle = accent;
  ctx.font = `34px ${hand}`;
  ctx.fillText(words.tagline, SIZE / 2, SIZE - 46);
  const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, "image/png"));
  if (!blob) return;
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `atlas-gourmand-${slug}.png`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
