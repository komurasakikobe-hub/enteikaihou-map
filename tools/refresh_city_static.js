#!/usr/bin/env node
// 市ページ（city-data を埋め込んだ *.html）の静的本文を、基準日（日本時間）で作り直す。
//   node tools/refresh_city_static.js <サイトのフォルダ> [YYYY-MM-DD]
// ・今日／今週末：ページ自身の描画スクリプトを基準日で実行した結果を書き込む（JS実行時は従来どおり差し替わる）
// ・近い日程：基準日以降の日付指定の行事だけ。基準日より前の日付は静的本文に出さない
// HTMLを再生成・差し替えた後は必ず実行する。公開時は kosodate-map の pages.yml が毎回実行する。
"use strict";
const fs = require("fs"), path = require("path"), vm = require("vm");

const dir = process.argv[2];
const day = process.argv[3] ||
  new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Tokyo" }).format(new Date());
if (!dir || !/^\d{4}-\d{2}-\d{2}$/.test(day)) {
  console.error("usage: node refresh_city_static.js <dir> [YYYY-MM-DD]");
  process.exit(2);
}
const WD = "日月火水木金土";
const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g,
  c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const label = k => `${+k.slice(5, 7)}/${+k.slice(8)}（${WD[new Date(k + "T00:00:00Z").getUTCDay()]}）`;

function render(html) {
  const data = html.match(/<script type="application\/json" id="city-data">([\s\S]*?)<\/script>/)[1];
  const code = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)]
    .map(m => m[1]).find(s => s.includes('getElementById("today-head")'));
  if (!code) throw new Error("描画スクリプトが見つからない");
  const els = {};
  const document = {
    getElementById: id => els[id] || (els[id] = { textContent: id === "city-data" ? data : "", innerHTML: "" }),
    addEventListener() {},
  };
  const fixed = new Date(`${day}T12:00:00`).getTime();
  class FixedDate extends Date {
    constructor(...a) { if (a.length) super(...a); else super(fixed); }
  }
  vm.runInNewContext(code, { document, window: {}, localStorage: { getItem: () => null }, Date: FixedDate });
  return { els, data: JSON.parse(data) };
}

function upcoming(facilities, limit = 24) {
  const rows = [];
  for (const f of facilities) for (const e of f.events || []) {
    if (e.undated) continue;
    const d = (e.dates || []).filter(x => x >= day && !(e.valid_until && e.valid_until < x)).sort()[0];
    if (d) rows.push({ d, f, e });
  }
  rows.sort((a, b) => a.d.localeCompare(b.d));
  return rows.slice(0, limit).map(({ d, f, e }) =>
    `<li><span class="city-date">${label(d)}</span> <a href="index.html?facility=${encodeURIComponent(f.id)}">${esc(f.name)}</a>「${esc(e.title)}」` +
    (/^https?:\/\//.test(e.source || "") ? ` <a href="${esc(e.source)}" target="_blank" rel="noopener">公式</a>` : "") +
    `</li>`).join("") || "<li>この後の日付で確認できた行事は載っていません。</li>";
}

let count = 0;
for (const name of fs.readdirSync(dir).filter(n => n.endsWith(".html")).sort()) {
  const file = path.join(dir, name);
  const html = fs.readFileSync(file, "utf8");
  if (!html.includes('id="city-data"') || !html.includes('id="today-list"')) continue;
  const { els, data } = render(html);
  let out = html;
  const put = (re, body) => {
    if (!re.test(out)) throw new Error(`${name}: 置き換え先が無い ${re}`);
    out = out.replace(re, (m, open, old, close) => open + body + close);
  };
  for (const k of ["today", "weekend"]) {
    put(new RegExp(`(<h2 id="${k}-head">)([\\s\\S]*?)(</h2>)`), els[`${k}-head`].textContent);
    // 一覧の中に <ul> は入らないので最初の </ul> まで
    put(new RegExp(`(<ul class="city-events" id="${k}-list">)([\\s\\S]*?)(</ul>)`), els[`${k}-list`].innerHTML);
  }
  put(/(<h2>近い日程<\/h2>\s*<ul class="city-events">)([\s\S]*?)(<\/ul>)/, upcoming(data));
  out = out.replace(/<noscript><p>今日・今週末の一覧は[^<]*<\/p><\/noscript>/,
    `<noscript><p>今日・今週末の一覧は${label(day)}時点の内容です。JavaScriptが有効な場合は、開いた日の内容に差し替わります。</p></noscript>`);
  if (out !== html) fs.writeFileSync(file, out);
  count++;
  console.log(`${name}: 基準日 ${day}`);
}
if (!count) { console.error("対象ページが0件"); process.exit(1); }
