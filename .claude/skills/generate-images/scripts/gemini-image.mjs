#!/usr/bin/env node
/* global document, Image, createImageBitmap */
/*
 * Atlas Gourmand's image bench: generates an image with Gemini, retouches it, lays versions side by
 * side on a contact sheet, and finalizes the one kept into the repo's assets (resized, encoded,
 * keyed out for a luggage label). No dependency beyond Node ≥ 20 and the Playwright Chromium the
 * stories' tests already install — the canvas does the image work.
 *
 *   node .claude/skills/generate-images/scripts/gemini-image.mjs <command> [options]
 *
 *   models                       list the image models the key can call
 *   generate --kind K --id ID --prompt FILE [--n N] [--ref FILE]... [--object FILE]...
 *            [--from LETTER] [--number N] [--shape S] [--aspect R] [--size 1K|2K|4K] [--model M]
 *            [--chroma green|magenta] [--dry-run]
 *                                one image into .image-work/<kind>/<id>/ (A, then B, C… for the next
 *                                ones) — four variants for an anchor's first round; `--from` retouches
 *                                a version. `--ref` is a style reference (the series' anchor),
 *                                `--object` an image of the real object (the species, the utensil,
 *                                the dish as served): the prompt then says which image is which. A
 *                                plate prints its sheet's number (`record.number` in
 *                                ingredients.ts, or `--number`). sheet.png puts the new version beside
 *                                the one before it, or a first image beside its object references.
 *                                Without GEMINI_API_KEY, writes manual.md (the prompt to paste)
 *                                instead
 *   sheet --kind K --id ID [--letters A,C] [--objects]
 *                                (re)draw sheet.png from the versions in the work folder (all of them,
 *                                or those named), after its object references (object-1.jpg…) with
 *                                --objects
 *   sheet --kind K --ids ID[:LETTER],…
 *                                a batch's sheet: each id's latest version (or the one named), under
 *                                its id, into .image-work/<kind>/sheet.png
 *   finalize --kind K --id ID --pick LETTER [--shape S] [--family F] [--to PATH]
 *                                the version kept, into the assets; prints { path, width, height };
 *                                `--family` names the series of an `anchor-label`
 *                                (anchors/label-<family>.jpg)
 *
 * Kinds: dish (the dish's ink-and-wash sketch), postcard, plate, utensil, gesture, label, anchor-<kind> (an anchor is the series'
 * reference image, finalized into the skill's anchors/ folder).
 */
import * as http from "node:http";
import { createRequire } from "node:module";
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, extname, join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

// In a cloud session the key is a network secret, added by the session's proxy to each request:
// fetch() ignores HTTPS_PROXY unless told to (NODE_USE_ENV_PROXY=1 at start, or this, Node ≥ 24.5).
if ((process.env.HTTPS_PROXY || process.env.https_proxy) && http.setGlobalProxyFromEnv)
  http.setGlobalProxyFromEnv();

const SKILL = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const ROOT = resolve(SKILL, "../../..");
/** The content's pictures are @atlas-gourmand/site's. */
const ASSETS = "packages/site/src/assets";
const WORK = join(ROOT, ".image-work");
/** A path from the repo's root, with forward slashes whatever the system. */
const rel = (f) => relative(ROOT, f).split(sep).join("/");

/** Four times cheaper than `gemini-3-pro-image`, and as good on every series (SKILL.md). */
const DEFAULT_MODEL = process.env.GEMINI_IMAGE_MODEL || "gemini-nano-banana-3";
/** About 1200 px on the long side: more than any page draws a picture at. */
const DEFAULT_SIZE = "1K";
const API = "https://generativelanguage.googleapis.com";
/** What one request takes at most: the version retouched, the style and the object references. */
const MAX_IMAGES = 14;
/** The ingredient sheets, whose catalog number a plate prints. */
const INGREDIENT_SHEETS = "packages/site/src/content/encyclopedia/ingredients.ts";

/**
 * Each kind's frame, file and home. `long` is the finished file's long side, in px, at most; `variants` the
 * smaller widths written beside it for `srcset` (`<id>-<width>.<ext>`).
 */
const KINDS = {
  // Drawn on the page itself: its paper is brought to the page's (`--surface-page`, `--paper-1`).
  dish: {
    aspect: "3:2",
    format: "jpeg",
    long: 1600,
    dir: `${ASSETS}/sketches/dishes`,
    paper: [0xf5, 0xee, 0xdd],
  },
  postcard: { aspect: "16:9", format: "jpeg", long: 1600, dir: `${ASSETS}/photos/places` },
  plate: { aspect: "2:3", format: "jpeg", long: 1600, dir: `${ASSETS}/drawings` },
  utensil: { aspect: "1:1", format: "jpeg", long: 1600, dir: `${ASSETS}/sketches` },
  gesture: { aspect: "1:1", format: "jpeg", long: 1600, dir: `${ASSETS}/sketches/gestures` },
  // Cut out: WebP keeps the transparency at a tenth of a PNG's weight. Shown 240 px wide at most
  // (560 in the image it is shared as).
  label: {
    aspect: "1:1",
    format: "webp",
    long: 800,
    variants: [240, 480],
    dir: `${ASSETS}/labels`,
    keyed: true,
  },
};

/** A finished file's extension, by its format. */
const EXTENSIONS = { jpeg: ".jpg", png: ".png", webp: ".webp" };

