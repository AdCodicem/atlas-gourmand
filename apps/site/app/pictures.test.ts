import { mkdtemp, mkdir, readdir, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { prunePictures } from "./pictures.server";

let dir: string | undefined;

afterEach(async () => {
  if (dir) await rm(dir, { recursive: true, force: true });
  dir = undefined;
});

/** A built site: these files, by their path. */
async function built(files: Record<string, string>): Promise<string> {
  dir = await mkdtemp(join(tmpdir(), "atlas-pictures-"));
  for (const [path, text] of Object.entries(files)) {
    await mkdir(join(dir, path, ".."), { recursive: true });
    await writeFile(join(dir, path), text);
  }
  return dir;
}

describe("prunePictures", () => {
  it("takes out the pictures nothing built names, and keeps the rest", async () => {
    const site = await built({
      "fr/recettes/pho-bo/index.html": '<img src="/assets/pho-bo-AbCd1234.jpg">',
      "fr/recettes/pho-bo.data": '["/assets/pho-bo-480-EfGh5678.jpg 480w"]',
      "assets/root-IjKl9012.css": "a{background:url(/assets/paper-MnOp3456.png)}",
      "assets/pho-bo-AbCd1234.jpg": "",
      "assets/pho-bo-480-EfGh5678.jpg": "",
      "assets/paper-MnOp3456.png": "",
      "assets/krok-QrSt7890.jpg": "",
      "assets/lora-UvWx1234.woff2": "",
    });
    expect(await prunePictures(site)).toEqual(["krok-QrSt7890.jpg"]);
    expect((await readdir(join(site, "assets"))).sort()).toEqual([
      "lora-UvWx1234.woff2",
      "paper-MnOp3456.png",
      "pho-bo-480-EfGh5678.jpg",
      "pho-bo-AbCd1234.jpg",
      "root-IjKl9012.css",
    ]);
  });
});
