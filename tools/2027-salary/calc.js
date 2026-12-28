/*
 * HJ 도구함 #01 — 2027년 1월 월급 4대보험 본인부담 계산 모듈
 * 브라우저(window.HJSalaryCalc)와 Node.js(module.exports) 양쪽에서 사용합니다.
 * 모든 요율·상하한은 공개 법령·고시·정부 발표로 확인한 값입니다. 출처는 index.html의 '공식 출처' 참고.
 */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.HJSalaryCalc = factory();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  var RATES = {
    // 국민연금 사업장가입자 본인 기여금 (국민연금법 부칙 제20903호 제4조①)
    pension: { y2026: 0.0475, y2027: 0.05 },
    // 국민연금 기준소득월액 상·하한 (2026.7~2027.6월분, 보건복지부고시 제2026-31호)
    pensionBase: { min: 410000, max: 6590000 },
    // 직장가입자 건강보험료율 (국민건강보험법 시행령 제44조①) — 2026·2027 동일
    health: { y2026: 0.0719, y2027: 0.0719, employeeShare: 0.5 },
    // 직장 보수월액보험료(본인+사용자 합계) 상·하한
    // 2026: 보건복지부고시 제2025-222호 / 2027: 보건복지부고시 제2026-280호(2026.12.28 발령, 2027.1.1 시행)
    healthPremiumLimit: {
      y2026: { max: 9183480, min: 20160 },
      y2027: { max: 9431580, min: 20160 }
    },
    // 장기요양: 건강보험료 대비 비율 (소득 대비 0.9448%→0.9994%, 건강보험료율로 나눈 뒤 소수점 다섯째 자리 반올림)
    ltcOfHealth: { y2026: 0.1314, y2027: 0.1390 },
    ltcIncome: { y2026: 0.009448, y2027: 0.009994 },
    // 고용보험 실업급여 근로자 부담 = 1.8% × 1/2 (고용산재보험료징수법 제13조②, 시행령 제12조①2)
    employment: { y2026: 0.009, y2027: 0.009 },
    // 2027 최저임금 월 환산액 (10,700원 × 209시간)
    minWageMonthly2027: 2236300,
    defaultMealAllowance: 200000
  };

  // 부동소수 오차 보정 후 10원 미만 절사
  function floor10(x) {
    return Math.floor(x / 10 + 1e-7) * 10;
  }
  function floor1000(x) {
    return Math.floor(x / 1000 + 1e-9) * 1000;
  }
  function clamp(x, lo, hi) {
    return Math.min(Math.max(x, lo), hi);
  }

  function pensionFor(pensionBase, rate) {
    return floor10(pensionBase * rate);
  }

  function healthFor(remuneration, year) {
    var lim = RATES.healthPremiumLimit[year];
    var total = remuneration * RATES.health[year];
    var capped = "none";
    if (total > lim.max) { total = lim.max; capped = "max"; }
    else if (total < lim.min) { total = lim.min; capped = "min"; }
    total = floor10(total);
    var employee = floor10(total * RATES.health.employeeShare);
    return { total: total, employee: employee, capped: capped };
  }

  /**
   * @param {number} amount 입력 금액(원)
   * @param {object} opts
   *   mode: 'base'  → 입력값을 국민연금 기준소득월액으로 그대로 사용 (건강보험·고용보험 보수월액도 같은 금액으로 가정)
   *   mode: 'gross' → 입력값을 세전 월급으로 보고 비과세액을 뺀 뒤, 연금은 천 원 미만 절사
   *   nontaxable: 비과세액(원), gross 모드에서만 사용
   */
  function calculate(amount, opts) {
    opts = opts || {};
    var mode = opts.mode === "gross" ? "gross" : "base";
    var input = Math.max(0, Math.round(Number(amount) || 0));
    var nontaxable = mode === "gross" ? Math.max(0, Math.round(Number(opts.nontaxable) || 0)) : 0;
    var remuneration = Math.max(0, input - nontaxable);

    var pensionRaw = mode === "gross" ? floor1000(remuneration) : remuneration;
    var pensionBase = clamp(pensionRaw, RATES.pensionBase.min, RATES.pensionBase.max);
    var pensionCap = pensionRaw > RATES.pensionBase.max ? "max" : (pensionRaw < RATES.pensionBase.min ? "min" : "none");

    var years = {};
    ["y2026", "y2027"].forEach(function (y) {
      var pension = pensionFor(pensionBase, RATES.pension[y]);
      var h = healthFor(remuneration, y);
      var ltc = floor10(h.employee * RATES.ltcOfHealth[y]);
      var employment = floor10(remuneration * RATES.employment[y]);
      years[y] = {
        pension: pension,
        health: h.employee,
        healthTotal: h.total,
        healthCapped: h.capped,
        ltc: ltc,
        employment: employment,
        total: pension + h.employee + ltc + employment
      };
    });

    var rows = [
      ["pension", "국민연금"],
      ["health", "건강보험"],
      ["ltc", "장기요양보험"],
      ["employment", "고용보험"]
    ].map(function (r) {
      var a = years.y2026[r[0]], b = years.y2027[r[0]];
      return { key: r[0], label: r[1], y2026: a, y2027: b, diff: b - a, annual: (b - a) * 12 };
    });
    var monthlyDiff = years.y2027.total - years.y2026.total;

    return {
      mode: mode,
      input: input,
      nontaxable: nontaxable,
      remuneration: remuneration,
      pensionRaw: pensionRaw,
      pensionBase: pensionBase,
      pensionCap: pensionCap,
      y2026: years.y2026,
      y2027: years.y2027,
      rows: rows,
      monthlyDiff: monthlyDiff,
      annualDiff: monthlyDiff * 12,
      total2027: years.y2027.total
    };
  }

  // 현실 물가 환산용 예시 가격 (공식 통계 아님, 화면·카드에 '예시 가격'으로 표기)
  var ITEMS = [
    { key: "americano", label: "아메리카노", unit: "잔", price: 4500 },
    { key: "gukbap", label: "국밥", unit: "그릇", price: 10000 },
    { key: "chicken", label: "치킨", unit: "마리", price: 22000 }
  ];

  function convert(amountWon) {
    var a = Math.abs(amountWon);
    return ITEMS.map(function (it) {
      return { key: it.key, label: it.label, unit: it.unit, price: it.price, count: Math.floor(a / it.price) };
    });
  }

  return { RATES: RATES, ITEMS: ITEMS, calculate: calculate, convert: convert, floor10: floor10 };
});
