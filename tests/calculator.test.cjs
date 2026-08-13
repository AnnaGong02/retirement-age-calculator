"use strict";

const assert = require("node:assert/strict");
const test = require("node:test");
const { calculateRetirement } = require("../cloudfunctions/retirement-age-api/calculator");

const cases = [
  ["male", "1964-12", "2024-12", 0, "60周岁"],
  ["male", "1965-01", "2025-02", 1, "60周岁1个月"],
  ["male", "1965-04", "2025-05", 1, "60周岁1个月"],
  ["male", "1965-05", "2025-07", 2, "60周岁2个月"],
  ["male", "1972-09", "2034-09", 24, "62周岁"],
  ["male", "1976-12", "2039-12", 36, "63周岁"],
  ["male", "1977-01", "2040-01", 36, "63周岁"],
  ["female55", "1970-01", "2025-02", 1, "55周岁1个月"],
  ["female55", "1981-12", "2039-12", 36, "58周岁"],
  ["female55", "1982-01", "2040-01", 36, "58周岁"],
  ["female50", "1975-01", "2025-02", 1, "50周岁1个月"],
  ["female50", "1975-02", "2025-03", 1, "50周岁1个月"],
  ["female50", "1975-03", "2025-05", 2, "50周岁2个月"],
  ["female50", "1984-12", "2039-12", 60, "55周岁"],
  ["female50", "1985-01", "2040-01", 60, "55周岁"],
];

for (const [category, birthMonth, retirementMonth, delayMonths, age] of cases) {
  test(`${category} ${birthMonth} follows the official table boundary`, () => {
    const result = calculateRetirement(category, birthMonth);
    assert.equal(result.reformedRetirementMonth, retirementMonth);
    assert.equal(result.delayMonths, delayMonths);
    assert.equal(result.reformedRetirementAge, age);
  });
}

test("rejects a missing female retirement category", () => {
  assert.throws(
    () => calculateRetirement("female", "1975-01"),
    /请选择有效的职工类别/,
  );
});

test("rejects an invalid month", () => {
  assert.throws(() => calculateRetirement("male", "1972-13"), /YYYY-MM/);
});