/** The luggage labels' series (`LABEL_FAMILIES`), each with a style and an anchor of its own. */
const LABEL_FAMILIES = ["cook", "gesture", "explore", "shop"];

/** A luggage label's cut (`LuggageLabel.module.css`): the ratio asked of Gemini, the one delivered. */
const SHAPES = {
  round: { aspect: "1:1", ratio: 1 },
  oval: { aspect: "3:2", ratio: 1.45 },
  rect: { aspect: "3:2", ratio: 1.5 },
  tall: { aspect: "4:5", ratio: 0.78 },
};

const CHROMA = {
  green: { hex: "#00FF00", words: "pure chroma-key green (#00FF00)" },
  magenta: { hex: "#FF00FF", words: "pure chroma-key magenta (#FF00FF)" },
};

/* ===== Arguments ========================================================== */

function parseArgs(argv) {
  const [command, ...rest] = argv;
  const opts = { ref: [], object: [] };
  for (let i = 0; i < rest.length; i++) {
    const a = rest[i];
    if (!a.startsWith("--")) fail(`Unexpected argument « ${a} »`);
    const key = a.slice(2);
    if (key === "dry-run" || key === "objects") {
      opts[key === "dry-run" ? "dryRun" : "objects"] = true;
      continue;
    }
    const value = rest[++i];
    if (value === undefined) fail(`--${key} needs a value`);
    if (key === "ref" || key === "object") opts[key].push(value);
    else opts[key] = value;
  }
  return { command, opts };
}

function fail(message, code = 1) {
  console.error(`gemini-image: ${message}`);
  process.exit(code);
}

/** The kind's settings, an anchor taking its series' frame; a label's shape unless only drawn. */
function kindOf(opts, { shapeless = false } = {}) {
  const name = opts.kind;
  if (!name) fail("--kind is required");
  const anchor = name.startsWith("anchor-");
  const base = KINDS[anchor ? name.slice(7) : name];
  if (!base) fail(`Unknown kind « ${name} » (${Object.keys(KINDS).join(", ")}, anchor-<kind>)`);
  // An anchor is only a reference: no smaller widths.
  const kind = { variants: [480, 800, 1200], ...base, name, anchor };
  if (anchor) {
    kind.dir = rel(join(SKILL, "anchors"));
    kind.variants = [];
  }
  if (kind.keyed && !shapeless) {
    const shape = SHAPES[opts.shape];
    if (!shape) fail(`A label needs --shape (${Object.keys(SHAPES).join(", ")})`);
    kind.aspect = shape.aspect;
    kind.ratio = shape.ratio;
  }
  return kind;
}

function workDir(opts, id = opts.id) {
  if (!id) fail("--id is required");
  if (!/^[a-z0-9-]+$/.test(id)) fail("--id must be the English kebab-case id (pho-bo, star-anise)");
  return join(WORK, opts.kind, id);
}

const LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const IMAGE_EXT = /\.(png|jpe?g|webp)$/i;

/** The object references saved in a work folder (`object-1.jpg`…), in their order. */
function objectFiles(dir) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir)
    .filter((f) => /^object-\d+\.(png|jpe?g|webp)$/i.test(f))
    .sort((a, b) => parseInt(a.slice(7), 10) - parseInt(b.slice(7), 10))
    .map((f) => join(dir, f));
}

/** The versions already in a work folder, by letter. */
function versions(dir) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir)
    .filter((f) => IMAGE_EXT.test(f) && /^[A-Z]\./.test(f))
    .sort()
    .map((f) => ({ letter: f[0], file: join(dir, f) }));
}

const MIME = {
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
};
const EXT = { "image/png": ".png", "image/jpeg": ".jpg", "image/webp": ".webp" };

function inline(file) {
  const mime = MIME[extname(file).toLowerCase()];
  if (!mime) fail(`Not an image: ${file}`);
  return { inlineData: { mimeType: mime, data: readFileSync(file).toString("base64") } };
}

/* ===== Gemini ============================================================== */

function apiKey() {
  return process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY;
}

async function call(path, init = {}) {
  const key = apiKey();
  for (const version of ["v1", "v1beta"]) {
    for (let attempt = 0; attempt < 4; attempt++) {
      const res = await fetch(`${API}/${version}/${path}`, {
        ...init,
        headers: { "x-goog-api-key": key, "Content-Type": "application/json", ...init.headers },
      });
      if (res.status === 404 && version === "v1") break; // try v1beta
      if (res.status === 429 || res.status >= 500) {
        await new Promise((r) => setTimeout(r, 2000 * 2 ** attempt));
        continue;
      }
      const body = await res.json().catch(() => ({}));
      if (!res.ok) fail(`Gemini ${res.status}: ${body.error?.message ?? res.statusText}`);
      return body;
    }
  }
  fail(`Gemini: ${path} not found on v1 nor v1beta`);
}

async function listModels() {
  if (!apiKey()) fail("GEMINI_API_KEY is not set");
  const out = [];
  let pageToken = "";
  do {
    const body = await call(`models?pageSize=200${pageToken ? `&pageToken=${pageToken}` : ""}`);
    out.push(...(body.models ?? []));
    pageToken = body.nextPageToken ?? "";
  } while (pageToken);
  const images = out.filter((m) => /image|imagen|banana/i.test(m.name));
  for (const m of images) console.log(`${m.name.replace(/^models\//, "")}\t${m.displayName ?? ""}`);
  console.log(`\nDefault: ${DEFAULT_MODEL} (override with --model or GEMINI_IMAGE_MODEL)`);
}

