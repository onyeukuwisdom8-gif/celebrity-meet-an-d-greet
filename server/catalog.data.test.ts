import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { CELEBRITY_CATEGORIES } from "../shared/catalogData";

type SeedRecord = {
  name: string;
  category: string;
  primaryCountryCode: string;
  availableWorldwide: number;
};

const seedPath = path.resolve(process.cwd(), "server/data/celebrity_seed.json");
const seed = JSON.parse(fs.readFileSync(seedPath, "utf8")) as { records: SeedRecord[] };

describe("celebrity catalog coverage", () => {
  it("exposes the requested searchable sectors", () => {
    expect(CELEBRITY_CATEGORIES).toEqual([
      "Actor",
      "Actress",
      "Movie Star",
      "Singer",
      "Film Directors",
      "Politicians",
      "Sport Stars",
      "Comedians",
      "Authors/Writers",
    ]);
  });

  it("contains at least 30 Nigerian local profiles in every sector", () => {
    for (const category of CELEBRITY_CATEGORIES) {
      const count = seed.records.filter(
        (record) => record.primaryCountryCode === "NG" && record.category === category && record.availableWorldwide === 0,
      ).length;
      expect(count, category).toBeGreaterThanOrEqual(30);
    }
  });

  it("contains the requested real Nigerian figures", () => {
    const names = [...new Set(seed.records.filter((record) => record.primaryCountryCode === "NG").map((record) => record.name))];
    expect(names).toEqual(expect.arrayContaining([
      "Ramsey Nouah",
      "Zubby Michael",
      "Davido",
      "Wizkid",
      "Ayra Starr",
    ]));
  });
});
