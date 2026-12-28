/*
 * HJ 도구함 — 공통 스크립트
 * 상단 내비게이션·푸터를 한 곳에서 렌더링하고, 숫자 포맷·링크 복사·PNG 저장 도우미를 제공합니다.
 * 새 툴을 추가하면 아래 HJ_TOOLS 목록에 한 줄만 추가하세요.
 */
(function () {
  "use strict";

  var BLOG_URL = "https://blog.naver.com/hj-intel";
  var DISCLAIMER = "참고용 단순 시뮬레이션이며, 실제 급여·세무·투자 자문이 아닙니다.";

  var HJ_TOOLS = [
    { no: "01", title: "2027년 1월 월급 실수령액 변화 계산기", path: "tools/2027-salary/", status: "live" },
    { no: "02", title: "배당금·수익금 현실 물가 환산기", path: "", status: "soon" },
    { no: "03", title: "아이 세뱃돈·아동수당 굴리기 계산기", path: "", status: "soon" }
  ];

  // 페이지 위치: 'hub' 또는 'tool'
  function basePath() {
    return document.body.getAttribute("data-hj-base") === "tool" ? "../../" : "./";
  }

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function renderNav() {
    var mount = document.querySelector("[data-hj-nav]");
    if (!mount) return;
    var base = basePath();
    var current = document.body.getAttribute("data-hj-tool") || "";
    var items = HJ_TOOLS.map(function (t) {
      if (t.status !== "live") {
        return '<span class="is-soon"><span class="hj-menu-no">#' + t.no + "</span>" + esc(t.title) + ' <small>· 예정</small></span>';
      }
      var cur = t.no === current ? ' aria-current="page"' : "";
      return '<a href="' + base + t.path + '"' + cur + '><span class="hj-menu-no">#' + t.no + "</span>" + esc(t.title) + "</a>";
    }).join("");
    mount.outerHTML =
      '<header class="hj-nav"><div class="hj-container hj-nav-inner">' +
      '<a class="hj-logo" href="' + base + '"><span class="hj-logo-mark" aria-hidden="true">HJ</span>HJ 도구함</a>' +
      '<nav class="hj-nav-links" aria-label="주요 메뉴">' +
      '<details class="hj-menu"><summary class="hj-nav-link">도구 목록 ▾</summary><div class="hj-menu-panel">' +
      '<a href="' + base + '"><span class="hj-menu-no">⌂</span>도구함 홈</a>' + items +
      "</div></details>" +
      '<a class="hj-nav-link blog" href="' + BLOG_URL + '" target="_blank" rel="noopener"><span class="hj-nav-blog-text">HJ 마켓 인텔리전스 블로그 ↗</span></a>' +
      "</nav></div></header>";
  }

  function renderFooter() {
    var mount = document.querySelector("[data-hj-footer]");
    if (!mount) return;
    var base = basePath();
    mount.outerHTML =
      '<footer class="hj-footer"><div class="hj-container">' +
      '<p class="hj-disclaimer">' + DISCLAIMER + "</p>" +
      '<div class="hj-footer-links"><a href="' + base + '">HJ 도구함 홈</a>' +
      '<a href="' + BLOG_URL + '" target="_blank" rel="noopener">HJ 마켓 인텔리전스 블로그 ↗</a></div>' +
      "<p>HJ 도구함 by HJ 마켓 인텔리전스 · 공개 법령과 정부 발표를 기준으로 만들었습니다.</p>" +
      "</div></footer>";
  }

  // 메뉴 바깥을 누르면 닫기
  document.addEventListener("click", function (e) {
    document.querySelectorAll("details.hj-menu[open]").forEach(function (d) {
      if (!d.contains(e.target)) d.removeAttribute("open");
    });
  });

  var fmt = new Intl.NumberFormat("ko-KR");
  function formatNumber(n) { return fmt.format(Math.round(n)); }
  function formatWon(n) { return fmt.format(Math.round(n)) + "원"; }
  function formatSigned(n) {
    var r = Math.round(n);
    if (r > 0) return "+" + fmt.format(r) + "원";
    if (r < 0) return "−" + fmt.format(Math.abs(r)) + "원";
    return "0원";
  }
  function formatMan(n) {
    // 3,000,000 → "300만 원", 2,236,300 → "223만 6,300원"
    var man = Math.floor(n / 10000);
    var rest = Math.round(n - man * 10000);
    if (man === 0) return fmt.format(rest) + "원";
    return fmt.format(man) + "만" + (rest ? " " + fmt.format(rest) : "") + " 원";
  }
  function parseNumber(str) {
    var digits = String(str == null ? "" : str).replace(/[^\d]/g, "");
    return digits ? parseInt(digits, 10) : 0;
  }

  // 숫자 입력창: 입력 중 콤마 자동 표시, 커서 위치 최대한 유지
  function bindMoneyInput(input, onChange) {
    input.setAttribute("inputmode", "numeric");
    input.setAttribute("autocomplete", "off");
    input.addEventListener("input", function () {
      var before = input.value;
      var caret = input.selectionStart == null ? before.length : input.selectionStart;
      var digitsRight = before.slice(caret).replace(/[^\d]/g, "").length;
      var n = parseNumber(before);
      var next = before.replace(/[^\d]/g, "") === "" ? "" : fmt.format(n);
      input.value = next;
      var pos = next.length;
      var seen = 0;
      while (pos > 0 && seen < digitsRight) {
        pos--;
        if (/\d/.test(next[pos])) seen++;
      }
      try { input.setSelectionRange(pos, pos); } catch (e) {}
      onChange(n, "input");
    });
    input.addEventListener("blur", function () {
      onChange(parseNumber(input.value), "blur");
    });
  }

  function setMoneyValue(input, n) {
    input.value = n ? fmt.format(Math.round(n)) : "";
  }

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text);
    }
    return new Promise(function (resolve, reject) {
      var ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand("copy") ? resolve() : reject(new Error("copy failed")); }
      catch (e) { reject(e); }
      document.body.removeChild(ta);
    });
  }

  // Canvas → PNG 저장. 모바일(인앱 브라우저 포함)에서는 새 탭으로 열어 길게 눌러 저장하도록 안내.
  function saveCanvasPng(canvas, filename) {
    return new Promise(function (resolve) {
      var isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
      var isMobile = isIOS || /Android/i.test(navigator.userAgent);
      function fallbackOpen(blob) {
        var url = URL.createObjectURL(blob);
        var w = window.open(url, "_blank");
        if (!w) {
          var a = document.createElement("a");
          a.href = url; a.download = filename; document.body.appendChild(a); a.click(); a.remove();
        }
        setTimeout(function () { URL.revokeObjectURL(url); }, 60000);
        resolve("opened");
      }
      canvas.toBlob(function (blob) {
        if (!blob) { resolve("failed"); return; }
        if (isMobile && navigator.canShare) {
          var file = new File([blob], filename, { type: "image/png" });
          if (navigator.canShare({ files: [file] })) {
            navigator.share({ files: [file], title: filename }).then(function () { resolve("shared"); }, function () { fallbackOpen(blob); });
            return;
          }
        }
        if (isIOS) { fallbackOpen(blob); return; }
        var url = URL.createObjectURL(blob);
        var a = document.createElement("a");
        a.href = url; a.download = filename; document.body.appendChild(a); a.click(); a.remove();
        setTimeout(function () { URL.revokeObjectURL(url); }, 10000);
        resolve("downloaded");
      }, "image/png");
    });
  }

  // Canvas 둥근 사각형
  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function canvasFont(weight, size) {
    return weight + " " + size + 'px "Pretendard Variable", Pretendard, -apple-system, "Apple SD Gothic Neo", "Noto Sans KR", sans-serif';
  }

  function fontsReady() {
    if (document.fonts && document.fonts.ready) {
      return Promise.race([document.fonts.ready, new Promise(function (r) { setTimeout(r, 1500); })]);
    }
    return Promise.resolve();
  }

  window.HJ = {
    BLOG_URL: BLOG_URL,
    DISCLAIMER: DISCLAIMER,
    TOOLS: HJ_TOOLS,
    formatNumber: formatNumber,
    formatWon: formatWon,
    formatSigned: formatSigned,
    formatMan: formatMan,
    parseNumber: parseNumber,
    bindMoneyInput: bindMoneyInput,
    setMoneyValue: setMoneyValue,
    copyText: copyText,
    saveCanvasPng: saveCanvasPng,
    roundRect: roundRect,
    canvasFont: canvasFont,
    fontsReady: fontsReady
  };

  renderNav();
  renderFooter();
})();