/** One request, one image: the last non-thought image part. */
async function generateOne(model, parts, kind, size) {
  const body = await call(`models/${model}:generateContent`, {
    method: "POST",
    body: JSON.stringify({
      contents: [{ role: "user", parts }],
      generationConfig: {
        responseModalities: ["TEXT", "IMAGE"],
        imageConfig: { aspectRatio: kind.aspect, ...(size ? { imageSize: size } : {}) },
      },
    }),
  });
  const candidate = body.candidates?.[0];
  const images = (candidate?.content?.parts ?? []).filter((p) => p.inlineData && !p.thought);
  const image = images.at(-1)?.inlineData;
  if (!image) {
    const said = (candidate?.content?.parts ?? [])
      .map((p) => p.text)
      .filter(Boolean)
      .join(" ");
    const why = candidate?.finishReason ?? body.promptFeedback?.blockReason ?? "no image";
    return { error: `${why}${said ? ` — « ${said.slice(0, 300)} »` : ""}` };
  }
  return { mime: image.mimeType, data: Buffer.from(image.data, "base64") };
}

/** The words a keyed label always ends with: the flat ground the finalizer takes out. */
function chromaClause(chroma) {
  return (
    `\n\nBackground: the label stands alone, centered, on a perfectly flat, uniform ${CHROMA[chroma].words} ` +
    "background filling the whole frame — no shadow, no gradient, no texture, no vignette, no other " +
    "object. That color appears nowhere on the label itself. The label's outline is crisp."
  );
}

/**
 * The number a plate prints, « Pl. N »: its ingredient sheet's catalog number (`record.number`,
 * « 031 » → 31), so that no two plates share one and the plate agrees with its card. A sheet entry
 * opens on `ref` at four spaces; whatever is indented deeper belongs to it.
 */
