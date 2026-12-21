import { describe, expect, it } from "vitest";
import { checkEmail, checkPassword, PASSWORD_MIN } from "./account";

describe("checkEmail", () => {
  it("takes an address with an « @ » and a domain with a dot inside it", () => {
    for (const ok of ["lou@example.com", " lou@mail.example.org ", "a@b.c"])
      expect(checkEmail(ok), ok).toBeUndefined();
    for (const bad of [
      "",
      "lou",
      "lou@",
      "@example.com",
      "lou@example",
      "lou@.com",
      "lou@com.",
      "l ou@example.com",
      "a@b@c.d",
    ])
      expect(checkEmail(bad), bad).toBe("email-invalid");
  });

  it("reads a long string at once", () => {
    const long = `!@!.${"!.".repeat(50_000)}`;
    const start = performance.now();
    checkEmail(`${long} `);
    checkEmail(long.replace(".", " "));
    expect(performance.now() - start).toBeLessThan(100);
  });
});

describe("checkPassword", () => {
  it("asks for ten characters at least", () => {
    expect(checkPassword("x".repeat(PASSWORD_MIN - 1))).toBe("password-short");
    expect(checkPassword("x".repeat(PASSWORD_MIN))).toBeUndefined();
  });
});
