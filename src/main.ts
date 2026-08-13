import {
  CalendarClock,
  ChevronRight,
  Clock3,
  ExternalLink,
  Landmark,
  RotateCcw,
  Scale,
  ShieldCheck,
  createIcons,
} from "lucide";
import {
  calculateRetirement,
  type CalculationResult,
  type Category,
} from "./calculator";
import "./styles.css";

const officialPolicyUrl =
  "https://www.beijing.gov.cn/zhengce/zhengcefagui/qtwj/202501/t20250102_3979012.html";

document.querySelector<HTMLDivElement>("#app")!.innerHTML = `
  <main class="page-shell">
    <aside class="policy-rail" aria-label="政策信息">
      <div class="rail-seal" aria-hidden="true">法定<br />退休</div>
      <div class="rail-line"></div>
      <p class="rail-year">2025</p>
      <p class="rail-copy">渐进式延迟法定退休年龄正式实施</p>
      <div class="rail-markers" aria-hidden="true">
        <span></span><span></span><span></span><span></span><span></span>
      </div>
      <p class="rail-year rail-year-end">2039</p>
    </aside>

    <section class="content-column">
      <header class="masthead">
        <div class="eyebrow"><i data-lucide="landmark"></i> 国家政策便民测算</div>
        <h1>渐进式延迟退休<br /><em>年龄计算器</em></h1>
        <p class="dek">
          输入职工类别与出生年月，按照国务院办法附件对照表，计算改革后的法定退休年月和延迟月数。
        </p>
      </header>

      <section class="calculator-panel" aria-labelledby="calculator-heading">
        <div class="panel-number" aria-hidden="true">01</div>
        <div class="panel-heading">
          <p>RETIREMENT TIMELINE</p>
          <h2 id="calculator-heading">填写基本信息</h2>
        </div>

        <form id="calculator-form" novalidate>
          <fieldset>
            <legend>您的性别</legend>
            <div class="segmented-control">
              <label>
                <input type="radio" name="gender" value="male" checked />
                <span>男职工</span>
              </label>
              <label>
                <input type="radio" name="gender" value="female" />
                <span>女职工</span>
              </label>
            </div>
          </fieldset>

          <fieldset id="female-category" hidden>
            <legend>原法定退休年龄</legend>
            <p class="field-help">女性职工需根据本人适用的原法定退休年龄选择类别。</p>
            <div class="choice-stack">
              <label>
                <input type="radio" name="femaleCategory" value="female50" checked />
                <span><strong>50周岁</strong><small>原法定退休年龄为50周岁的女职工</small></span>
              </label>
              <label>
                <input type="radio" name="femaleCategory" value="female55" />
                <span><strong>55周岁</strong><small>原法定退休年龄为55周岁的女职工</small></span>
              </label>
            </div>
          </fieldset>

          <label class="month-field" for="birth-month">
            <span>出生年月</span>
            <span class="month-input-wrap">
              <i data-lucide="calendar-clock"></i>
              <input id="birth-month" name="birthMonth" type="month" required />
            </span>
          </label>

          <p id="form-error" class="form-error" role="alert" hidden></p>

          <button class="calculate-button" type="submit">
            <span>开始计算</span>
            <i data-lucide="chevron-right"></i>
          </button>
        </form>
      </section>

      <section id="result-panel" class="result-panel" aria-live="polite" hidden>
        <div class="result-topline">
          <div>
            <p class="result-kicker">测算结果</p>
            <h2 id="result-date">—</h2>
          </div>
          <div class="delay-medallion">
            <span id="delay-value">—</span>
            <small>延迟月数</small>
          </div>
        </div>

        <div class="result-grid">
          <div>
            <span>职工类别</span>
            <strong id="result-category">—</strong>
          </div>
          <div>
            <span>改革前法定退休年龄</span>
            <strong id="result-original-age">—</strong>
          </div>
          <div>
            <span>改革后法定退休年龄</span>
            <strong id="result-new-age">—</strong>
          </div>
          <div>
            <span>出生年月</span>
            <strong id="result-birth">—</strong>
          </div>
        </div>

        <p id="result-basis" class="result-basis"></p>
        <div class="result-actions">
          <button id="reset-button" class="text-button" type="button">
            <i data-lucide="rotate-ccw"></i> 重新计算
          </button>
          <button id="share-button" class="text-button" type="button">
            <i data-lucide="external-link"></i> 分享本页
          </button>
        </div>
      </section>

      <section class="policy-notes" aria-labelledby="policy-heading">
        <div class="note-index">02</div>
        <div>
          <p class="section-label">POLICY NOTES</p>
          <h2 id="policy-heading">计算依据</h2>
        </div>
        <div class="notes-grid">
          <article>
            <i data-lucide="clock-3"></i>
            <h3>小步调整</h3>
            <p>男职工和原55周岁女职工每四个月延迟一个月；原50周岁女职工每两个月延迟一个月。</p>
          </article>
          <article>
            <i data-lucide="scale"></i>
            <h3>分类推进</h3>
            <p>最终分别逐步延迟至男职工63周岁、原55周岁女职工58周岁、原50周岁女职工55周岁。</p>
          </article>
          <article>
            <i data-lucide="shield-check"></i>
            <h3>隐私说明</h3>
            <p>测算只使用所填类别和出生年月，不收集姓名、证件号码，也不保存输入内容。</p>
          </article>
        </div>
      </section>

      <footer>
        <p>本工具仅供政策信息查询，不作为办理退休手续的依据。具体以人力资源社会保障部门认定为准。</p>
        <a href="${officialPolicyUrl}" target="_blank" rel="noreferrer">
          查看国务院办法及附件对照表 <i data-lucide="external-link"></i>
        </a>
      </footer>
    </section>
  </main>
`;

