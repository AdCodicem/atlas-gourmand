import { describe, expect, it } from "vitest";
import { DEFAULT_SIZES, imageAttrs } from "./image";

describe("imageAttrs", () => {
  it("writes a plain URL lazily, with no srcset", () => {
    expect(imageAttrs("a.jpg")).toEqual({ src: "a.jpg", loading: "lazy", decoding: "async" });
  });

  it("offers the smaller widths, drawn at a thumbnail's width unless told otherwise", () => {
    const attrs = imageAttrs({
      src: "a.jpg",
      width: 1600,
      height: 1073,
      srcSet: "a-480.jpg 480w, a.jpg 1600w",
    });
    expect(attrs).toMatchObject({
      srcSet: "a-480.jpg 480w, a.jpg 1600w",
      sizes: DEFAULT_SIZES.lazy,
    });
  });

  it("draws the sizes from the host's width when it gives one", () => {
    const srcSet = "a-480.jpg 480w, a.jpg 1600w";
    expect(imageAttrs({ src: "a.jpg", srcSet }, { priority: true, drawnWidth: 440 })).toMatchObject(
      {
        sizes: "(max-width: 440px) 100vw, 440px",
      },
    );
  });

  it("keeps the sizes the source gives, and the full width for the page's main picture", () => {
    const srcSet = "a-480.jpg 480w, a.jpg 1600w";
    expect(imageAttrs({ src: "a.jpg", srcSet, sizes: "560px" })).toMatchObject({ sizes: "560px" });
    expect(imageAttrs({ src: "a.jpg", srcSet }, { priority: true })).toMatchObject({
      sizes: DEFAULT_SIZES.priority,
      loading: "eager",
    });
  });
});