function plateNumber(opts) {
  if (opts.number) {
    if (!/^\d+$/.test(opts.number)) fail("--number is the sheet's catalog number (031, 32…)");
    return String(Number(opts.number));
  }
  const file = join(ROOT, INGREDIENT_SHEETS);
  const source = readFileSync(file, "utf8");
  const at = source.indexOf(`\n    ref: "${opts.id}",`);
  if (at < 0)
    fail(
      `No ingredient sheet « ${opts.id} » in ${INGREDIENT_SHEETS}: write it first, or pass --number`,
    );
  const next = source.indexOf('\n    ref: "', at + 1);
  const entry = source.slice(at, next < 0 ? undefined : next);
  const found = entry.match(/record:\s*\{\s*number:\s*"(\d+)"/);
  if (!found) fail(`The sheet « ${opts.id} » has no record.number: give it one, or pass --number`);
  return String(Number(found[1]));
}

/** The sentence that fixes a plate's number: the anchor's own is printed otherwise. */
function plateClause(number) {
  return (
    `\n\nThe plate number printed in the top right corner is Pl. ${number}, exactly — ` +
    "never the number printed on a reference image."
  );
}

/**
 * Which attached image is which, once an object reference comes with the style references: the
 * version retouched, the series' anchor (its manner, never its subject), then the real object (its
 * shapes, never its photograph).
 */
function rolesClause(retouch, styles, objects) {
  let next = 1;
  const span = (count) => {
    const first = next;
    next += count;
    return count === 1 ? `Image ${first}` : `Images ${first} to ${first + count - 1}`;
  };
  const one = (count, single, plural) => (count === 1 ? single : plural);
  const said = [];
  if (retouch)
    said.push(`${span(1)} is the version to retouch: change only what this prompt asks.`);
  if (styles)
    said.push(
      `${span(styles)} ${one(styles, "sets", "set")} the series' style: match ${one(styles, "its", "their")} ` +
        `manner, line, paper and palette, never ${one(styles, "its", "their")} subject.`,
    );
  said.push(
    `${span(objects)} ${one(objects, "shows", "show")} the real subject: draw it true to ` +
      `${one(objects, "it", "them")} — its shape, proportions, parts, texture and colors — in the ` +
      `series' style; never copy ${one(objects, "its", "their")} photographic look, framing, ` +
      `background, light or composition, and add nothing ${one(objects, "it shows", "they show")} ` +
      "that this prompt doesn't ask for.",
  );
  return `\n\nThe images attached, in order: ${said.join(" ")}`;
}

async function generate(opts) {
  const kind = kindOf(opts);
  const dir = workDir(opts);
  if (!opts.prompt) fail("--prompt FILE is required (the full prompt, written by the skill)");
  const prompt = readFileSync(resolve(opts.prompt), "utf8").trim();
  // Before anything is written: a plate without its sheet's number isn't drawn.
  const number = kind.name === "plate" ? plateNumber(opts) : undefined;
  const chroma = opts.chroma ?? "green";
  if (kind.keyed && !CHROMA[chroma]) fail("--chroma is green or magenta");
  if (opts.aspect) kind.aspect = opts.aspect;
  // One image: the series is calibrated, so a first image is retouched rather than drawn four times.
  // An anchor's first round still compares four directions; its retouches are one image too.
  const n = Math.max(1, Math.min(8, Number(opts.n ?? (kind.anchor && !opts.from ? 4 : 1))));
  const size = opts.size ?? DEFAULT_SIZE;
  const model = opts.model ?? DEFAULT_MODEL;
  mkdirSync(dir, { recursive: true });

  const existing = versions(dir);
  const from = opts.from && existing.find((v) => v.letter === opts.from.toUpperCase());
  if (opts.from && !from) fail(`No version ${opts.from} in ${rel(dir)}`);
  const refs = opts.ref.map((f) => resolve(f));
  for (const f of refs) if (!existsSync(f)) fail(`Reference not found: ${f}`);
  const objects = opts.object.map((f) => resolve(f));
  for (const f of objects) if (!existsSync(f)) fail(`Object reference not found: ${f}`);
  const text =
    prompt +
    (number ? plateClause(number) : "") +
    (objects.length ? rolesClause(!!from, refs.length, objects.length) : "") +
    (kind.keyed ? chromaClause(chroma) : "");
  // The image to retouch first, then the style references, then the objects, then the words.
  const files = [...(from ? [from.file] : []), ...refs, ...objects];
  if (files.length > MAX_IMAGES)
    fail(
      `${files.length} images: Gemini takes ${MAX_IMAGES} at most (retouched, --ref and --object)`,
    );
  const start = existing.length ? LETTERS.indexOf(existing.at(-1).letter) + 1 : 0;
  const letters = [...LETTERS.slice(start, start + n)];
  if (letters.length < n) fail(`No letter left in ${rel(dir)}: finalize, or clear the folder`);
  // What the new version is compared with: the one it retouches, else the latest before it.
  const before = from ?? existing.at(-1);
  const compared = (made) => [...(before ? [before.letter] : []), ...made];
  // A first image is shown beside the object it was drawn from; a retouch, beside the one before.
  const withObjects = !before && objects.length > 0;
  writeFileSync(
    join(dir, `prompt-${letters[0]}.txt`),
    `${text}\n\n---\nmodel: ${model}\naspect: ${kind.aspect}\nsize: ${size}\n` +
      `inputs: ${files.map((f) => rel(f)).join(", ") || "none"}\n`,
  );

  if (opts.dryRun || !apiKey()) {
    const manual = join(dir, "manual.md");
    writeFileSync(
      manual,
      [
        `# ${opts.kind} — ${opts.id}`,
        "",
        "No GEMINI_API_KEY: generate by hand in the Gemini app (gemini.google.com, image model) or AI Studio.",
        "",
        `1. Attach, in this order: ${files.map((f) => `\`${rel(f)}\``).join(", ") || "nothing"}.`,
        `2. Ask for aspect ratio ${kind.aspect}, at ${size}.`,
        `3. Paste the prompt below; generate ${n === 1 ? "once" : `${n} times`}.`,
        `4. Save ${n === 1 ? "the result" : "the results"} in \`${rel(dir)}\` as ${letters.map((l) => `\`${l}.png\``).join(", ")}, then tell Claude.`,
        "",
        "```text",
        text,
        "```",
        "",
      ].join("\n"),
    );
    const sheet =
      compared(letters).length > 1 || withObjects ? compared(letters).join(",") : undefined;
    console.log(
      JSON.stringify({
        manual: rel(manual),
        letters,
        sheetLetters: sheet,
        sheetObjects: withObjects || undefined,
        plateNumber: number,
        dryRun: !!opts.dryRun,
      }),
    );
    process.exit(opts.dryRun ? 0 : 3);
  }

  const parts = [...files.map(inline), { text }];
  const results = [];
  for (let i = 0; i < letters.length; i += 2) {
    const batch = letters.slice(i, i + 2);
    const got = await Promise.all(batch.map(() => generateOne(model, parts, kind, size)));
    got.forEach((g, k) => results.push({ letter: batch[k], ...g }));
  }
  for (const r of results) {
    if (r.error) continue;
    r.file = join(dir, `${r.letter}${EXT[r.mime] ?? ".png"}`);
    writeFileSync(r.file, r.data);
  }
  const made = results.filter((r) => r.file);
  const shown = compared(made.map((r) => r.letter));
  const sheet =
    withObjects && made.length
      ? await drawGrid(
          `${kind.name} — ${opts.id}`,
          [...objectItems(objects), ...made.map((r) => ({ label: r.letter, file: r.file }))],
          kind,
          join(dir, "sheet.png"),
        )
      : shown.length > 1
        ? await drawSheet(dir, kind, shown)
        : undefined;
  console.log(
    JSON.stringify(
      {
        model,
        plateNumber: number,
        made: made.map((r) => rel(r.file)),
        failed: results.filter((r) => r.error).map((r) => ({ letter: r.letter, error: r.error })),
        sheet: sheet && rel(sheet),
      },
      null,
      2,
    ),
  );
  if (!made.length) process.exit(1);
}

/* ===== The canvas ========================================================== */

async function withPage(fn) {
  let chromium;
  try {
    const require = createRequire(join(ROOT, "apps/storybook/package.json"));
    ({ chromium } = require("playwright"));
  } catch {
    fail("Playwright not found — run pnpm install at the repo root");
  }
  let browser;
  try {
    const executablePath = process.env.CHROMIUM_PATH;
    browser = await chromium.launch(executablePath ? { executablePath } : {});
  } catch {
    fail(
      "No Chromium — run: pnpm --filter atlas-gourmand-storybook exec playwright install chromium " +
        "(or name another one in CHROMIUM_PATH)",
    );
  }
  try {
    const page = await browser.newPage();
    return await fn(page);
  } finally {
    await browser.close();
  }
}

