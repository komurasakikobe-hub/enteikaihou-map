// 神戸市子育て地域サイト 試作 共通JS
// データは build.py が data/*.json と各ページ埋め込みJSONの両方を生成する。
// http配信時は data/*.json を優先し、file:// では埋め込みJSONを読む。
(function () {
  "use strict";
  var WD = ["日", "月", "火", "水", "木", "金", "土"];

  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function iso(d) { return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); }
  function parseISO(s) { var p = s.split("-"); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  // 検証用: ?today=2027-01-07 で基準日を差し替えられる（通常は端末の日付）
  function today() {
    var m = /[?&]today=(\d{4}-\d{2}-\d{2})/.exec(location.search);
    var d = m ? parseISO(m[1]) : new Date();
    d.setHours(0, 0, 0, 0);
    return d;
  }
  function queryParam(name) {
    var m = new RegExp("[?&]" + name + "=([^&]+)").exec(location.search);
    return m ? decodeURIComponent(m[1]) : "";
  }
  function embedded(id) {
    var el = document.getElementById(id);
    if (!el) return null;
    try { return JSON.parse(el.textContent); } catch (e) { return null; }
  }
  function loadData(id, path) {
    var fallback = embedded(id);
    if (location.protocol === "file:" || !window.fetch) return Promise.resolve(fallback);
    return fetch(path).then(function (r) {
      if (!r.ok) throw new Error(r.status);
      return r.json();
    }).catch(function () { return fallback; });
  }

  // ---- トップ「今日・今週行ける」（園庭開放＋児童館イベント） ----
  function expandEvents(data, base) {
    // 日付指定分は全件、曜日定例分は今日＋今週1行にまとめる。
    // 終わった日程（基準日より前）と valid_until を過ぎた行事は落とす＝自動非表示。
    // 日付が確定していない行事（undated）は別枠へ回す。
    var out = [], undated = [];
    (data.facilities || []).forEach(function (f) {
      (f.events || []).forEach(function (e) {
        if (e.valid_until && parseISO(e.valid_until) < base) return;
        if (e.undated) { undated.push({ facility: f, event: e }); return; }
        (e.dates || []).forEach(function (ds) {
          var d = parseISO(ds);
          if (d >= base) out.push({ date: d, facility: f, event: e, regular: false });
        });
        if (e.days && e.days.length) {
          if (e.days.indexOf(base.getDay()) >= 0) {
            out.push({ date: new Date(base), facility: f, event: e, regular: true });
          }
          for (var i = 1; i <= 7; i++) {
            var d = new Date(base.getFullYear(), base.getMonth(), base.getDate() + i);
            if (e.days.indexOf(d.getDay()) >= 0) {
              if (!e.valid_until || d <= parseISO(e.valid_until)) {
                out.push({ date: d, facility: f, event: e, regular: true, grouped: true });
              }
              break;
            }
          }
        }
      });
    });
    out.sort(function (a, b) {
      return a.date - b.date || String(a.event.time).localeCompare(String(b.event.time));
    });
    return { dated: out, undated: undated };
  }

  function renderTop(data) {
    var base = today();
    var expanded = expandEvents(data, base);
    var all = expanded.dated, undatedAll = expanded.undated;
    var wardSel = document.getElementById("f-ward");
    var ageSel = document.getElementById("f-age");
    var kindSel = document.getElementById("f-kind");
    var sections = [
      { id: "list-today", test: function (d) { return iso(d) === iso(base); } },
      { id: "list-week", test: function (d) {
          var diff = (d - base) / 86400000; return diff >= 1 && diff <= 7; } },
      { id: "list-later", test: function (d) { return (d - base) / 86400000 > 7; } }
    ];
    function match(x) {
      var ward = wardSel.value, age = ageSel.value, kind = kindSel.value;
      if (ward && x.facility.ward !== ward) return false;
      if (kind && x.event.kind !== kind) return false;
      if (age === "記載なし") return !(x.event.ages && x.event.ages.length);
      if (age) return (x.event.ages || []).indexOf(age) >= 0;
      return true;
    }
    function itemHtml(x) {
      var f = x.facility, e = x.event, d = x.date;
      var isToday = d && iso(d) === iso(base);
      var dateLabel = !d ? "日付未確定"
        : x.grouped ? "定例"
        : (d.getMonth() + 1) + "/" + d.getDate() + "（" + WD[d.getDay()] + "）";
      var regularLabel = x.grouped
        ? "定例：" + e.days.map(function (wd) { return WD[wd]; }).join("・") +
          "曜（各日の実施は未確認）"
        : (x.regular ? "定例（各日の実施は未確認）" : "");
      var ages = (e.ages && e.ages.length) ? e.ages.join("・") : "年齢の記載なし";
      return "<li><div class=\"ev-date\">" + dateLabel +
        (isToday ? " <span class=\"today\">今日</span>" : "") + "</div>" +
        "<div><div class=\"ev-name\"><span class=\"kind\">" + esc(e.kind) + "</span>　" +
        esc(f.name) + "「" + esc(e.title) + "」</div>" +
        "<div class=\"ev-meta\">" + esc(f.ward) +
        (e.time ? "　" + esc(e.time) : "") + "　" + esc(e.booking) +
        "　対象：" + esc(ages) + (regularLabel ? "　" + esc(regularLabel) : "") + "</div>" +
        (e.note ? "<div class=\"ev-note\">" + esc(e.note) + "</div>" : "") +
        "<div class=\"ev-note\">" + esc(f.address) + "　電話 " +
        "<a href=\"tel:" + esc(f.phone) + "\">" + esc(f.phone) + "</a>　" +
        "<a href=\"" + esc(e.source) + "\" target=\"_blank\" rel=\"noopener\">出典</a></div>" +
        "</div></li>";
    }
    function apply() {
      var rows = all.filter(match);
      var undated = undatedAll.filter(match);
      sections.forEach(function (s) {
        var el = document.getElementById(s.id);
        var part = rows.filter(function (x) { return s.test(x.date); });
        el.innerHTML = part.length
          ? "<ul class=\"events\">" + part.map(itemHtml).join("") + "</ul>"
          : "<p class=\"empty\">この期間に、条件に合う確認済みの日程はありません。</p>";
      });
      var uEl = document.getElementById("list-undated");
      uEl.innerHTML = undated.length
        ? "<ul class=\"events\">" + undated.map(itemHtml).join("") + "</ul>"
        : "<p class=\"empty\">条件に合う、日付未確定の行事はありません。</p>";
      document.getElementById("count").textContent =
        "表示中 " + (rows.length + undated.length) + "件（うち日付未確定 " + undated.length +
        "件。基準日 " + iso(base) + "。終わった日程は自動で表示しません）";
    }
    [wardSel, ageSel, kindSel].forEach(function (s) { s.addEventListener("change", apply); });
    apply();
  }

  // ---- こども誰でも通園 138施設 ----
  function renderDaretsu(data) {
    var mount = document.getElementById("daretsu-mount");
    var wardSel = document.getElementById("d-ward");
    var ageSel = document.getElementById("d-age");
    var mealSel = document.getElementById("d-meal");
    var usageSel = document.getElementById("d-usage");
    var wardParam = queryParam("ward");
    if (wardParam) wardSel.value = wardParam;
    function itemHtml(f) {
      var ages = f.accepted_ages.map(function (a) { return a + "歳児"; }).join("・");
      var meal = "給食" + (f.meal_provided ? "あり" : "なし") +
                 "・おやつ" + (f.snack_provided ? "あり" : "なし") +
                 "・一時保育" + (f.temporary_care ? "あり" : "なし");
      var site = f.website
        ? "<a href=\"" + esc(f.website) + "\" target=\"_blank\" rel=\"noopener\">園HP</a>"
        : "<span class=\"unconfirmed\">園HP未確認（公式一覧に記載なし）</span>";
      return "<div class=\"facility\"><h3>" + esc(f.name) + "</h3>" +
        "<p class=\"addr\">" + esc(f.ward) + "　" + esc(f.category) + "　" + esc(f.address) + "</p>" +
        "<p class=\"fmeta\">受入年齢：" + esc(ages) + "　利用方式：" + esc(f.usage_types.join("・")) +
        "　実施方法：" + esc(f.implementation_methods.join("・")) + "<br>" + esc(meal) +
        "　開始：" + esc(f.start_period) + "</p>" +
        "<p class=\"fmeta\">電話 " + esc(f.phone) +
        (f.inquiry_hours ? "（問い合わせ対応 " + esc(f.inquiry_hours) + "）" : "") +
        "　" + site + "</p></div>";
    }
    function apply() {
      var rows = (data.facilities || []).filter(function (f) {
        if (wardSel.value && f.ward !== wardSel.value) return false;
        if (ageSel.value !== "" && f.accepted_ages.indexOf(+ageSel.value) < 0) return false;
        if (mealSel.value === "yes" && !f.meal_provided) return false;
        if (mealSel.value === "no" && f.meal_provided) return false;
        if (usageSel.value && f.usage_types.indexOf(usageSel.value) < 0) return false;
        return true;
      });
      mount.innerHTML = rows.length ? rows.map(itemHtml).join("")
        : "<p class=\"empty\">条件に合う施設はありません。絞り込みを変えてみてください。</p>";
      document.getElementById("d-count").textContent =
        "表示中 " + rows.length + "施設／全" + data.facilities.length +
        "施設（公式一覧2026-10-01版、取得2026-12-17。空き状況は載せていません）";
    }
    [wardSel, ageSel, mealSel, usageSel].forEach(function (s) {
      s.addEventListener("change", apply);
    });
    apply();
  }

  // ---- 児童館 121件 ----
  function renderJidokan(data) {
    var mount = document.getElementById("jidokan-mount");
    var wardSel = document.getElementById("j-ward");
    var newsSel = document.getElementById("j-news");
    var wardParam = queryParam("ward");
    if (wardParam) wardSel.value = wardParam;
    function itemHtml(f) {
      var news = f.newsletter_url
        ? "<a href=\"" + esc(f.newsletter_url) + "\" target=\"_blank\" rel=\"noopener\">だより" +
          (f.newsletter_issue ? "（" + esc(f.newsletter_issue) + "）" : "") + "</a>"
        : "<span class=\"unconfirmed\">だより未確認</span>";
      var site = f.site_url
        ? "<a href=\"" + esc(f.site_url) + "\" target=\"_blank\" rel=\"noopener\">館サイト</a>"
        : "<span class=\"unconfirmed\">館サイトURL未確認</span>";
      return "<div class=\"facility\"><h3>" + esc(f.name) + "</h3>" +
        "<p class=\"addr\">" + esc(f.ward) + "　" +
        (f.postal_code ? "〒" + esc(f.postal_code) + "　" : "") + esc(f.address) +
        "　電話 <a href=\"tel:" + esc(f.phone) + "\">" + esc(f.phone) + "</a></p>" +
        "<p class=\"fmeta\">運営：" +
        (f.operator ? esc(f.operator) : "<span class=\"unconfirmed\">運営法人未確認</span>") +
        "</p>" +
        "<p class=\"fmeta\">" + news + "　" + site +
        "　<a href=\"" + esc(f.official_ward_url) +
        "\" target=\"_blank\" rel=\"noopener\">神戸市公式の区別一覧</a></p></div>";
    }
    function apply() {
      var rows = (data.facilities || []).filter(function (f) {
        if (wardSel.value && f.ward !== wardSel.value) return false;
        if (newsSel.value === "yes" && !f.newsletter_url) return false;
        if (newsSel.value === "no" && f.newsletter_url) return false;
        return true;
      });
      mount.innerHTML = rows.length ? rows.map(itemHtml).join("")
        : "<p class=\"empty\">条件に合う児童館はありません。絞り込みを変えてみてください。</p>";
      document.getElementById("j-count").textContent =
        "表示中 " + rows.length + "件／全" + data.facilities.length +
        "件（公式区別一覧、取得2026-12-17。だよりリンクは確認できた分のみ）";
    }
    [wardSel, newsSel].forEach(function (s) { s.addEventListener("change", apply); });
    apply();
  }

  document.addEventListener("DOMContentLoaded", function () {
    if (document.getElementById("list-today")) {
      loadData("top-data", "data/top-events.json").then(renderTop);
    }
    if (document.getElementById("daretsu-mount")) {
      loadData("daretsu-data", "data/daretsu.json").then(renderDaretsu);
    }
    if (document.getElementById("jidokan-mount")) {
      loadData("jidokan-data", "data/jidokan.json").then(renderJidokan);
    }
  });
})();
