// 실행: node --test tests/
const test = require("node:test");
const assert = require("node:assert/strict");
const C = require("../tools/2027-salary/calc.js");

test("기준소득월액 300만 원: 국민연금 142,500 → 150,000, 차이 +7,500/월, +90,000/년", () => {
  const r = C.calculate(3000000);
  const p = r.rows.find((x) => x.key === "pension");
  assert.equal(p.y2026, 142500);
  assert.equal(p.y2027, 150000);
  assert.equal(p.diff, 7500);
  assert.equal(p.annual, 90000);
});

test("블로그 검증값: 250만·400만·500만 원 국민연금 본인부담", () => {
  const cases = [
    [2500000, 118750, 125000, 6250],
    [4000000, 190000, 200000, 10000],
    [5000000, 237500, 250000, 12500],
  ];
  for (const [base, a, b, d] of cases) {
    const p = C.calculate(base).rows.find((x) => x.key === "pension");
    assert.deepEqual([p.y2026, p.y2027, p.diff], [a, b, d], String(base));
  }
});

test("300만 원 전체 4대보험 본인부담", () => {
  const r = C.calculate(3000000);
  assert.deepEqual(r.rows.map((x) => [x.key, x.y2026, x.y2027, x.diff]), [
    ["pension", 142500, 150000, 7500],
    ["health", 107850, 107850, 0],
    ["ltc", 14170, 14990, 820],
    ["employment", 27000, 27000, 0],
  ]);
  assert.equal(r.y2026.total, 291520);
  assert.equal(r.y2027.total, 299840);
  assert.equal(r.monthlyDiff, 8320);
  assert.equal(r.annualDiff, 99840);
});

test("500만 원 전체", () => {
  const r = C.calculate(5000000);
  const p = r.rows.find((x) => x.key === "pension");
  assert.equal(p.diff, 12500);
  assert.equal(r.monthlyDiff, 13870);
  assert.equal(r.annualDiff, 166440);
});

test("상한 초과 800만 원: 연금 기준 659만 원 적용, 건강보험은 입력액 기준", () => {
  const r = C.calculate(8000000);
  assert.equal(r.pensionBase, 6590000);
  assert.equal(r.pensionCap, "max");
  const p = r.rows.find((x) => x.key === "pension");
  assert.deepEqual([p.y2026, p.y2027, p.diff], [313020, 329500, 16480]);
  const h = r.rows.find((x) => x.key === "health");
  assert.equal(h.y2026, 287600);
  assert.equal(r.monthlyDiff, 18660);
});

test("2027 최저임금 월 환산 2,236,300원 (10원 미만 절사)", () => {
  const r = C.calculate(2236300);
  const p = r.rows.find((x) => x.key === "pension");
  assert.deepEqual([p.y2026, p.y2027, p.diff], [106220, 111810, 5590]);
  assert.equal(r.monthlyDiff, 6200);
});

test("하한 41만 원", () => {
  const r = C.calculate(300000);
  assert.equal(r.pensionBase, 410000);
  assert.equal(r.pensionCap, "min");
});

test("세전 월급 모드: 320만 원에서 비과세 식대 20만 원 제외 → 기준 300만 원, 연금 +7,500", () => {
  const r = C.calculate(3200000, { mode: "gross", nontaxable: 200000 });
  assert.equal(r.pensionBase, 3000000);
  assert.equal(r.rows.find((x) => x.key === "pension").diff, 7500);
});

test("세전 월급 모드: 천 원 미만 절사", () => {
  const r = C.calculate(3000500, { mode: "gross", nontaxable: 0 });
  assert.equal(r.pensionBase, 3000000);
});

test("건강보험 상한: 보수월액 2억 원", () => {
  const r = C.calculate(200000000);
  assert.equal(r.y2026.healthCapped, "max");
  assert.equal(r.y2026.health, 4591740);
  assert.equal(r.y2027.health, 4715790);
});

test("현실 물가 환산", () => {
  const c = C.convert(8320);
  assert.deepEqual(c.map((x) => x.count), [1, 0, 0]);
});
