export type Category = "male" | "female55" | "female50";

export interface CalculationResult {
  category: Category;
  categoryLabel: string;
  birthMonth: string;
  originalRetirementAge: string;
  reformedRetirementAge: string;
  reformedRetirementMonth: string;
  delayMonths: number;
  basis: string;
}

interface RetirementProfile {
  label: string;
  originalAgeYears: number;
  startBirthMonth: string;
  stepBirthMonths: number;
  maximumDelayMonths: number;
}

const PROFILES: Readonly<Record<Category, RetirementProfile>> = Object.freeze({
  male: Object.freeze({
    label: "男职工",
    originalAgeYears: 60,
    startBirthMonth: "1965-01",
    stepBirthMonths: 4,
    maximumDelayMonths: 36,
  }),
  female55: Object.freeze({
    label: "原法定退休年龄55周岁的女职工",
    originalAgeYears: 55,
    startBirthMonth: "1970-01",
    stepBirthMonths: 4,
    maximumDelayMonths: 36,
  }),
  female50: Object.freeze({
    label: "原法定退休年龄50周岁的女职工",
    originalAgeYears: 50,
    startBirthMonth: "1975-01",
    stepBirthMonths: 2,
    maximumDelayMonths: 60,
  }),
});

interface ParsedMonth {
  year: number;
  serial: number;
}

function parseMonth(value: string): ParsedMonth {
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(value)) {
    throw new TypeError("出生年月格式应为 YYYY-MM。比如：1972-09。");
  }

  const [yearText, monthText] = value.split("-");
  const year = Number(yearText);
  const month = Number(monthText);
  return { year, serial: year * 12 + month - 1 };
}

function formatSerialMonth(serial: number): string {
  const year = Math.floor(serial / 12);
  const month = (serial % 12) + 1;
  return `${year}-${String(month).padStart(2, "0")}`;
}

function formatAge(baseYears: number, delayMonths: number): string {
  const totalMonths = baseYears * 12 + delayMonths;
  const years = Math.floor(totalMonths / 12);
  const months = totalMonths % 12;
  return months === 0 ? `${years}周岁` : `${years}周岁${months}个月`;
}

export function calculateRetirement(
  category: Category,
  birthMonth: string,
  currentDate = new Date(),
): CalculationResult {
  const profile = PROFILES[category];
  const birth = parseMonth(birthMonth);

  if (birth.year < 1900) {
    throw new RangeError("出生年份不能早于1900年。");
  }

  const currentSerial = currentDate.getFullYear() * 12 + currentDate.getMonth();
  if (birth.serial > currentSerial) {
    throw new RangeError("出生年月不能晚于当前月份。");
  }

  const startSerial = parseMonth(profile.startBirthMonth).serial;
  const progressiveDelay =
    birth.serial < startSerial
      ? 0
      : Math.floor((birth.serial - startSerial) / profile.stepBirthMonths) + 1;
  const delayMonths = Math.min(profile.maximumDelayMonths, progressiveDelay);
  const retirementSerial =
    birth.serial + profile.originalAgeYears * 12 + delayMonths;

  let basis: string;
  if (delayMonths === 0) {
    basis = "该出生年月在附件渐进调整起始范围之前，仍按原法定退休年龄计算。";
  } else if (delayMonths === profile.maximumDelayMonths) {
    basis = `该类别已达到政策设定的最终法定退休年龄，累计延迟${delayMonths}个月。`;
  } else {
    basis = `按照附件对照表的渐进规则，该出生年月对应延迟${delayMonths}个月。`;
  }

  return {
    category,
    categoryLabel: profile.label,
    birthMonth,
    originalRetirementAge: `${profile.originalAgeYears}周岁`,
    reformedRetirementAge: formatAge(profile.originalAgeYears, delayMonths),
    reformedRetirementMonth: formatSerialMonth(retirementSerial),
    delayMonths,
    basis,
  };
}
