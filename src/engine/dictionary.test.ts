import { describe, expect, it } from "vitest";
import { loadCleanFromText, sampleWord } from "./dictionary";

describe("dictionary word sampling", () => {
  it("samples within a requested length range and refreshes on reload", () => {
    loadCleanFromText("cat\nword\n");
    expect(sampleWord(3, 3)).toBe("cat");

    loadCleanFromText("dog\n");
    expect(sampleWord(3, 3)).toBe("dog");
  });
});