const dataUrl = (file) =>
  `data:${MIME[extname(file).toLowerCase()]};base64,${readFileSync(file).toString("base64")}`;

/** Object references on a sheet, each under « object N ». */
const objectItems = (files) => files.map((file, k) => ({ label: `object ${k + 1}`, file }));

/**
 * One image's versions side by side, each under its letter: all of them, or the letters given —
 * after the object references saved in its folder, with `withObjects`.
 */
async function drawSheet(dir, kind, letters, withObjects = false) {
  const all = versions(dir);
  if (!all.length) fail(`No version in ${rel(dir)}`);
  const list = letters
    ? letters.map(
        (l) =>
          all.find((v) => v.letter === l.toUpperCase()) ?? fail(`No version ${l} in ${rel(dir)}`),
      )
    : all;
  return drawGrid(
    `${kind.name} — ${dir.split(/[\\/]/).at(-1)}`,
    [
      ...(withObjects ? objectItems(objectFiles(dir)) : []),
      ...list.map((v) => ({ label: v.letter, file: v.file })),
    ],
    kind,
    join(dir, "sheet.png"),
  );
}

/** A batch's sheet: each id's latest version, or the one named (`pho-bo:C`), under its id. */
async function drawBatchSheet(opts, kind) {
  const items = opts.ids.split(",").map((entry) => {
    const [id, letter] = entry.trim().split(":");
    const dir = workDir(opts, id);
    const all = versions(dir);
    const v = letter ? all.find((x) => x.letter === letter.toUpperCase()) : all.at(-1);
    if (!v) fail(`No version ${letter ?? ""} in ${rel(dir)}`);
    return { label: `${id} · ${v.letter}`, file: v.file };
  });
  return drawGrid(
    `${kind.name} — ${items.length} images`,
    items,
    kind,
    join(WORK, opts.kind, "sheet.png"),
  );
}

/** Images side by side, each under its label, on the journal's paper. */
async function drawGrid(title, list, kind, out) {
  const cols = list.length <= 2 ? list.length : list.length <= 4 ? 2 : 3;
  const checker = kind.keyed
    ? "background: repeating-conic-gradient(#e9e2d0 0 25%, #f6f1e4 0 50%) 0 0 / 24px 24px;"
    : "";
  const html = `<!doctype html><meta charset="utf-8"><style>
    body { margin: 0; padding: 24px; background: #f3ecdc; font: 600 28px/1 Georgia, serif; color: #3b2f22; }
    h1 { font-size: 20px; margin: 0 0 16px; font-weight: 600; }
    .grid { display: grid; grid-template-columns: repeat(${cols}, 1fr); gap: 20px; }
    figure { margin: 0; background: #fbf7ee; padding: 12px; border: 1px solid #d8ccb4; }
    .frame { ${checker} display: grid; place-items: center; }
    img { display: block; width: 100%; height: auto; }
    figcaption { margin-top: 10px; display: flex; justify-content: space-between; align-items: baseline; }
    small { font: 400 14px/1 system-ui, sans-serif; color: #6b5a45; }
  </style><h1>${title}</h1><div class="grid">${list
    .map(
      (v) =>
        `<figure><div class="frame"><img src="${dataUrl(v.file)}"></div><figcaption>${v.label}<small></small></figcaption></figure>`,
    )
    .join("")}</div>`;
  await withPage(async (page) => {
    await page.setViewportSize({ width: 1600, height: 200 });
    await page.setContent(html, { waitUntil: "load" });
    await page.evaluate(() => {
      for (const fig of document.querySelectorAll("figure")) {
        const img = fig.querySelector("img");
        fig.querySelector("small").textContent = `${img.naturalWidth} × ${img.naturalHeight}`;
      }
    });
    await page.screenshot({ path: out, fullPage: true });
  });
  return out;
}

/**
 * The pick, made into the asset: keyed out and trimmed to its shape's ratio for a label, then
 * resized to the kind's long side and encoded. Runs in the page: the canvas is the image library.
 */