createIcons({
  icons: {
    CalendarClock,
    ChevronRight,
    Clock3,
    ExternalLink,
    Landmark,
    RotateCcw,
    Scale,
    ShieldCheck,
  },
});

function getElement<T extends Element>(selector: string): T {
  const element = document.querySelector<T>(selector);
  if (!element) {
    throw new Error(`Missing required element: ${selector}`);
  }
  return element;
}

function formatMonth(value: string): string {
  const [year, month] = value.split("-");
  return `${year}年${Number(month)}月`;
}

const form = getElement<HTMLFormElement>("#calculator-form");
const femaleCategory = getElement<HTMLFieldSetElement>("#female-category");
const birthMonth = getElement<HTMLInputElement>("#birth-month");
const errorMessage = getElement<HTMLParagraphElement>("#form-error");
const resultPanel = getElement<HTMLElement>("#result-panel");

const now = new Date();
birthMonth.max = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;

document.querySelectorAll<HTMLInputElement>('input[name="gender"]').forEach((input) => {
  input.addEventListener("change", () => {
    femaleCategory.hidden = input.value !== "female" || !input.checked;
  });
});

form.addEventListener("submit", (event) => {
  event.preventDefault();
  errorMessage.hidden = true;

  const data = new FormData(form);
  const gender = data.get("gender");
  const categoryValue =
    gender === "male" ? "male" : data.get("femaleCategory");
  const monthValue = data.get("birthMonth");

  if (
    (categoryValue !== "male" &&
      categoryValue !== "female50" &&
      categoryValue !== "female55") ||
    typeof monthValue !== "string" ||
    monthValue.length === 0
  ) {
    errorMessage.textContent = "请完整选择职工类别并填写出生年月。";
    errorMessage.hidden = false;
    return;
  }

  try {
    renderResult(calculateRetirement(categoryValue as Category, monthValue));
  } catch (error: unknown) {
    errorMessage.textContent =
      error instanceof Error ? error.message : "计算失败，请检查输入后重试。";
    errorMessage.hidden = false;
  }
});

function renderResult(result: CalculationResult): void {
  getElement<HTMLElement>("#result-date").textContent = formatMonth(
    result.reformedRetirementMonth,
  );
  getElement<HTMLElement>("#delay-value").textContent = String(result.delayMonths);
  getElement<HTMLElement>("#result-category").textContent = result.categoryLabel;
  getElement<HTMLElement>("#result-original-age").textContent =
    result.originalRetirementAge;
  getElement<HTMLElement>("#result-new-age").textContent =
    result.reformedRetirementAge;
  getElement<HTMLElement>("#result-birth").textContent = formatMonth(
    result.birthMonth,
  );
  getElement<HTMLElement>("#result-basis").textContent = result.basis;
  resultPanel.hidden = false;
  resultPanel.scrollIntoView({ behavior: "smooth", block: "center" });
}

getElement<HTMLButtonElement>("#reset-button").addEventListener("click", () => {
  form.reset();
  femaleCategory.hidden = true;
  resultPanel.hidden = true;
  errorMessage.hidden = true;
  birthMonth.focus();
});

getElement<HTMLButtonElement>("#share-button").addEventListener("click", async () => {
  const shareData = {
    title: "渐进式延迟退休年龄计算器",
    text: "依据国务院办法附件对照表测算改革后的法定退休年月。",
    url: window.location.href,
  };

  if (navigator.share) {
    await navigator.share(shareData);
    return;
  }

  await navigator.clipboard.writeText(window.location.href);
  const button = getElement<HTMLButtonElement>("#share-button");
  const original = button.innerHTML;
  button.textContent = "网址已复制";
  window.setTimeout(() => {
    button.innerHTML = original;
    createIcons({ icons: { ExternalLink } });
  }, 1800);
});
