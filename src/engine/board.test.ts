import { describe, it, expect } from "vitest";
import * as dict from "./dictionary";

describe("dictionary normalization contract", () => {
  it("rejects empty", () => {
    expect(dict.isWord("")).toBe(false);
  });
});
