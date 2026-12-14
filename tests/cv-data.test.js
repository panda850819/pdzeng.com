import { expect, test } from "bun:test";
import { cv, experience } from "@/lib/cv-data";

test("records the completed Yei Finance tenure", () => {
  const yeiRole = experience.find((job) => job.company === "Yei Finance");

  expect(yeiRole).toMatchObject({
    role: "Ops Manager",
    period: "2026/01/26 – 2026/08/31",
  });
});

for (const lang of ["en", "zh"]) {
  test(`${lang}: every role except the board seat lists highlights`, () => {
    const d = cv[lang];
    const missing = d.experience.filter((job) => job.role !== d.boardRole && !job.highlights?.length);
    expect(missing.map((job) => `${job.company} ${job.role}`)).toEqual([]);
  });
}

test("the Chinese CV mirrors the English one role for role", () => {
  const shape = (d) => d.experience.map((job) => [job.period.split(" – ")[0], job.highlights?.length ?? 0]);
  expect(shape(cv.zh)).toEqual(shape(cv.en));
  expect(cv.zh.achievements.length).toBe(cv.en.achievements.length);
});
