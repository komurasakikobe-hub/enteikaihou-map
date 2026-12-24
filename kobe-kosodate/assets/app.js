function stn(f) { var s = window.stationText ? window.stationText(f.lat, f.lng) : ""; return s ? "<br>" + s : ""; }
// 画面の復元に使うクエリ。ga.js は配信時に defer されるため、window.ksQuery がまだ無ければ ga.js が保存した history.state を読む（634）
function ksSaved(){var h=history.state;return typeof window.ksQuery==="string"?window.ksQuery:(h&&typeof h.ksq==="string"?h.ksq:location.search)}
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
    var m = /[?&]today=(\d{4}-\d{2}-\d{2})/.exec(ksSaved());
    var d = m ? parseISO(m[1]) : new Date();
    d.setHours(0, 0, 0, 0);
    return d;
  }
  function queryParam(name) {
    var m = new RegExp("[?&]" + name + "=([^&]+)").exec(ksSaved());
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


  // 登録地点（トップで保存した地点の先頭）から直線距離を出す。一覧ページ用。
  function registeredPlace() {
    try {
      var ps = JSON.parse(localStorage.getItem("kosodate-places") || "[]") || [];
      var sel = localStorage.getItem("kosodate-place-selected");
      var x = ps.filter(function (p) { return p && (p.name || "自宅") === sel; })[0] || ps[0];
      if (x && isFinite(x.lat) && isFinite(x.lng) && x.lat > 34.4 && x.lat < 35 && x.lng > 134.7 && x.lng < 135.75) return x;
    } catch (e) {}
    return null;
  }
  function distM(a, b) {
    if (!a || !b || !isFinite(b.lat) || !isFinite(b.lng)) return null;
    var R = 6371000, p = Math.PI / 180;
    var x = (b.lng - a.lng) * p * Math.cos((a.lat + b.lat) / 2 * p), y = (b.lat - a.lat) * p;
    return Math.sqrt(x * x + y * y) * R;
  }
  function distText(m) {
    if (m == null) return "";
    var d = m < 1000 ? Math.round(m / 10) * 10 + "m" : (m / 1000).toFixed(1) + "km";
    return d + "（直線）";
  }
  function normQ(s) { return String(s || "").toLowerCase().replace(/[ァ-ヶ]/g, function (c) { return String.fromCharCode(c.charCodeAt(0) - 0x60); }).replace(/[Ａ-Ｚａ-ｚ０-９]/g, function (c) { return String.fromCharCode(c.charCodeAt(0) - 0xFEE0); }).replace(/[\s　・･\-ー]/g, ""); }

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

function ageBucketsFromText(ages){
 var set={},unknown={};
 function addYear(y){ if(y<=2)set[String(y)]=1; else if(y<=5)set["3"]=1; else if(y<=12)set.elem=1; }
 function addRange(lo,hi){ for(var y=lo;y<=hi&&y<=12;y++)addYear(y); }
 (ages||[]).forEach(function(raw){
  var s=String(raw).replace(/[～~]/g,"〜"),m;
  if(s==="0〜2歳"){addRange(0,2);return}
  if(s==="3歳〜就学前"){set["3"]=1;return}
  if(s==="小学生"){set.elem=1;return}
  if(/年齢制限なし/.test(s)){addRange(0,12);return}
  if(/未就学児・小中学生/.test(s)){addRange(0,12);return}
  // 「主に乳幼児（0〜3歳頃。区により「概ね3歳未満」）」は3歳を含むか表記上確定しないため、
  // 0〜2歳だけを対象とし、3歳（3歳〜就学前枠）は不明として残す
  if(/0〜3歳頃/.test(s)){addRange(0,2);unknown["3"]=1;return}
  // 数値範囲: 0〜3歳 / 0歳〜3歳 / 1歳〜概ね3歳未満 / 3か月〜1歳 / 生後6か月〜12歳 など
  m=s.match(/(\d+)(か月|歳)?(?:児)?〜(?:概ね|おおむね)?(\d+)歳(未満)?/);
  if(m){var lo=m[2]==="か月"?0:+m[1],hi=+m[3]-(m[4]?1:0);addRange(lo,hi);return}
  // 上限が就学前・就園前・未就学・入園前・未入園: 0歳〜就学前 / 1歳〜就学前 など
  m=s.match(/(\d+)歳(?:児)?〜(?:就学前|就園前|未就学|入園前|未入園)/);
  if(m){addRange(+m[1],5);return}
  m=s.match(/(\d+)歳〜小学生/);
  if(m){addRange(+m[1],12);return}
  // おおむね4歳未満 / 概ね3歳未満 / 1歳未満
  m=s.match(/(\d+)歳未満/);
  if(m){addRange(0,+m[1]-1);return}
  // 単独・列挙: 0歳 / 0・1歳 / プレママ・0歳（列挙は各数字を拾う）
  if(/^\d+(・\d+)*歳$/.test(s)||/・\d+歳$/.test(s)){
   s.match(/\d+/g).forEach(function(n){addYear(+n)});return}
  // 下限のみ: 0歳〜 / 0歳から / 2歳児以上 / 3歳〜
  // 上限が書かれていないため、就学前までを対象とし、小学生枠は不明として残す
  // （「年齢制限なし」と明記されたものは上で全対象にしている）
  m=s.match(/(\d+)歳(?:児)?(?:〜|から|以上)/);
  if(m){addRange(+m[1],5);unknown.elem=1;return}
  // 就学前・就園前・未就園児・乳幼児など、年齢の数字が無い表記は推測しない。
  // ただし「就学前」「未就園」等と書かれていれば小学生枠だけは対象外と読み取れる
  unknown["0"]=unknown["1"]=unknown["2"]=unknown["3"]=1;
  if(!/就学前|就園前|未就園|未就学|入園前|乳幼児/.test(s))unknown.elem=1;
 });
 return {set:set,unknown:unknown};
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
      if (age && x.event.age_set) {
        var keys = age === "0〜2歳" ? ["0", "1", "2"] : age === "3歳〜就学前" ? ["3"] : age === "小学生" ? ["elem"] : [];
        return keys.some(function (k) { return x.event.age_set.indexOf(k) >= 0; });
      }
      if (age) {
        var ks = age === "0〜2歳" ? ["0", "1", "2"] : age === "3歳〜就学前" ? ["3"] : age === "小学生" ? ["elem"] : [];
        if (!(x.event.ages || []).length) return true;
        var r = ageBucketsFromText(x.event.ages);
        return ks.some(function (k) { return r.set[k] || r.unknown[k]; });
      }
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
          "曜"
        : (x.regular ? "定例" : "");
      var ages = (e.ages && e.ages.length) ? e.ages.join("・") : e.age_status === "none_stated" ? "対象年齢の記載なし（施設に確認）" : "対象年齢未確認（施設に確認）";
      return "<li><div class=\"ev-date\">" + dateLabel +
        (isToday ? " <span class=\"today\">今日</span>" : "") + "</div>" +
        "<div><div class=\"ev-name\"><span class=\"kind\">" + esc(e.kind) + "</span>　" +
        esc(f.name) + "「" + esc(e.title) + "」</div>" +
        "<div class=\"ev-meta\">" + esc(f.ward) +
        (e.time ? "　" + esc(e.time) : "") + "　" + esc(e.booking) +
        "　対象：" + esc(ages) + (regularLabel ? "　" + esc(regularLabel) : "") + "</div>" +
        (e.note ? "<div class=\"ev-note\">" + esc(e.note) + "</div>" : "") +
        "<div class=\"ev-note\">" + (esc(f.address) + stn(f)) + "　電話 " +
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
          : "<p class=\"empty\">この期間に、条件に合う日程はありません。</p>";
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
    var qIn = document.getElementById("d-q");
    var sortSel = document.getElementById("d-sort");
    var cmpMount = document.getElementById("d-compare");
    var place = registeredPlace();
    var cmpIds = {};
    var wardParam = queryParam("ward");
    if (wardParam) wardSel.value = wardParam;
    function itemHtml(f) {
      var ages = f.accepted_ages.map(function (a) { return a + "歳児"; }).join("・");
      var meal = "給食" + (f.meal_provided ? "あり" : "なし") +
                 "・おやつ" + (f.snack_provided ? "あり" : "なし") +
                 "・一時保育" + (f.temporary_care ? "あり" : "なし");
      var site = f.website
        ? "<a href=\"" + esc(f.website) + "\" target=\"_blank\" rel=\"noopener\">公式ページ</a>"
        : "<span class=\"unconfirmed\">園のホームページは分かりません</span>";
      var dm = distM(place, f);
      return "<div class=\"facility\"><h3>" + esc(f.name) + "</h3>" +
        "<p class=\"addr\">" + esc(f.ward) + "　" + esc(f.category) + "　" + (esc(f.address) + stn(f)) +
        (dm != null ? "　<span class=\"dist\">" + distText(dm) + "</span>" : "") + "</p>" +
        "<p class=\"fmeta\">受入年齢：" + esc(ages) + "　利用方式：" + esc(f.usage_types.join("・")) +
        "　実施方法：" + esc(f.implementation_methods.join("・")) + "<br>" + esc(meal) +
        "　開始：" + esc(f.start_period) + "</p>" +
        "<p class=\"fmeta\">電話 " + esc(f.phone) +
        (f.inquiry_hours ? "（問い合わせ対応 " + esc(f.inquiry_hours) + "）" : "") +
        "　" + site + "</p>" +
        "<label class=\"cmp-check\"><input type=\"checkbox\" data-cmp=\"" + esc(f.id) + "\"" +
        (cmpIds[f.id] ? " checked" : "") + "> 比較に入れる（最大4施設）</label></div>";
    }
    function apply() {
      var rows = (data.facilities || []).filter(function (f) {
        if (wardSel.value && f.ward !== wardSel.value) return false;
        if (ageSel.value !== "" && f.accepted_ages.indexOf(+ageSel.value) < 0) return false;
        if (mealSel.value === "yes" && !f.meal_provided) return false;
        if (mealSel.value === "no" && f.meal_provided) return false;
        if (usageSel.value && f.usage_types.indexOf(usageSel.value) < 0) return false;
        if (qIn && qIn.value && normQ(f.name + f.address + f.ward).indexOf(normQ(qIn.value)) < 0) return false;
        return true;
      });
      if (sortSel && sortSel.value === "near" && place) {
        rows.sort(function (x, y) { return (distM(place, x) || 1e12) - (distM(place, y) || 1e12); });
      }
      mount.innerHTML = rows.length ? rows.map(itemHtml).join("")
        : "<p class=\"empty\">条件に合う施設はありません。絞り込みを変えてみてください。</p>";
      document.getElementById("d-count").textContent =
        "表示中 " + rows.length + "施設／全" + data.facilities.length +
        "施設（空きは施設へご確認ください）";
    }
    [wardSel, ageSel, mealSel, usageSel].forEach(function (s) {
      s.addEventListener("change", apply);
    });
    if (qIn) qIn.addEventListener("input", apply);
    if (sortSel) sortSel.addEventListener("change", apply);
    function renderCompare() {
      if (!cmpMount) return;
      var sel = (data.facilities || []).filter(function (f) { return cmpIds[f.id]; });
      if (!sel.length) { cmpMount.innerHTML = ""; return; }
      function row(label, fn) {
        return "<tr><th>" + label + "</th>" + sel.map(function (f) { return "<td>" + fn(f) + "</td>"; }).join("") + "</tr>";
      }
      cmpMount.innerHTML = "<h3>比較（" + sel.length + "施設）</h3><div class=\"cmp-wrap\"><table class=\"cmp\">" +
        row("施設", function (f) { return "<strong>" + esc(f.name) + "</strong><br>" + esc(f.ward); }) +
        row("住所", function (f) { return (esc(f.address) + stn(f)); }) +
        (place ? row("登録地点から", function (f) { return distText(distM(place, f)); }) : "") +
        row("受入年齢", function (f) { return f.accepted_ages.map(function (x) { return x + "歳児"; }).join("・"); }) +
        row("利用方式", function (f) { return esc(f.usage_types.join("・")); }) +
        row("実施方法", function (f) { return esc(f.implementation_methods.join("・")); }) +
        row("給食・おやつ・一時保育", function (f) {
          return "給食" + (f.meal_provided ? "あり" : "なし") + "／おやつ" + (f.snack_provided ? "あり" : "なし") +
            "／一時保育" + (f.temporary_care ? "あり" : "なし");
        }) +
        row("電話・問い合わせ", function (f) { return esc(f.phone) + (f.inquiry_hours ? "<br>" + esc(f.inquiry_hours) : ""); }) +
        row("開始", function (f) { return esc(f.start_period); }) +
        "</table></div><p class=\"small\">空きは載せていません。申込み前に電話で確認してください。</p>";
    }
    mount.addEventListener("change", function (ev) {
      var id = ev.target && ev.target.getAttribute && ev.target.getAttribute("data-cmp");
      if (!id) return;
      if (ev.target.checked) {
        if (Object.keys(cmpIds).length >= 4) { ev.target.checked = false; return; }
        cmpIds[id] = true;
      } else { delete cmpIds[id]; }
      renderCompare();
    });
    apply();
  }

  // ---- 児童館 121件 ----
  function renderJidokan(data) {
    var mount = document.getElementById("jidokan-mount");
    var wardSel = document.getElementById("j-ward");
    var newsSel = document.getElementById("j-news");
    var qIn = document.getElementById("j-q");
    var sortSel = document.getElementById("j-sort");
    var place = registeredPlace();
    var wardParam = queryParam("ward");
    if (wardParam) wardSel.value = wardParam;
    function itemHtml(f) {
      var news = f.newsletter_url
        ? "<a href=\"" + esc(f.newsletter_url) + "\" target=\"_blank\" rel=\"noopener\">だより" +
          (f.newsletter_issue ? "（" + esc(f.newsletter_issue) + "）" : "") + "</a>"
        : "<span class=\"unconfirmed\">おたよりは分かりません</span>";
      var site = f.site_url
        ? "<a href=\"" + esc(f.site_url) + "\" target=\"_blank\" rel=\"noopener\">公式ページ</a>"
        : "<span class=\"unconfirmed\">館のホームページは分かりません</span>";
      return "<div class=\"facility\"><h3>" + esc(f.name) + "</h3>" +
        "<p class=\"addr\">" + esc(f.ward) + "　" +
        (f.postal_code ? "〒" + esc(f.postal_code) + "　" : "") + (esc(f.address) + stn(f)) +
        "　電話 <a href=\"tel:" + esc(f.phone) + "\">" + esc(f.phone) + "</a>" +
        (distM(place, f) != null ? "　<span class=\"dist\">" + distText(distM(place, f)) + (f.coord_approx ? "・概略位置" : "") + "</span>" : "") + "</p>" +
        "<p class=\"fmeta\">運営：" +
        (f.operator ? esc(f.operator) : "<span class=\"unconfirmed\">運営法人は分かりません</span>") +
        "</p>" +
        "<p class=\"fmeta\">" + news + "　" + site +
        (f.official_ward_url ? "　<a href=\"" + esc(f.official_ward_url) +
        "\" target=\"_blank\" rel=\"noopener\">神戸市公式の区別一覧</a>" : "") + "</p></div>";
    }
    function apply() {
      var rows = (data.facilities || []).filter(function (f) {
        if (wardSel.value && f.ward !== wardSel.value) return false;
        if (newsSel.value === "yes" && !f.newsletter_url) return false;
        if (newsSel.value === "no" && f.newsletter_url) return false;
        if (qIn && qIn.value && normQ(f.name + f.address + f.ward).indexOf(normQ(qIn.value)) < 0) return false;
        return true;
      });
      if (sortSel && sortSel.value === "near" && place) {
        rows.sort(function (x, y) { return (distM(place, x) || 1e12) - (distM(place, y) || 1e12); });
      }
      mount.innerHTML = rows.length ? rows.map(itemHtml).join("")
        : "<p class=\"empty\">条件に合う児童館はありません。絞り込みを変えてみてください。</p>";
      document.getElementById("j-count").textContent =
        "表示中 " + rows.length + "件／全" + data.facilities.length +
        "件";
    }
    [wardSel, newsSel].forEach(function (s) { s.addEventListener("change", apply); });
    if (qIn) qIn.addEventListener("input", apply);
    if (sortSel) sortSel.addEventListener("change", apply);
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
