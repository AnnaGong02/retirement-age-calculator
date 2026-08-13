import assert from "node:assert/strict";
import test from "node:test";
import { calculateRetirement } from "../src/calculator.ts";

const currentDate = new Date(2026, 7, 1);

const cases = [
  ["male", "1965-01", "2025-02", 1, "60周岁1个月"],
  ["male", "1972-09", "2034-09", 24, "62周岁"],
  ["male", "1976-12", "2039-12", 36, "63周岁"],
  ["female55", "1970-01", "2025-02", 1, "55周岁1个月"],
  ["female55", "1981-12", "2039-12", 36, "58周岁"],
  ["female50", "1975-01", "2025-02", 1, "50周岁1个月"],
  ["female50", "1984-12", "2039-12", 60, "55周岁"],
];

for (const [category, birthMonth, retirementMonth, delayMonths, age] of cases) {
  test(`${category} ${birthMonth} follows the official table boundary`, () => {
    const result = calculateRetirement(category, birthMonth, currentDate);
    assert.equal(result.reformedRetirementMonth, retirementMonth);
    assert.equal(result.delayMonths, delayMonths);
    assert.equal(result.reformedRetirementAge, age);
  });
}

test("rejects a future birth month without making a network request", () => {
  assert.throws(
    () => calculateRetirement("male", "2026-09", currentDate),
    /不能晚于当前月份/,
  );
});
