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

const KTON_DEAL = {
  en: "owned legal and negotiation for a US$22.5M partnership agreement",
  enRole: "Owned legal and negotiation for KTON's US$22.5M multinational partnership agreement, handling",
  zh: "並負責 US$22.5M 跨國合作協議的法務與談判，把簽約從 2 個月縮到 3 週",
  zhRole: "負責 KTON 的 US$22.5M 跨國合作協議法務與談判：",
};

test("the US$22.5M KTON agreement reads as owning legal and negotiation, in both summaries and TONX roles", () => {
  const roleLines = (d) => d.experience.flatMap((job) => job.highlights ?? []);
  expect(cv.en.summary).toContain(KTON_DEAL.en);
  expect(cv.zh.summary).toContain(KTON_DEAL.zh);
  expect(roleLines(cv.en).filter((l) => l.startsWith(KTON_DEAL.enRole))).toHaveLength(1);
  expect(roleLines(cv.zh).filter((l) => l.startsWith(KTON_DEAL.zhRole))).toHaveLength(1);
});