async function finalize(opts) {
  const kind = kindOf(opts);
  const dir = workDir(opts);
  if (!opts.pick) fail("--pick LETTER is required");
  const pick = versions(dir).find((v) => v.letter === opts.pick.toUpperCase());
  if (!pick) fail(`No version ${opts.pick} in ${rel(dir)}`);
  // A label's anchor stays on its flat ground, as Gemini must draw the next one: never cut out.
  const labelAnchor = kind.anchor && kind.keyed;
  if (labelAnchor) {
    if (!LABEL_FAMILIES.includes(opts.family))
      fail(`A label's anchor needs --family (${LABEL_FAMILIES.join(", ")})`);
    kind.keyed = false;
    kind.format = "jpeg";
    kind.long = 1200;
  }
  const series = labelAnchor ? `label-${opts.family}` : kind.name.slice(7);
  const file = `${kind.anchor ? series : opts.id}${EXTENSIONS[kind.format]}`;
  const to = resolve(ROOT, opts.to ?? join(kind.dir, file));

  const result = await withPage((page) =>
    page.evaluate(
      async ({ src, kind }) => {
        const img = new Image();
        img.src = src;
        await img.decode();
        let canvas = document.createElement("canvas");
        canvas.width = img.naturalWidth;
        canvas.height = img.naturalHeight;
        let ctx = canvas.getContext("2d", { willReadFrequently: true });
        ctx.drawImage(img, 0, 0);

        if (kind.keyed) {
          const { width: w, height: h } = canvas;
          const px = ctx.getImageData(0, 0, w, h);
          const d = px.data;
          // The ground's color, as Gemini actually painted it: the median of the border.
          const border = [];
          for (let x = 0; x < w; x += 4) border.push((x + 0) * 4, ((h - 1) * w + x) * 4);
          for (let y = 0; y < h; y += 4) border.push(y * w * 4, (y * w + w - 1) * 4);
          const median = (k) =>
            border.map((i) => d[i + k]).sort((a, b) => a - b)[border.length >> 1];
          const bg = [median(0), median(1), median(2)];
          // Three zones: the ground (near its color), a band of R px along it — the anti-aliased
          // edge, a blend of the label and the ground — and the label's core beyond. A band pixel
          // takes the color of the nearest core pixel, and its alpha is how far it went from the
          // ground toward that color (a projection, so a cream edge and a charcoal edge both lose
          // their tinge). Only the band is touched: the label's own inks stay whole.
          const near = 70;
          const far = 140;
          const R = 3;
          const n = w * h;
          const dist = new Float32Array(n);
          const clear = new Uint8Array(n);
          for (let p = 0; p < n; p++) {
            const i = p * 4;
            dist[p] = Math.hypot(d[i] - bg[0], d[i + 1] - bg[1], d[i + 2] - bg[2]);
            clear[p] = dist[p] <= near ? 1 : 0;
          }
          // Gemini may still paint the label's shadow on the ground: the ground's own color,
          // darker. It is cleared too, but only where it touches the ground — a dark green or a
          // violet inside the label is ink.
          const bb = bg[0] * bg[0] + bg[1] * bg[1] + bg[2] * bg[2] || 1;
          const shaded = (p) => {
            const i = p * 4;
            const k = (d[i] * bg[0] + d[i + 1] * bg[1] + d[i + 2] * bg[2]) / bb;
            const off = Math.hypot(d[i] - k * bg[0], d[i + 1] - k * bg[1], d[i + 2] - k * bg[2]);
            return k > 0.3 && k < 1 && off < 55;
          };
          const queue = [];
          for (let p = 0; p < n; p++) if (clear[p]) queue.push(p);
          while (queue.length) {
            const p = queue.pop();
            const x = p % w;
            for (const q of [x ? p - 1 : -1, x < w - 1 ? p + 1 : -1, p - w, p + w])
              if (q >= 0 && q < n && !clear[q] && shaded(q)) {
                clear[q] = 1;
                queue.push(q);
              }
          }
          /** The label's pixels within `r` px of the ground. */
          const along = (r) => {
            const rows = new Uint8Array(n);
            for (let y = 0; y < h; y++)
              for (let x = 0; x < w; x++) {
                let hit = 0;
                for (let k = Math.max(0, x - r); k <= Math.min(w - 1, x + r) && !hit; k++)
                  hit = clear[y * w + k];
                rows[y * w + x] = hit;
              }
            const out = new Uint8Array(n);
            for (let y = 0; y < h; y++)
              for (let x = 0; x < w; x++) {
                const p = y * w + x;
                if (clear[p]) continue;
                let hit = 0;
                for (let k = Math.max(0, y - r); k <= Math.min(h - 1, y + r) && !hit; k++)
                  hit = rows[k * w + x];
                out[p] = hit;
              }
            return out;
          };
          const band = along(R);
          const greenGround = bg[1] > bg[0] && bg[1] > bg[2];
          // The ground's tinge on the paper runs deeper than the band: along the rim, a pixel
          // tinted with it takes the nearest clean pixel's color, as the band does.
          const rim = 16;
          const tinged = along(rim);
          for (let p = 0; p < n; p++) {
            if (!tinged[p]) continue;
            const i = p * 4;
            const spill = greenGround
              ? d[i + 1] - Math.max(d[i], d[i + 2])
              : Math.min(d[i], d[i + 2]) - d[i + 1];
            tinged[p] = spill > 2 ? 1 : 0;
          }
          const reach = rim + 4;
          const offsets = [];
          for (let dy = -reach; dy <= reach; dy++)
            for (let dx = -reach; dx <= reach; dx++) offsets.push([dx, dy, dx * dx + dy * dy]);
          offsets.sort((a, b) => a[2] - b[2]);
          const src = new Uint8ClampedArray(d);
          for (let y = 0; y < h; y++)
            for (let x = 0; x < w; x++) {
              const p = y * w + x;
              const i = p * 4;
              if (clear[p]) {
                d[i + 3] = 0;
                continue;
              }
              if (!band[p] && !tinged[p]) continue;
              let core = -1;
              for (const [dx, dy] of offsets) {
                const xx = x + dx;
                const yy = y + dy;
                if (xx < 0 || yy < 0 || xx >= w || yy >= h) continue;
                const q = yy * w + xx;
                if (!clear[q] && !band[q] && !tinged[q]) {
                  core = q;
                  break;
                }
              }
              if (core >= 0) {
                const j = core * 4;
                if (!band[p]) {
                  d[i] = src[j];
                  d[i + 1] = src[j + 1];
                  d[i + 2] = src[j + 2];
                  continue;
                }
                const v = [src[j] - bg[0], src[j + 1] - bg[1], src[j + 2] - bg[2]];
                const o = [src[i] - bg[0], src[i + 1] - bg[1], src[i + 2] - bg[2]];
                const vv = v[0] * v[0] + v[1] * v[1] + v[2] * v[2] || 1;
                const a = Math.min(1, Math.max(0, (o[0] * v[0] + o[1] * v[1] + o[2] * v[2]) / vv));
                d[i] = src[j];
                d[i + 1] = src[j + 1];
                d[i + 2] = src[j + 2];
                d[i + 3] = Math.round(a * 255);
              } else {
                // A detail thinner than the band: keep its color, despilled, faded by distance.
                const a = Math.min(1, Math.max(0, (dist[p] - near) / (far - near)));
                if (greenGround) d[i + 1] = Math.min(d[i + 1], Math.max(d[i], d[i + 2]));
                else {
                  const spill = Math.min(d[i], d[i + 2]) - d[i + 1];
                  if (spill > 0) {
                    d[i] -= spill;
                    d[i + 2] -= spill;
                  }
                }
                d[i + 3] = Math.round(a * 255);
              }
            }
          ctx.putImageData(px, 0, 0);
          // Trim to what is left, then center it on its shape's ratio.
          let x0 = w;
          let y0 = h;
          let x1 = -1;
          let y1 = -1;
          for (let y = 0; y < h; y++)
            for (let x = 0; x < w; x++)
              if (d[(y * w + x) * 4 + 3] > 8) {
                if (x < x0) x0 = x;
                if (x > x1) x1 = x;
                if (y < y0) y0 = y;
                if (y > y1) y1 = y;
              }
          if (x1 < 0) throw new Error("Nothing left after keying — the ground wasn't flat?");
          const cw = x1 - x0 + 1;
          const ch = y1 - y0 + 1;
          const fw = Math.max(cw, Math.round(ch * kind.ratio));
          const fh = Math.max(ch, Math.round(cw / kind.ratio));
          const framed = document.createElement("canvas");
          framed.width = fw;
          framed.height = fh;
          framed
            .getContext("2d")
            .drawImage(canvas, x0, y0, cw, ch, (fw - cw) >> 1, (fh - ch) >> 1, cw, ch);
          canvas = framed;
        }

        if (kind.paper) {
          // The sketch's paper brought to the page's, evenly: Gemini paints it lit at an angle,
          // lighter in the middle, darker toward an edge. Its light is estimated block by block
          // (the brightest fifth of each block is paper), blocks the drawing fills are taken
          // from their neighbors, the grid is smoothed and stretched over the sheet, and each
          // pixel is scaled by target / local paper — the paper vanishes into the page, the ink
          // and the wash keep their weight.
          const { width: w, height: h } = canvas;
          const px = ctx.getImageData(0, 0, w, h);
          const d = px.data;
          const B = Math.max(32, Math.round(Math.max(w, h) / 24));
          const gw = Math.ceil(w / B);
          const gh = Math.ceil(h / B);
          const lum = (i) => 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
          let grid = [];
          for (let gy = 0; gy < gh; gy++)
            for (let gx = 0; gx < gw; gx++) {
              const samples = [];
              for (let y = gy * B; y < Math.min(h, (gy + 1) * B); y += 3)
                for (let x = gx * B; x < Math.min(w, (gx + 1) * B); x += 3)
                  samples.push((y * w + x) * 4);
              samples.sort((a, b) => lum(b) - lum(a));
              const top = samples.slice(0, Math.max(1, Math.round(samples.length / 5)));
              const mean = [0, 1, 2].map((k) => top.reduce((s, i) => s + d[i + k], 0) / top.length);
              grid.push(mean);
            }
          const gl = (c) => 0.299 * c[0] + 0.587 * c[1] + 0.114 * c[2];
          const sorted = [...grid].sort((a, b) => gl(a) - gl(b));
          const paperLum = gl(sorted[Math.floor(sorted.length * 0.7)]);
          // A block darker than the paper is drawing: fill it from its valid neighbors.
          let valid = grid.map((c) => gl(c) >= paperLum * 0.93);
          for (let pass = 0; pass < gw + gh && valid.some((v) => !v); pass++) {
            const next = grid.map((c) => c);
            const nextValid = [...valid];
            for (let gy = 0; gy < gh; gy++)
              for (let gx = 0; gx < gw; gx++) {
                const p = gy * gw + gx;
                if (valid[p]) continue;
                const near = [];
                for (const [dx, dy] of [
                  [1, 0],
                  [-1, 0],
                  [0, 1],
                  [0, -1],
                ]) {
                  const nx = gx + dx;
                  const ny = gy + dy;
                  if (nx >= 0 && ny >= 0 && nx < gw && ny < gh && valid[ny * gw + nx])
                    near.push(grid[ny * gw + nx]);
                }
                if (near.length) {
                  next[p] = [0, 1, 2].map((k) => near.reduce((s, c) => s + c[k], 0) / near.length);
                  nextValid[p] = true;
                }
              }
            grid = next;
            valid = nextValid;
          }
          // Smooth the grid twice (3 × 3 mean), then stretch it over the sheet.
          for (let pass = 0; pass < 2; pass++)
            grid = grid.map((_, p) => {
              const gx = p % gw;
              const gy = (p / gw) | 0;
              const acc = [0, 0, 0];
              let n = 0;
              for (let dy = -1; dy <= 1; dy++)
                for (let dx = -1; dx <= 1; dx++) {
                  const nx = gx + dx;
                  const ny = gy + dy;
                  if (nx < 0 || ny < 0 || nx >= gw || ny >= gh) continue;
                  const c = grid[ny * gw + nx];
                  acc[0] += c[0];
                  acc[1] += c[1];
                  acc[2] += c[2];
                  n++;
                }
              return acc.map((v) => v / n);
            });
          const small = document.createElement("canvas");
          small.width = gw;
          small.height = gh;
          const sctx = small.getContext("2d");
          const sd = sctx.createImageData(gw, gh);
          grid.forEach((c, p) => {
            sd.data.set([c[0], c[1], c[2], 255], p * 4);
          });
          sctx.putImageData(sd, 0, 0);
          const light = document.createElement("canvas");
          light.width = w;
          light.height = h;
          const lctx = light.getContext("2d", { willReadFrequently: true });
          lctx.imageSmoothingEnabled = true;
          lctx.imageSmoothingQuality = "high";
          // Each grid pixel over its own block, so its center lands on the block's: the grid
          // covers the whole sheet (offset by half a block, it left a band uncovered — L = 0, the
          // paper scaled to pure white — whenever a side was a multiple of B).
          lctx.drawImage(small, 0, 0, gw * B, gh * B);
          const L = lctx.getImageData(0, 0, w, h).data;
          for (let i = 0; i < d.length; i += 4)
            for (let k = 0; k < 3; k++)
              d[i + k] = Math.min(255, (d[i + k] * kind.paper[k]) / Math.max(1, L[i + k]));
          // The light was read from each block's brightest fifth, so the paper's grain lands a
          // little under the page: its median is brought onto the page's color, every pixel by
          // the same factor (the drawing keeps its weight).
          const paperLumTarget = gl(kind.paper);
          const paperSamples = [[], [], []];
          for (let i = 0; i < d.length; i += 4 * 7)
            if (lum(i) >= paperLumTarget * 0.95)
              for (let k = 0; k < 3; k++) paperSamples[k].push(d[i + k]);
          if (paperSamples[0].length) {
            const gain = [0, 1, 2].map((k) => {
              const s = paperSamples[k].sort((a, b) => a - b);
              return kind.paper[k] / Math.max(1, s[s.length >> 1]);
            });
            for (let i = 0; i < d.length; i += 4)
              for (let k = 0; k < 3; k++) d[i + k] = Math.min(255, d[i + k] * gain[k]);
          }
          ctx.putImageData(px, 0, 0);
        }

        // The full file, then smaller widths for `srcset`: a thumbnail shrunk 4× by the browser
        // breaks thin ink lines into dashes (aliasing, read as moiré); each width is resampled
        // here by halving down to twice its size, then once at high quality, so lines stay whole.
        const fullScale = Math.min(1, kind.long / Math.max(canvas.width, canvas.height));
        const fullWidth = Math.round(canvas.width * fullScale);
        // A smaller width within a tenth of the full one would only repeat it.
        const widths = [fullWidth, ...kind.variants.filter((w) => w < fullWidth * 0.9)];
        const files = [];
        for (const width of widths) {
          const height = Math.round((canvas.height * width) / canvas.width);
          let source = canvas;
          while (source.width / 2 >= width * 2) {
            const half = document.createElement("canvas");
            half.width = Math.round(source.width / 2);
            half.height = Math.round(source.height / 2);
            const hctx = half.getContext("2d");
            hctx.imageSmoothingQuality = "high";
            hctx.drawImage(source, 0, 0, half.width, half.height);
            source = half;
          }
          const bitmap = await createImageBitmap(source, {
            resizeWidth: width,
            resizeHeight: height,
            resizeQuality: "high",
          });
          const out = document.createElement("canvas");
          out.width = width;
          out.height = height;
          const octx = out.getContext("2d");
          if (kind.format === "jpeg") {
            octx.fillStyle = "#f3ecdc";
            octx.fillRect(0, 0, width, height);
          }
          octx.drawImage(bitmap, 0, 0);
          const url = out.toDataURL(`image/${kind.format}`, 0.86);
          files.push({ url, width, height });
        }
        return files;
      },
      { src: dataUrl(pick.file), kind },
    ),
  );

  mkdirSync(dirname(to), { recursive: true });
  const [full, ...smaller] = result;
  writeFileSync(to, Buffer.from(full.url.split(",")[1], "base64"));
  const widthFiles = smaller.map((v) => {
    const path = to.replace(/(\.[a-z]+)$/, `-${v.width}$1`);
    writeFileSync(path, Buffer.from(v.url.split(",")[1], "base64"));
    return rel(path);
  });
  console.log(
    JSON.stringify({ path: rel(to), width: full.width, height: full.height, widths: widthFiles }),
  );
}

/* ===== Main ================================================================ */

const { command, opts } = parseArgs(process.argv.slice(2));
switch (command) {
  case "models":
    await listModels();
    break;
  case "generate":
    await generate(opts);
    break;
  case "sheet": {
    const kind = kindOf(opts, { shapeless: true });
    const sheet = opts.ids
      ? await drawBatchSheet(opts, kind)
      : await drawSheet(workDir(opts), kind, opts.letters?.split(","), opts.objects);
    console.log(rel(sheet));
    break;
  }
  case "finalize":
    await finalize(opts);
    break;
  default:
    fail("Commands: models, generate, sheet, finalize (see the header of this file)");
}
