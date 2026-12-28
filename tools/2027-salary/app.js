/* HJ 도구함 #01 — 2027년 1월 월급 실수령액 변화 계산기 UI */
(function () {
  "use strict";

  var HJ = window.HJ;
  var Calc = window.HJSalaryCalc;
  var $ = function (id) { return document.getElementById(id); };

  var state = { mode: "base", amount: 3000000, mealOn: false, meal: 200000, result: null };

  var EMOJI = { americano: "☕", gukbap: "🍲", chicken: "🍗" };
  var RATE_TEXT = {
    pension: ["본인 4.75%", "본인 5%"],
    health: ["본인 3.595%", "본인 3.595%"],
    ltc: ["건보료의 13.14%", "건보료의 13.90%"],
    employment: ["본인 0.9%", "본인 0.9%"]
  };

  function opts() {
    return { mode: state.mode, nontaxable: state.mealOn ? state.meal : 0 };
  }

  function pct(x) {
    return (Math.round(x * 100000) / 1000).toString() + "%";
  }

  function render() {
    var r = Calc.calculate(state.amount, opts());
    state.result = r;

    // 입력 표시
    $("amount-readout").textContent = state.amount ? "= " + HJ.formatMan(state.amount) : "금액을 입력해 주세요";
    var range = $("amount-range");
    range.value = Math.min(Math.max(state.amount, +range.min), +range.max);
    document.querySelectorAll("#presets .hj-chip").forEach(function (b) {
      b.setAttribute("aria-pressed", String(+b.dataset.preset === state.amount));
    });

    var isGross = state.mode === "gross";
    $("amount-label").textContent = isGross ? "월 급여 (세전)" : "국민연금 기준소득월액";
    $("amount-hint").textContent = isGross ? "비과세 포함 세전 총액" : "급여명세서의 국민연금 산정 기준";
    $("meal-option").hidden = !isGross;
    $("meal-body").hidden = !(isGross && state.mealOn);

    var note = $("mode-note");
    if (!isGross) {
      note.textContent = "입력한 금액을 국민연금 기준소득월액으로 그대로 계산해요. 건강보험·고용보험도 같은 금액을 보수월액으로 가정해요. 기준소득월액 300만 원이면 국민연금 본인부담은 월 +7,500원이에요.";
    } else {
      var mealTxt = state.mealOn && state.meal ? "비과세 " + HJ.formatWon(state.meal) + "을 뺀 " : "";
      note.textContent = "세전 월급에서 " + mealTxt + "보수월액 " + HJ.formatWon(r.remuneration) + " 기준이에요. 국민연금은 여기서 천 원 미만을 버리고 상·하한을 적용해 기준소득월액 " + HJ.formatWon(r.pensionBase) + "으로 계산해요.";
    }

    var cap = $("cap-note");
    var msgs = [];
    if (r.pensionCap === "max") msgs.push("국민연금 기준소득월액 상한 659만 원을 적용했어요.");
    if (r.pensionCap === "min" && state.amount > 0) msgs.push("국민연금 기준소득월액 하한 41만 원을 적용했어요.");
    if (r.y2026.healthCapped === "max" || r.y2027.healthCapped === "max") msgs.push("건강보험 보수월액보험료 상한을 적용했어요.");
    if (r.y2026.healthCapped === "min" || r.y2027.healthCapped === "min") msgs.push("건강보험 보수월액보험료 하한을 적용했어요.");
    cap.hidden = msgs.length === 0;
    cap.textContent = msgs.join(" ");

    // KPI
    $("kpi-monthly").textContent = HJ.formatSigned(r.monthlyDiff);
    $("kpi-annual").textContent = HJ.formatSigned(r.annualDiff);
    $("kpi-total").textContent = HJ.formatWon(r.total2027);
    $("kpi-total-sub").textContent = "2026년 12월 " + HJ.formatWon(r.y2026.total);

    // 표
    $("basis-desc").textContent = "본인부담 기준 · 단위 원 · 국민연금 기준소득월액 " + HJ.formatWon(r.pensionBase) + " · 보수월액 " + HJ.formatWon(r.remuneration);
    var body = r.rows.map(function (row) {
      var cls = row.diff > 0 ? "up" : "flat";
      var rt = RATE_TEXT[row.key];
      return "<tr><th scope=\"row\">" + row.label + "<span class=\"rate\">" + rt[0] + " → " + rt[1] + "</span></th>" +
        "<td>" + HJ.formatNumber(row.y2026) + "</td>" +
        "<td>" + HJ.formatNumber(row.y2027) + "</td>" +
        "<td class=\"" + cls + "\">" + (row.diff === 0 ? "0" : HJ.formatSigned(row.diff).replace("원", "")) + "</td>" +
        "<td class=\"" + cls + "\">" + (row.annual === 0 ? "0" : HJ.formatSigned(row.annual).replace("원", "")) + "</td></tr>";
    }).join("");
    $("table-body").innerHTML = body;
    var tcls = r.monthlyDiff > 0 ? "up" : "flat";
    $("table-foot").innerHTML = "<tr><th scope=\"row\">합계</th><td>" + HJ.formatNumber(r.y2026.total) + "</td><td>" + HJ.formatNumber(r.y2027.total) +
      "</td><td class=\"" + tcls + "\">" + HJ.formatSigned(r.monthlyDiff).replace("원", "") + "</td><td class=\"" + tcls + "\">" + HJ.formatSigned(r.annualDiff).replace("원", "") + "</td></tr>";

    var notes = [];
    notes.push("국민연금 기준소득월액 상한 659만 원·하한 41만 원(2026년 7월~2027년 6월분)을 적용한 값이에요.");
    notes.push("건강보험료율은 7.19%로 같아 보수월액이 같으면 건강보험 차이는 0원이에요.");
    notes.push("고용보험 근로자 부담 0.9%도 두 해가 같아 차이는 0원이에요.");
    notes.push("연간 차이는 월 차이 × 12로 단순 환산한 값이에요. 7월 국민연금 기준소득월액 정기 결정 이후에는 달라질 수 있어요.");
    $("table-notes").innerHTML = notes.map(function (n) { return "<li>" + n + "</li>"; }).join("");

    // 현실 물가
    var monthly = Calc.convert(r.monthlyDiff);
    var annual = Calc.convert(r.annualDiff);
    $("convert-lead").textContent = "매달 더 내는 " + HJ.formatWon(Math.abs(r.monthlyDiff)) + "은 이렇게 바꿀 수 있어요.";
    $("convert-grid").innerHTML = monthly.map(function (it) {
      return '<div class="hj-convert-item"><span class="hj-convert-emoji" aria-hidden="true">' + EMOJI[it.key] + "</span>" +
        '<span class="hj-convert-count">' + HJ.formatNumber(it.count) + it.unit + "</span>" +
        '<span class="hj-convert-label">' + it.label + " " + HJ.formatWon(it.price) + "</span></div>";
    }).join("");
    $("convert-annual").textContent = "1년이면 " + HJ.formatWon(Math.abs(r.annualDiff)) + " · " +
      annual.map(function (it) { return it.label + " 약 " + HJ.formatNumber(it.count) + it.unit; }).join(", ") + " 정도예요.";
  }

  // ---------- 입력 연결 ----------
  var amountInput = $("amount");
  HJ.bindMoneyInput(amountInput, function (n, phase) {
    state.amount = n;
    if (phase === "blur") HJ.setMoneyValue(amountInput, n);
    render();
  });
  $("amount-range").addEventListener("input", function (e) {
    state.amount = +e.target.value;
    HJ.setMoneyValue(amountInput, state.amount);
    render();
  });
  document.querySelectorAll("#presets .hj-chip").forEach(function (b) {
    b.addEventListener("click", function () {
      state.amount = +b.dataset.preset;
      HJ.setMoneyValue(amountInput, state.amount);
      render();
    });
  });
  document.querySelectorAll('input[name="mode"]').forEach(function (radio) {
    radio.addEventListener("change", function () {
      if (!radio.checked) return;
      state.mode = radio.value;
      render();
      updateUrl();
    });
  });
  $("meal-toggle").addEventListener("change", function (e) {
    state.mealOn = e.target.checked;
    render();
  });
  HJ.bindMoneyInput($("meal"), function (n, phase) {
    state.meal = n;
    if (phase === "blur") HJ.setMoneyValue($("meal"), n);
    render();
  });

  // ---------- 링크 파라미터 ----------
  // ?salary=300 → 300만 원, ?salary=3000000 → 3,000,000원, &mode=gross, &meal=200000
  function readUrl() {
    var q = new URLSearchParams(location.search);
    var s = q.get("salary");
    if (s != null) {
      var n = HJ.parseNumber(s);
      if (n > 0) state.amount = n < 100000 ? n * 10000 : n;
    }
    if (q.get("mode") === "gross") {
      state.mode = "gross";
      document.querySelector('input[name="mode"][value="gross"]').checked = true;
    }
    var m = q.get("meal");
    if (m != null && state.mode === "gross") {
      var mv = HJ.parseNumber(m);
      state.mealOn = mv > 0;
      if (mv > 0) state.meal = mv;
      $("meal-toggle").checked = state.mealOn;
    }
    HJ.setMoneyValue(amountInput, state.amount);
    HJ.setMoneyValue($("meal"), state.meal);
  }

  function shareUrl() {
    var u = new URL(location.href);
    u.search = "";
    u.hash = "";
    var man = state.amount / 10000;
    u.searchParams.set("salary", Number.isInteger(man) ? String(man) : String(state.amount));
    if (state.mode === "gross") {
      u.searchParams.set("mode", "gross");
      if (state.mealOn) u.searchParams.set("meal", String(state.meal));
    }
    return u.toString();
  }
  function updateUrl() {
    try { history.replaceState(null, "", shareUrl()); } catch (e) {}
  }

  function status(msg) { $("share-status").textContent = msg; }

  $("btn-link").addEventListener("click", function () {
    var url = shareUrl();
    updateUrl();
    HJ.copyText(url).then(function () { status("링크를 복사했어요: " + url); }, function () { status("복사하지 못했어요. 주소창의 링크를 직접 복사해 주세요."); });
  });

  // ---------- 결과 카드 PNG (1080×1350) ----------
  function drawCard() {
    var r = state.result;
    var W = 1080, H = 1350;
    var c = document.createElement("canvas");
    c.width = W; c.height = H;
    var ctx = c.getContext("2d");
    var NAVY = "#1B2A49", RED = "#FCA5A5";

    ctx.fillStyle = NAVY;
    ctx.fillRect(0, 0, W, H);
    // 은은한 상단 장식
    ctx.fillStyle = "rgba(255,255,255,0.04)";
    ctx.beginPath(); ctx.arc(980, 80, 260, 0, Math.PI * 2); ctx.fill();

    ctx.textBaseline = "alphabetic";
    // 헤더
    HJ.roundRect(ctx, 72, 72, 64, 64, 16); ctx.fillStyle = "#FFFFFF"; ctx.fill();
    ctx.fillStyle = NAVY; ctx.font = HJ.canvasFont(800, 30); ctx.textAlign = "center";
    ctx.fillText("HJ", 104, 114);
    ctx.textAlign = "left"; ctx.fillStyle = "#FFFFFF"; ctx.font = HJ.canvasFont(800, 36);
    ctx.fillText("HJ 도구함", 152, 116);
    ctx.textAlign = "right"; ctx.fillStyle = "#CBD5E1"; ctx.font = HJ.canvasFont(600, 28);
    ctx.fillText("#01 · 2027.01.01 시행 기준", W - 72, 114);

    // 제목
    ctx.textAlign = "left";
    ctx.fillStyle = "#FFFFFF"; ctx.font = HJ.canvasFont(800, 60);
    ctx.fillText("2027년 1월 월급", 72, 240);
    ctx.fillStyle = "#C7D2E5";
    ctx.fillText("4대보험, 얼마나 달라질까?", 72, 316);

    // 기준 금액 칩
    var basis = (r.mode === "gross" ? "세전 월급 " : "기준소득월액 ") + HJ.formatMan(r.input);
    if (r.mode === "gross" && r.nontaxable) basis += " (비과세 " + HJ.formatMan(r.nontaxable) + " 제외)";
    ctx.font = HJ.canvasFont(700, 32);
    var bw = ctx.measureText(basis).width + 56;
    HJ.roundRect(ctx, 72, 352, bw, 64, 32); ctx.fillStyle = "#FFFFFF"; ctx.fill();
    ctx.fillStyle = NAVY; ctx.fillText(basis, 100, 395);

    // 메인 결과
    HJ.roundRect(ctx, 72, 452, W - 144, 300, 28); ctx.fillStyle = "rgba(255,255,255,0.08)"; ctx.fill();
    ctx.fillStyle = "#CBD5E1"; ctx.font = HJ.canvasFont(700, 32);
    ctx.fillText("2027년 1월 4대보험 본인부담 월 변화", 112, 520);
    ctx.fillStyle = r.monthlyDiff > 0 ? RED : "#5EEAD4"; ctx.font = HJ.canvasFont(800, 112);
    ctx.fillText(HJ.formatSigned(r.monthlyDiff), 112, 640);
    ctx.fillStyle = "#E2E8F0"; ctx.font = HJ.canvasFont(600, 32);
    ctx.fillText("1년이면 " + HJ.formatSigned(r.annualDiff) + "  ·  2027년 월 본인부담 합계 " + HJ.formatWon(r.total2027), 112, 708);

    // 항목별 미니 표
    var y0 = 792;
    // 오른쪽 정렬 기준 x좌표: 2026.12 | 2027.01 | 월 차이
    var cols = [112, 600, 800, W - 112];
    ctx.font = HJ.canvasFont(700, 28); ctx.fillStyle = "#94A3B8";
    ctx.textAlign = "left"; ctx.fillText("항목", cols[0], y0);
    ctx.textAlign = "right"; ctx.fillText("2026.12", cols[1], y0); ctx.fillText("2027.01", cols[2], y0); ctx.fillText("월 차이", cols[3], y0);
    var rows = r.rows.concat([{ label: "합계", y2026: r.y2026.total, y2027: r.y2027.total, diff: r.monthlyDiff, sum: true }]);
    rows.forEach(function (row, i) {
      var y = y0 + 56 + i * 58;
      if (row.sum) { ctx.strokeStyle = "rgba(255,255,255,0.25)"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(112, y - 40); ctx.lineTo(W - 112, y - 40); ctx.stroke(); }
      ctx.font = HJ.canvasFont(row.sum ? 800 : 600, 32);
      ctx.textAlign = "left"; ctx.fillStyle = "#FFFFFF"; ctx.fillText(row.label, cols[0], y);
      ctx.textAlign = "right"; ctx.fillStyle = "#E2E8F0";
      ctx.fillText(HJ.formatNumber(row.y2026), cols[1], y);
      ctx.fillText(HJ.formatNumber(row.y2027), cols[2], y);
      ctx.fillStyle = row.diff > 0 ? RED : "#5EEAD4";
      ctx.fillText(row.diff === 0 ? "0" : HJ.formatSigned(row.diff).replace("원", ""), cols[3], y);
    });

    // 현실 물가
    var conv = Calc.convert(r.monthlyDiff);
    HJ.roundRect(ctx, 72, 1118, W - 144, 120, 24); ctx.fillStyle = "#FFF3BF"; ctx.fill();
    ctx.textAlign = "left"; ctx.fillStyle = "#3F3A1D"; ctx.font = HJ.canvasFont(700, 32);
    var convParts = conv.filter(function (it) { return it.count > 0; }).map(function (it) { return it.label + " " + HJ.formatNumber(it.count) + it.unit; });
    var convText = convParts.length ? "월 차이 = " + convParts.join(" · ") : "월 차이가 예시 가격(아메리카노 4,500원)보다 작아요";
    ctx.fillText(convText, 104, 1170);
    ctx.font = HJ.canvasFont(500, 24); ctx.fillStyle = "#6B6130";
    ctx.fillText("예시 가격 기준 (아메리카노 4,500원 · 국밥 10,000원 · 치킨 22,000원)", 104, 1212);

    // 푸터
    ctx.fillStyle = "#CBD5E1"; ctx.font = HJ.canvasFont(500, 24);
    ctx.fillText("참고용 단순 시뮬레이션이며, 실제 급여·세무·투자 자문이 아닙니다.", 72, 1290);
    ctx.textAlign = "right"; ctx.fillStyle = "#FFFFFF"; ctx.font = HJ.canvasFont(700, 28);
    ctx.fillText("HJ 마켓 인텔리전스", W - 72, 1290);
    return c;
  }

  $("btn-png").addEventListener("click", function () {
    status("이미지를 만들고 있어요…");
    HJ.fontsReady().then(function () {
      var canvas = drawCard();
      var man = state.amount / 10000;
      var name = "HJ도구함_2027년1월_4대보험_" + (Number.isInteger(man) ? man + "만원" : state.amount + "원") + ".png";
      return HJ.saveCanvasPng(canvas, name);
    }).then(function (how) {
      if (how === "opened") status("새 탭에 이미지가 열렸어요. 이미지를 길게 눌러 저장하세요.");
      else if (how === "shared") status("공유 창에서 이미지 저장을 선택하세요.");
      else if (how === "failed") status("이미지를 만들지 못했어요. 잠시 뒤 다시 시도해 주세요.");
      else status("결과 카드 이미지를 저장했어요.");
    }, function () { status("이미지를 만들지 못했어요. 잠시 뒤 다시 시도해 주세요."); });
  });

  readUrl();
  render();
})();
