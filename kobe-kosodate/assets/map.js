// 関西子育てマップ 地図中心トップ（v14 実相談反映：集約・ピン上限・淡い点 2026-12-17）
// 画面の復元に使うクエリ。ga.js は配信時に defer されるため、window.ksQuery がまだ無ければ ga.js が保存した history.state を読む（634）
function ksSaved(){var h=history.state;return typeof window.ksQuery==="string"?window.ksQuery:(h&&typeof h.ksq==="string"?h.ksq:location.search)}
(function(){
"use strict";
var SITE_VERSION="2026.12.27-109";
var WD=["日","月","火","水","木","金","土"];
var HOL=new Set(["2026-12-29","2026-12-30","2026-12-31","2027-01-01","2027-01-02","2027-01-03","2027-01-11","2027-02-11","2027-02-23","2027-03-21","2027-03-22"]);
var REGULAR_UNTIL="2027-01-31"; // 曜日定例の投影上限（出典確認済み期間を超えて無期限に出さない）
function pad(n){return (n<10?"0":"")+n}
function iso(d){return d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate())}
function parseISO(s){var m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s||""));if(!m)return new Date(NaN);var d=new Date(+m[1],+m[2]-1,+m[3]);return(d.getFullYear()===+m[1]&&d.getMonth()===+m[2]-1&&d.getDate()===+m[3])?d:new Date(NaN)}
function esc(s){return String(s==null?"":s).replace(/[&<>\"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
function cleanNote(n){if(!n)return"";var a=String(n).split("。").filter(function(x){return x&&!/抽出|取得|転記|未確認|テキスト|だより|確認でき|市の定例情報|各日の実施|記載なし|明記なし|出典は|収録|要再確認|推測/.test(x)});return a.length?a.join("。")+"。":""}
function today(){var m=/[?&]today=(\d{4}-\d{2}-\d{2})/.exec(ksSaved());var d=m?parseISO(m[1]):new Date();if(isNaN(d.getTime()))d=new Date();d.setHours(0,0,0,0);return d}
var BASE=today(), NOW=new Date();
function addDays(d,n){return new Date(d.getFullYear(),d.getMonth(),d.getDate()+n)}
function lab(d){return (d.getMonth()+1)+"/"+d.getDate()+"（"+WD[d.getDay()]+")"}
function safeUrl(u){return /^https?:\/\//.test(u||"")?u:""}
function ga(ev,params){try{if(window.gtag)gtag("event",ev,params||{})}catch(e){}}
function normQ(s){return String(s||"").toLowerCase().replace(/[ァ-ヶ]/g,function(c){return String.fromCharCode(c.charCodeAt(0)-0x60)}).replace(/[Ａ-Ｚａ-ｚ０-９]/g,function(c){return String.fromCharCode(c.charCodeAt(0)-0xFEE0)}).replace(/[\s　・･\-ー]/g,"")}
document.addEventListener("click",function(ev){var a=ev.target&&ev.target.closest?ev.target.closest("a"):null;if(!a)return;
 var h=a.getAttribute("href")||"";
 if(h.indexOf("tel:")===0)ga("official_link",{type:"call"});
 else if(h.indexOf("google.com/maps/dir")>=0)ga("official_link",{type:"directions"});
 else if(/^https?:/.test(h)&&h.indexOf("calendar.google.com")<0)ga("official_link",{host:(h.split("/")[2]||"")});});

var TOP=JSON.parse(document.getElementById("top-data").textContent);
var DARE=JSON.parse(document.getElementById("daretsu-data").textContent);
var JIDO={facilities:[]}; try{JIDO=JSON.parse(document.getElementById("jidokan-data").textContent)}catch(e){}
var HYOGO={facilities:[]}; try{HYOGO=JSON.parse(document.getElementById("hyogo-data").textContent)}catch(e){}
var EN={facilities:[]}; try{EN=JSON.parse(document.getElementById("en-data").textContent)}catch(e){}
var HIROBA={facilities:[]}; try{HIROBA=JSON.parse(document.getElementById("hiroba-data").textContent)}catch(e){}
var NEXT={facilities:[]}; try{NEXT=JSON.parse(document.getElementById("next-data").textContent)}catch(e){}
var ADM=null; try{ADM=JSON.parse(document.getElementById("admission-data").textContent)}catch(e){}

// ---- 施設統合：同一施設（同名）の園庭開放・児童館・誰でも通園を1つに ----
var FAC=[],byName={};
var LINK_KEYS=["hp_url","event_url","hp_label","event_label","website","site_url","official_ward_url","newsletter_url","url"];
function linkFields(o){var r={};if(o)LINK_KEYS.forEach(function(k){if(o[k])r[k]=o[k]});return r}
function mergeLinks(f,o){if(o)LINK_KEYS.forEach(function(k){if(!f[k]&&o[k])f[k]=o[k]})}
function applyRoles(f,o){if(o.roles){["daretsu","jidokan","en","hiroba","other","byouji"].forEach(function(k){
   if(o.roles[k]&&!f[k])f[k]=o.roles[k]})}
  if(o.services&&o.services.length){f.services=f.services||[];
   o.services.forEach(function(s){if(!f.services.some(function(x){return x.label===s.label}))f.services.push(s)})}
  if(o.source_url&&!f.source_url)f.source_url=o.source_url}
function fac(o){o.city=o.city||"神戸市";var key=o.city+"|"+o.name+"|"+(o.ward||"");if(byName[key]){var f=byName[key];
  if(o.events)f.events=f.events.concat(o.events); if(o.daretsu)f.daretsu=o.daretsu; if(o.jidokan)f.jidokan=o.jidokan; if(o.byouji)f.byouji=o.byouji;
  if(o.hyogo)f.hyogo=o.hyogo; if(o.en)f.en=o.en; if(o.hiroba)f.hiroba=o.hiroba; if(o.category&&!f.category)f.category=o.category; mergeLinks(f,o);
  applyRoles(f,o);
  if(!f.phone&&o.phone)f.phone=o.phone; if(!f.lat&&o.lat){f.lat=o.lat;f.lng=o.lng}
  if(!f.checked&&o.checked)f.checked=o.checked; return f}
  o.events=o.events||[];applyRoles(o,o);FAC.push(o);byName[key]=o;return o}
(TOP.facilities||[]).forEach(function(f){fac(Object.assign({id:(typeof f.id==="number"?"t"+f.id:f.id),city:f.city,name:f.name,ward:f.ward,address:f.address,phone:f.phone,lat:f.lat,lng:f.lng,events:f.events||[],daretsu:null,jidokan:null,checked:f.checked,category:f.category,roles:f.roles,services:f.services,source_url:f.source_url,coord_level:f.coord_level},linkFields(f)))});
(JIDO.facilities||[]).forEach(function(f){fac(Object.assign({id:f.id,name:f.name,ward:f.ward,address:f.address,phone:f.phone,lat:f.lat,lng:f.lng,events:[],daretsu:null,jidokan:f,checked:f.checked_at||(JIDO.meta&&JIDO.meta.fetched_at)},linkFields(f)))});
(DARE.facilities||[]).forEach(function(f){fac(Object.assign({id:f.id,name:f.name,ward:f.ward,address:f.address,phone:f.phone,lat:f.lat,lng:f.lng,events:[],daretsu:f,jidokan:null,checked:DARE.meta&&DARE.meta.fetched_at},linkFields(f)))});
(HYOGO.facilities||[]).forEach(function(f){fac(Object.assign({id:f.id,city:f.city,name:f.name,ward:"",address:f.address,phone:f.phone,lat:f.lat,lng:f.lng,events:[],daretsu:null,jidokan:null,hyogo:f,checked:HYOGO.meta&&HYOGO.meta.checked},linkFields(f)))});
// 神戸市の園（保育所・幼稚園・認定こども園・地域型保育）全9区。
// 以前は園データが東灘区の園庭開放32園だけで、他区の園は誰でも通園に
// 入っている分だけ「誰」ピンで出ていた（2026-12-17 本人報告）。
function normName(s){return String(s||"").replace(/＆/g,"&").replace(/[\s　]/g,"").replace(/^(幼保連携型認定こども園|幼稚園型認定こども園|認定こども園)/,"")}
function streetOf(a){return String(a||"").replace(/^神戸市[^区]+区/,"").replace(/[\s　]/g,"")}
function phoneDigits(p){return String(p||"").replace(/\D/g,"").replace(/^078/,"")}
(EN.facilities||[]).forEach(function(f){
 var hit=null;
 FAC.forEach(function(x){if(hit||x.city!=="神戸市"||x.ward!==f.ward)return;
  if(normName(x.name)===normName(f.name)||(streetOf(x.address)===streetOf(f.address)&&phoneDigits(f.phone)&&phoneDigits(x.phone)===phoneDigits(f.phone)))hit=x});
 if(hit&&hit.en&&normName(hit.en.name)!==normName(f.name))hit=null; // 同住所・同電話でも別の園は上書きしない
 if(hit){hit.en=f;mergeLinks(hit,f);if(!hit.phone&&f.phone)hit.phone=f.phone;if(!hit.lat&&f.lat){hit.lat=f.lat;hit.lng=f.lng}
  if(!hit.checked&&EN.meta&&EN.meta.checked)hit.checked=EN.meta.checked;return}
 fac(Object.assign({id:f.id,name:f.name,ward:f.ward,address:f.address,phone:f.phone,lat:f.lat,lng:f.lng,events:[],daretsu:null,jidokan:null,en:f,checked:EN.meta&&EN.meta.checked},linkFields(f)))});
(NEXT.facilities||[]).forEach(function(f){fac(Object.assign({id:f.id,city:f.city,name:f.name,ward:"",address:f.address,phone:f.phone,lat:f.lat,lng:f.lng,events:[],daretsu:null,jidokan:null,hiroba:f.hiroba,category:f.category,checked:f.checked,source_url:f.source_url,coord_level:f.coord_level},linkFields(f)))});
(HIROBA.facilities||[]).forEach(function(f){fac(Object.assign({id:f.id,name:f.name,ward:f.ward,address:f.address,phone:f.phone,lat:f.lat,lng:f.lng,events:f.events||[],daretsu:null,jidokan:null,hiroba:f,category:f.category,checked:HIROBA.meta&&HIROBA.meta.checked},linkFields(f)))});
// 同一座標のピン重なりを微小オフセットで回避（表示位置のみ）
var seenCoord={};
FAC.forEach(function(f){if(!f.lat)return;var k=f.lat.toFixed(5)+","+f.lng.toFixed(5);var n=seenCoord[k]||0;seenCoord[k]=n+1;
 f.dlat=f.lat+(n?0.00012*Math.cos(n*2.4):0);f.dlng=f.lng+(n?0.00012*Math.sin(n*2.4):0)});

// 開館曜日（v26項目5）: 子育てひろばは公式hoursから構造化したopen、
// 児童館は神戸市公式の原則（月〜土9:30〜17:00、日曜・祝日・年末年始休館）。
// 鶴甲・すずらんだい児童館は公式案内で「開館日時が異なる」とあるが詳細未確認のため
// 曜日を問わずunknownとし、開いている件数に入れない。垂水児童館の第4日曜も未確認。
var JIDO_OPEN_UNKNOWN_SUN=["鶴甲児童館","すずらんだい児童館"];
function nthSunday(d){return Math.floor((d.getDate()-1)/7)+1}
function openStatus(f,d){ // "open"|"closed"|"unknown"|null(対象外)
 var k=iso(d),dow=d.getDay(),hol=HOL.has(k);
 if(f.name==="北須磨児童館"&&k==="2026-12-28")return"closed"; // 館だより2026年12月号：大掃除で休み
 if(f.name==="桃山台児童館"&&k==="2026-12-28")return"closed"; // 館だより2026年12月号：12/28～1/3閉館
 if(f.name==="本多聞児童館"&&k==="2026-12-28")return"closed"; // 館だより2026年12月号：なかよし広場はお休み
 if(f.name==="すずらんだい児童館"&&(k==="2026-12-28"||k==="2027-01-04"))return"closed"; // 館だより2026年12月号：12/28～1/4休館
 if(f.name==="新開地アートひろば「てててパーク」"&&(k==="2026-12-28"||k==="2027-01-04"))return"closed"; // 神戸市の施設案内：12/28～1/4休館
 if(f.name==="おやこふらっとひろば東灘"&&k==="2026-12-28")return"unknown"; // 東灘区の案内：午前中のみ
 if(f.name==="おやこふらっとひろば東灘"&&k==="2027-01-04")return"closed"; // 東灘区の案内：年始は1/5の13時から
 var openInfo=(f.hiroba&&f.hiroba.open)||(f.jidokan&&f.jidokan.open);
 if(openInfo){
  if(f.name.indexOf("こべっこランド")>=0&&HOL.has(iso(addDays(d,-1)))&&addDays(d,-1).getDay()===1)return"closed"; // 月曜祝日の翌日は休み
  if(hol)return"unknown"; // 祝日・年末年始は施設により異なる
  var o=openInfo;
  if(o.closed_days)return o.closed_days.indexOf(dow)>=0?"closed":"open";
  if(o.days&&o.days.length)return o.days.indexOf(dow)>=0?"open":"closed";
  if(dow===0&&o.nth_sunday===nthSunday(d))return"open";
  return"unknown"}
 if(f.jidokan&&f.city==="神戸市"){
  if(JIDO_OPEN_UNKNOWN_SUN.indexOf(f.name)>=0)return"unknown"; // 開館日時が異なる2館は曜日を問わず未確認
  if(dow===0||hol){
   if(f.name==="垂水児童館"&&dow===0&&nthSunday(d)===4)return"unknown";
   return"closed"}
  return"open"}
 return null}
function eventsOn(f,d){
 var k=iso(d);
 return f.events.filter(function(e){
  if(e.undated)return false;
  if(e.valid_from&&parseISO(e.valid_from)>d)return false;
  if(e.valid_until&&parseISO(e.valid_until)<d)return false;
  if((e.dates||[]).indexOf(k)>=0)return true;
  if(e.days&&e.days.length&&e.days.indexOf(d.getDay())>=0&&!HOL.has(k)&&k<=REGULAR_UNTIL)return true;
  return false})}
function nextEvent(f){for(var i=0;i<=60;i++){var d=addDays(BASE,i);var evs=eventsOn(f,d);if(evs.length)return{date:d,events:evs}}return null}
FAC.forEach(function(f){f.today=eventsOn(f,BASE);f.tomorrow=eventsOn(f,addDays(BASE,1));f.next=nextEvent(f);
 f.kinds={};f.events.forEach(function(e){f.kinds[e.kind]=1});if(f.daretsu)f.kinds["誰でも通園"]=1;if(f.jidokan)f.kinds["児童館"]=1;if(f.hyogo)f.kinds["子育て施設"]=1;if(f.en)f.kinds["園"]=1;if(f.hiroba)f.kinds[f.hiroba.other?"その他":"子育てひろば"]=1;if(f.other)f.kinds["その他"]=1});

// ---- 時刻・予約・年齢の構造化 ----
// [round8-time-start]
var _ptCache={};
// parseTime: 原文の最初/最後の時刻と複合かどうか（並び順・原文表示の判定用）。
// 開催中/本日終了の判定には使わない。複合時刻（曜日・対象別）では
// 最初開始〜最後終了が連続していないため、そのまま判定すると誤る
// （レゴランド平日18時終了なのに19時まで開催中、閉館中も開催中等）。
function parseTime(t){if(!t)return{start:null,end:null,sessions:null,complex:false};
 if(_ptCache[t])return _ptCache[t];
 var raw=String(t),out=raw.replace(/[（(][^）)]*[）)]/g,"").trim();
 function mins(s){var p=s.split(":");return +p[0]*60+ +p[1]}
 var RANGE=/(\d{1,2}:\d{2})\s*[–\-〜~～]\s*(\d{1,2}:\d{2})/g;
 var sessions=null,mm;
 if(/^(?:\d{1,2}:\d{2}\s*[–\-〜~～]\s*\d{1,2}:\d{2}\s*[／\/・、,]\s*)*\d{1,2}:\d{2}\s*[–\-〜~～]\s*\d{1,2}:\d{2}$/.test(out)){
  sessions=[];
  while((mm=RANGE.exec(out))){var st=mins(mm[1]),en=mins(mm[2]);sessions.push({start:st,end:en>st?en:null})}
 }else if(/^(?:\d{1,2}:\d{2}\s*[／\/・、,]\s*)+\d{1,2}:\d{2}$/.test(out)){
  var dur=/各回約(\d+)分/.exec(raw);
  sessions=out.match(/\d{1,2}:\d{2}/g).map(function(s){var st2=mins(s);return{start:st2,end:dur?st2+ +dur[1]:null,startOnly:true}});
 }else if(/^\d{1,2}:\d{2}$/.test(out)){
  sessions=[{start:mins(out),end:null,startOnly:true}];
 }else if(/^(?:[①②③④⑤]|第\d+部)\s*\d{1,2}:\d{2}\s*[–\-〜~～]\s*\d{1,2}:\d{2}(?:\s*[／\/・、, ]\s*(?:[①②③④⑤]|第\d+部)\s*\d{1,2}:\d{2}\s*[–\-〜~～]\s*\d{1,2}:\d{2})*$/.test(out)){
  sessions=[];
  while((mm=RANGE.exec(out))){var st3=mins(mm[1]),en3=mins(mm[2]);sessions.push({start:st3,end:en3>st3?en3:null})}
 }
 if(sessions&&sessions.length){
  sessions.sort(function(a,b){return a.start-b.start});
  return _ptCache[t]={start:sessions[0].start,
   end:sessions[sessions.length-1].end,sessions:sessions,complex:false}}
 var ms=out.match(/\d{1,2}:\d{2}/g)||raw.match(/\d{1,2}:\d{2}/g);
 if(!ms)return _ptCache[t]={start:null,end:null,sessions:null,complex:true};
 var v=ms.map(mins),start=v[0],end=null;
 if(v.length>1){end=Math.max.apply(null,v);if(end<=start)end=null}
 else{var mx=Math.max.apply(null,raw.match(/\d{1,2}:\d{2}/g).map(mins));if(mx>start)end=mx}
 return _ptCache[t]={start:start,end:end,sessions:null,complex:true}}
function fmtMin(min){return Math.floor(min/60)+":"+pad(min%60)}
function sessionsLabel(rt){ // 回の表示（開始のみは開始だけ、終了のみは〜終了）
 if(!rt||!rt.sessions)return "";
 return rt.sessions.map(function(s){
  if(s.start==null)return "〜"+fmtMin(s.end);
  return fmtMin(s.start)+(s.end!=null&&!s.startOnly?"〜"+fmtMin(s.end):"")}).join("／")}
// ---- 対象日で時刻を解決する（修正ループ8） ----
// 戻り: {known:true, sessions:[{start,end,startOnly}], noEnded, endBound, closure}
//       {known:false, sessions:null, endBound, closure} 判定不能（断定表示しない）
// 曜日・日付条件はその日に合う回だけ、対象・プログラム別は同日に順に
// 並ぶ回だけを採用する。重なる対象別（マーケット/ロープウェイ、点灯/開門）は
// 判定不能とし、全区間の終了が分かる場合だけ最後の終了後を本日終了とする。
// 開始のみ（終了不明）は開始時刻だけが確かなので、開催中・本日終了は出さない。
var _rtCache={};
function _mins(s){var p=s.split(":");return +p[0]*60+ +p[1]}
function _ranges(text){var re=/(\d{1,2}:\d{2})\s*[–\-〜~～]\s*(\d{1,2}:\d{2})/g,out=[],m;
 while((m=re.exec(text))){var st=_mins(m[1]),en=_mins(m[2]);out.push({start:st,end:en>st?en:null})}return out}
function _closureOf(e){ // 昼の閉館・閉室・休み（時刻欄の括弧／注記の原文）
 var texts=[(e&&e.time)||"",(e&&e.note)||""],i,m;
 for(i=0;i<texts.length;i++){
  m=/(\d{1,2}):(\d{2})\s*[–\-〜~～]\s*(\d{1,2}):(\d{2})\s*(?:閉館|閉室|休み)/.exec(texts[i])||
    /(\d{1,2}):(\d{2})\s*[–\-〜~～]\s*(\d{1,2}):(\d{2})は休み/.exec(texts[i]);
  if(m)return{start:+m[1]*60+ +m[2],end:+m[3]*60+ +m[4]};
  m=/(\d{1,2})時(\d{1,2})分\s*[〜～\-–]\s*(\d{1,2})時(\d{1,2})分\s*(?:閉館|閉室|休み)/.exec(texts[i]);
  if(m)return{start:+m[1]*60+ +m[2],end:+m[3]*60+ +m[4]};
  m=/\((\d{1,2})\s*[〜～]\s*(\d{1,2})時(\d{1,2})分\s*(?:休み|閉室|閉館)\)/.exec(texts[i]);
  if(m)return{start:+m[1]*60,end:+m[2]*60+ +m[3]};
  m=/\((\d{1,2})\s*[〜～]\s*(\d{1,2})時\s*(?:休み|閉室|閉館)\)/.exec(texts[i]);
  if(m)return{start:+m[1]*60,end:+m[2]*60};
 }
 return null}
function _condMatch(cond,date,forceWeekend){
 var dow=date.getDay(),hol=HOL.has(iso(date));
 if(forceWeekend&&cond==="土日祝")return true;
 if(forceWeekend&&cond==="平日")return false;
 if(cond==="平日")return dow>=1&&dow<=5&&!hol;
 if(cond==="土日祝")return dow===0||dow===6||hol;
 if(cond==="祝日")return hol;
 if(cond==="月〜土")return dow>=1&&dow<=6&&!hol;
 if(cond==="月・土")return (dow===1||dow===6)&&!hol;
 if(cond==="水・木")return dow===3||dow===4;
 var map={"日":0,"月":1,"火":2,"水":3,"木":4,"金":5,"土":6};
 if(cond.length===2&&cond.charAt(1)==="曜")return dow===map[cond.charAt(0)];
 if(cond.length===1&&map[cond]!=null)return dow===map[cond];
 return false}
function _parseRest(rest){ // 区間の時刻部分だけ
 rest=rest.trim();
 if(/未確認|未定/.test(rest))return{unknown:true};
 var rs=_ranges(rest);
 if(rs.length&&/^(?:\d{1,2}:\d{2}\s*[–\-〜~～]\s*\d{1,2}:\d{2}\s*(?:頃|ごろ)?\s*[・／\/、]?\s*)+$/.test(rest))
  return{sessions:rs};
 var m=/^(\d{1,2}:\d{2})\s*(?:[〜～\-–]\s*)?(?:頃|ごろ)?\s*[〜～]?$/.exec(rest);
 if(m&&/[〜～\-–]|頃|ごろ/.test(rest))return{sessions:[{start:_mins(m[1]),end:null,startOnly:true}]};
 if(/^\d{1,2}:\d{2}$/.test(rest))return{sessions:[{start:_mins(rest),end:null,startOnly:true}]};
 return null}
function _parseSegment(seg){
 seg=seg.trim().replace(/^(?:[①②③④⑤]|第\d+部)\s*/,"");
 if(!seg)return null;
 var m;
 m=/^(\d{1,2})\/(\d{1,2})(?:\s*[〜～]\s*(\d{1,2})|・(\d{1,2}))?\s*は?\s*(.+)$/.exec(seg);
 if(m)return{condType:"date",month:+m[1],day:+m[2],dayTo:m[3]?+m[3]:null,day2:m[4]?+m[4]:null,
  rest:_parseRest(m[5])||{unknown:true}};
 m=/^(\d{1,2})月分は\s*(.+)$/.exec(seg);
 if(m)return{condType:"month",month:+m[1],rest:_parseRest(m[2])||{unknown:true}};
 m=/^(平日|土日祝|月〜土|月・土|水・木|祝日|[日月火水木金土]曜|[日月火水木金土])\s*(.+)$/.exec(seg);
 if(m&&/^\d/.test(m[2].trim()))
  return{condType:"weekday",cond:m[1],rest:_parseRest(m[2])||{unknown:true}};
 if(/^\d/.test(seg)){var r0=_parseRest(seg);if(r0)return{condType:null,rest:r0}} // 10:30～等をラベルと誤認しない
 if(/^.+?\d{1,2}:\d{2}\s*[–\-〜~～]\s*\d{1,2}:\d{2}内$/.test(seg))return{unknown:true}; // ひろば内・開始不明
 m=/^(.+?)(\d{1,2}:\d{2}\s*[–\-〜~～]\s*\d{1,2}:\d{2}(?:頃|ごろ)?)$/.exec(seg);
 if(m)return{condType:"label",label:m[1],rest:_parseRest(m[2])};
 m=/^(.+?)(\d{1,2}:\d{2})\s*[〜～]$/.exec(seg);
 if(m)return{condType:"label",label:m[1],rest:{sessions:[{start:_mins(m[2]),end:null,startOnly:true}]}};
 m=/^(.+?)(\d{1,2}:\d{2})\s*[–\-〜~～]\s*\D.*$/.exec(seg); // 開門10:00–第12レース締切
 if(m)return{condType:"label",label:m[1],rest:{sessions:[{start:_mins(m[2]),end:null,startOnly:true}]}};
 m=/^(\d{1,2}:\d{2})(?:\s|[^\d:–\-〜~～]).*$/.exec(seg); // 10:00 児童館で…／10:20受付／16:00の回
 if(m&&seg.match(/\d{1,2}:\d{2}/g).length===1)
  return{condType:null,rest:{sessions:[{start:_mins(m[1]),end:null,startOnly:true}]}};
 var r=_parseRest(seg);
 if(r)return{condType:null,rest:r};
 return{unknown:true}}
function resolveTime(e,date){
 var t=(e&&e.time)||"",d=date||BASE,closure=_closureOf(e);
 var key=t+"|"+iso(d)+"|"+(closure?closure.start+"-"+closure.end:"");
 if(_rtCache[key])return _rtCache[key];
 var raw=String(t);
 function done(rt){rt.closure=closure;
  if(rt.known&&closure&&rt.sessions){
   var out=[];
   rt.sessions.forEach(function(s){
    if(s.end==null||s.start==null||closure.end<=s.start||closure.start>=s.end){out.push(s);return}
    if(closure.start>s.start)out.push({start:s.start,end:closure.start,startOnly:s.startOnly});
    if(closure.end<s.end)out.push({start:closure.end,end:s.end,startOnly:s.startOnly})});
   if(out.length)rt.sessions=out;else{rt.known=false;rt.sessions=null}}
  return _rtCache[key]=rt}
 function unknown(endBound){return done({known:false,sessions:null,endBound:endBound||null})}
 if(!/\d{1,2}:\d{2}/.test(raw))return unknown();
 if(/ポケットタイム標準時刻|閉館時間は日により異なります|工作の開始時刻は施設にご確認/.test(raw))return unknown();
 if(/。[^。]*\d{1,2}:\d{2}[^。]*表記/.test(raw))return unknown(); // 2つの表記が食い違う
 var cm=/(\d{1,2})\/(\d{1,2})・(\d{1,2})は[^）)]*時刻は施設にご確認/.exec(raw);
 if(cm&&d.getMonth()+1===+cm[1]&&(d.getDate()===+cm[2]||d.getDate()===+cm[3]))return unknown();
 var nm=/（第(\d)(?:・(\d))?([日月火水木金土])曜/.exec(raw); // （第2・3木曜）等
 if(nm){var nth=Math.floor((d.getDate()-1)/7)+1;
  if(WD[d.getDay()]!==nm[3]||(nth!==+nm[1]&&nth!==+nm[2]))return unknown()}
 if(/夏休み中/.test(raw)&&(d.getMonth()===6||d.getMonth()===7))return unknown();
 var forceWeekend=false;
 var fm=/（(\d{1,2})\/(\d{1,2})・(\d{1,2})は土日祝の時間）/.exec(raw);
 if(fm&&d.getMonth()+1===+fm[1]&&(d.getDate()===+fm[2]||d.getDate()===+fm[3]))forceWeekend=true;
 var am=/^午前中（(.+)）$/.exec(raw); // 午前中（月曜は10:30～、水曜の絵本タイムは11:20～）
 if(am){var found=null;
  am[1].split("、").forEach(function(p){
   var mm=/^([日月火水木金土])曜(?:の[^は]*)?は(\d{1,2}:\d{2})[〜～]$/.exec(p.trim());
   if(mm&&WD[d.getDay()]===mm[1])found={start:_mins(mm[2]),end:null,startOnly:true}});
  return found?done({known:true,sessions:[found]}):unknown()}
 var em=/は(\d{1,2})\/(\d{1,2})\s*(\d{1,2}:\d{2})まで$/.exec(raw); // 祝祭広場は12/25 17:00まで
 if(em)return (d.getMonth()+1===+em[1]&&d.getDate()===+em[2])?
  done({known:true,sessions:[{start:null,end:_mins(em[3])}]}):unknown();
 // ラベル（曜日）時刻→曜日 時刻／開館時間（範囲）→範囲 に寄せる
 var work=raw.replace(/[^\d／、（(]+（([日月火水木金土](?:・[日月火水木金土])*)）(?=\d)/g,"$1 ")
             .replace(/開館時間（([^）]+)）/g,"$1");
 var out=work.replace(/[（(][^）)]*[）)]/g,"").trim();
 if(!/\d{1,2}:\d{2}/.test(out))return unknown(); // 記載なし（プログラムは10:00〜）等
 var pt=parseTime(work),sessions=null,noEnded=false,endBound=null;
 if(pt.sessions&&pt.sessions.length&&!pt.complex){
  sessions=pt.sessions.map(function(s){return{start:s.start,end:s.end,startOnly:s.startOnly}});
 }else{
  var eo=/^[〜～]\s*(\d{1,2}:\d{2})$/.exec(out)||/^[^0-9]*[–\-〜~～]\s*(\d{1,2}:\d{2})$/.exec(out);
  if(eo)return done({known:true,sessions:[{start:null,end:_mins(eo[1])}]}); // ～12:00／開園–16:30
  var segs=out.replace(/および/g,"／").split(/[／、]/).map(_parseSegment);
  if(segs.some(function(s){return !s}))return unknown();
  var condSegs=segs.filter(function(s){
   return s.condType==="weekday"||s.condType==="date"||s.condType==="month"});
  if(condSegs.length){
   if(condSegs.length!==segs.length)return unknown();
   var matched=segs.filter(function(s){
    if(s.condType==="weekday")return _condMatch(s.cond,d,forceWeekend);
    if(s.condType==="month")return d.getMonth()+1===s.month;
    return d.getMonth()+1===s.month&&(d.getDate()===s.day||d.getDate()===s.day2||
     (s.dayTo!=null&&d.getDate()>=s.day&&d.getDate()<=s.dayTo))});
   if(matched.length!==1||matched[0].rest.unknown||!matched[0].rest.sessions)return unknown();
   sessions=matched[0].rest.sessions;
  }else{
   if(segs.some(function(s){return s.unknown||!s.rest||s.rest.unknown||!s.rest.sessions}))
    return unknown();
   sessions=[];
   segs.forEach(function(s){sessions=sessions.concat(s.rest.sessions)});
   sessions.sort(function(a,b){return (a.start||0)-(b.start||0)});
   for(var i=1;i<sessions.length;i++){
    var prev=sessions[i-1],cur=sessions[i];
    if(cur.start==null||cur.start<=prev.start||(prev.end!=null&&cur.start<prev.end)){
     var maxEnd=null;
     sessions.forEach(function(x){if(x.end!=null&&(maxEnd==null||x.end>maxEnd))maxEnd=x.end});
     return unknown(sessions.every(function(x){return x.end!=null})?maxEnd:null)}}}}
 // 括弧注記の例外・補正
 var dm=/（(\d{1,2})\/(\d{1,2})のみ\s*(\d{1,2}:\d{2})\s*[–\-〜~～]\s*(\d{1,2}:\d{2})）/.exec(raw);
 if(dm&&d.getMonth()+1===+dm[1]&&d.getDate()===+dm[2])
  sessions=[{start:_mins(dm[3]),end:_mins(dm[4])}];
 if(/（土曜は12:00まで）/.test(raw)&&d.getDay()===6&&sessions.length===1&&sessions[0].end>720)
  sessions=[{start:sessions[0].start,end:720}];
 if(/午後は事前連絡|午前のみ・未確認/.test(raw))noEnded=true;
 var bm=/（おべんとうひろばがない場合は(\d{1,2}:\d{2})まで）/.exec(raw);
 if(bm&&sessions.length===1){endBound=sessions[0].end;
  sessions=[{start:sessions[0].start,end:_mins(bm[1])}];noEnded=true}
 var dur=/（各回約(\d+)分）|（各(\d+)分）|（約(\d+)分）|\((\d+)分程\)/.exec(raw);
 var durMin=dur?+(dur[1]||dur[2]||dur[3]||dur[4]):null;
 var rangeDur=/（(\d+)～(\d+)分程度）/.exec(raw);
 var until=/（市一覧は(\d{1,2}:\d{2})まで）/.exec(raw);
 sessions=sessions.map(function(s){
  if(s.end==null&&s.start!=null){
   if(until)return{start:s.start,end:_mins(until[1]),startOnly:true};
   if(durMin)return{start:s.start,end:s.start+durMin,startOnly:true};
   if(rangeDur){noEnded=true;endBound=s.start+ +rangeDur[2];
    return{start:s.start,end:s.start+ +rangeDur[1],startOnly:true}}}
  return s});
 return done({known:true,sessions:sessions,noEnded:noEnded,endBound:endBound})}
function nextSessionStart(rt,now){ // 次に始まる回の開始（判定できる回だけ）
 if(!rt||!rt.known||!rt.sessions)return null;
 for(var i=0;i<rt.sessions.length;i++){var s=rt.sessions[i];
  // 開始のみの回が始まった後は、その回が続いているか分からないので
  // 次の回までの「あと約◯分で開始」も出さない
  if(s.start!=null&&s.start<=now&&s.end==null)return null;
  if(s.start!=null&&s.start>now)return s.start}
 return null}
function breakLabel(e,date){var ns=nextSessionStart(resolveTime(e,date||BASE),NOW.getHours()*60+NOW.getMinutes());
 return "休止中"+(ns!=null?"・次は"+fmtMin(ns)+"開始":"")}
function sortStart(e,date){var rt=resolveTime(e,date||BASE);
 if(rt.known&&rt.sessions&&rt.sessions.length){
  var s=rt.sessions[0];return s.start!=null?s.start:s.end}
 return parseTime(e&&e.time).start}
function timeState(date,e){ // 今日のみ判定。判定できない時刻は断定しない
 if(!date||iso(date)!==iso(BASE))return"";
 var rt=resolveTime(e,date),now=NOW.getHours()*60+NOW.getMinutes();
 if(!rt.known)return rt.endBound!=null&&now>=rt.endBound?"ended":"";
 var ss=rt.sessions||[];
 for(var i=0;i<ss.length;i++){var s=ss[i];
  if(s.start!=null&&now<s.start){
   if(i>0&&ss[i-1].end!=null&&now>=ss[i-1].end)return"break";
   if(i>0&&ss[i-1].end==null)return""; // 前の回（開始のみ）が続いているか不明
   return s.start-now<=60?"soon":""}
  if(s.end!=null&&now>=s.end)continue;
  if(s.start!=null&&now>=s.start){
   if(s.end!=null)return"ongoing";
   continue} // 開始のみ: 終了が分からないので開催中と断定しない
  return""} // 終了のみ・終了前
 if(rt.endBound!=null&&now>=rt.endBound)return"ended";
 return !rt.noEnded&&ss.length&&ss[ss.length-1].end!=null?"ended":""}
// [round8-time-end]
function bookingClass(e){var b=(e&&e.booking)||"";
 if(e&&(e.booking_status==="free"||e.booking_status==="required"||e.booking_status==="unknown"))return e.booking_status; // unknownは本文の「予約要否は未確認」等で要申込と誤判定しない
 if(/要予約|電話で予約|電話予約|申込制|事前申込|要申込|要事前申込/.test(b))return"required";
 if(/予約不要|申込不要|直接来園|当日参加可/.test(b)&&!/申込制|要予約/.test(b.replace(/通常予約不要[^／]*/,"")))return"free";
 if(/通常予約不要/.test(b))return"free";
 if(/要予約|申込|予約|先着|定員/.test(b))return"required";
 return"unknown"}
function deadlineRisk(date,e){ // 申込締切が今日以前に来ている行事（今日・明日開催）
 if(!date)return false;
 var diff=Math.round((date-BASE)/86400000);
 if(e&&e.deadline_days_before!=null)return diff<=e.deadline_days_before;
 if(diff>1)return false;
 if(/通常予約不要/.test((e&&e.booking)||""))return false;
 if(/当日可|当日朝可|当日参加可/.test((e&&e.booking)||""))return false;
 if(diff===1)return bookingClass(e)==="required"&&/前日|申込|予約/.test((e&&e.booking)||"");
 return /前日|2日前|前月|申込開始|要予約|電話申込|電話予約|申込制/.test((e&&e.booking)||"")}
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
function ageMatch(e,age){ // age: "0","1","2","3","elem" / 戻り: true=対象, false=対象外, null=不明（表示を残す）
 if(!age)return true;var ages=e.ages||[];if(!ages.length)return null;
 if(e.age_set)return e.age_set.indexOf(String(age))>=0;
 var r=ageBucketsFromText(ages);
 if(r.set[String(age)])return true;
 return r.unknown[String(age)]?null:false}
function ageRankRow(r){ // 生年月から出した年齢に合う行を先に（対象外も消さない）
 var age=state.ageBoost;if(!age||state.age)return 1;
 if(r.e){var m=ageMatch(r.e,age);return m===true?0:m===null?1:2}
 if(r.f.daretsu&&dareVisible(r.f))return dareAgeMatch(r.f,age)?0:2;
 if(r.f.en&&enVisible(r.f))return enAgeMatch(r.f,age)?0:2;
 if(r.f.hiroba)return hirobaAgeMatch(r.f,age)?0:2;
 return 1}
function dareText(d){if(!d)return"";var a=d.accepted_ages||d.age_list;if(a===undefined)return"";
 var u=(d.usage_types&&d.usage_types.join("・"))||d.use_label||"利用方式の記載なし";
 var t=a?"対象 "+(a.length===1?a[0]+"\u2060歳のみ":a.map(function(x){return x+"\u2060歳"}).join("・"))+(d.age_extra?"（"+d.age_extra+"）":""):"年齢区分は公式一覧に記載なし";
 return"誰でも通園："+t+"・"+u}
// 病児・病後児保育の利用条件（各市公式ページ 2026-12-22確認）
var BYOUJI_COND={
 "神戸市":["小学6年生まで（市内在住。市内の園・学校に通う、または保護者が市内勤務の市外の方も対象）","1日2,000円（昼食・おやつ代は別途）。減免あり","利用登録票による事前登録が必要","https://www.city.kobe.lg.jp/a65174/kosodate/shien/support/byouji.html"],
 "芦屋市":["生後6か月〜小学6年生（市内在住または市内の保育所等に在籍）","1日2,000円（給食費500円）。減免あり","","https://www.city.ashiya.lg.jp/kodomo/byouji.html"],
 "豊中市":["満1歳〜小学4年生（1歳未満・小学5年生以上は各施設に相談）","市民は1日2,000円（給食費など別途）。減免あり","病児保育室ごと・年度ごとの事前登録が必要","https://www.city.toyonaka.osaka.jp/kosodate/hoikusho/byouji2017.html"],
 "東大阪市":["市内在住で保育所・幼稚園等に通う児童と小学1〜3年生（もりっこは小学6年生まで）","料金は公式ページでご確認ください","","https://www.city.higashiosaka.lg.jp/kosodate/0000006023.html"],
 "姫路市":["乳幼児〜小学生（施設により異なります）","世帯の課税状況などで異なります","利用条件・方法は施設へお問い合わせください","https://www.city.himeji.lg.jp/waku2child/0000013391.html"],
 "宝塚市":["エンジェルスマイルは満4か月〜小学6年生、ひまわりルームは市内在住の満10か月〜小学6年生","料金は公式ページでご確認ください","電話で予約","https://www.city.takarazuka.hyogo.jp/1060680/1060698/1061552/1062057.html"],
 "明石市":["生後6か月〜小学6年生（保護者の都合で家庭で保育できない場合）","世帯の課税状況で決まります","施設への事前登録と、医療機関の「利用連絡書」が必要","https://www.city.akashi.lg.jp/kodomo/ikusei_shitsu/hoiku/byoji-byogoji.html"]};
function byoujiHtml(f){var c=BYOUJI_COND[f.city];if(!c||!(f.byouji||(f.services||[]).some(function(x){return /病児|病後児/.test(x.label||"")})))return"";
 return"<div class='iwsec'><b>病児・病後児保育の利用条件</b>（市の案内）<br>対象："+esc(c[0])+"<br>利用料："+esc(c[1])+(c[2]?"<br>申込み："+esc(c[2]):"")+"<br><a href='"+esc(c[3])+"' target='_blank' rel='noopener'>"+esc(f.city)+"公式「病児・病後児保育」</a></div>"}
function jidoHtml(f){if(!f.jidokan||f.city!=="神戸市"||(f.category&&f.category.indexOf("児童館")<0))return"";
 return"<div class='iwsec'><b>児童館の利用対象</b><br>18歳未満のこどもと保護者（乳幼児は保護者の同伴が必要）。利用は無料（催しによっては参加費あり）<br><a href='https://www.city.kobe.lg.jp/a64411/kosodate/chiiki/jidokan/jidoukan/index.html' target='_blank' rel='noopener'>神戸市公式「児童館」</a></div>"}
function dareAgeMatch(f,age){if(!age)return true;if(age==="elem"||age==="3")return false;
 if(!f.daretsu.accepted_ages)return true; // 受入年齢が施設ごとに違う市は絞り込みで落とさない
 return f.daretsu.accepted_ages.indexOf(+age)>=0}
function enAgeMatch(f,age){if(!age)return true;
 if(age==="elem")return false; // 園（保育所・幼稚園）は小学生の対象ではない（全市共通）
 if(f.en&&f.city!=="神戸市"&&(!f.en.age_classes||!f.en.age_classes.length))return true;
 if(!f.en||!f.en.age_classes||!f.en.age_classes.length)return false;
 if(age==="elem")return false;
 if(age==="3")return f.en.age_classes.some(function(a){return a>=3});
 return f.en.age_classes.indexOf(+age)>=0}
function hirobaAgeMatch(f,age){if(!age||!f.hiroba)return true;var a=f.hiroba.ages||"";
 if(/18歳未満/.test(a))return true;
 if(age==="elem")return false;
 if(/0歳から2歳|0歳から2歳児/.test(a))return age!=="3";
 return true}

// ---- 状態（URL・端末内保存） ----
var qs=new URLSearchParams(ksSaved());
var state={when:qs.get("when")||"today",kinds:{},age:qs.get("age")||"",ward:qs.get("ward")||"",city:qs.get("city")||"",q:qs.get("q")||"",
 freeOnly:qs.get("free")==="1",indoorOnly:qs.get("indoor")==="1",favOnly:qs.get("fav")==="1",sort:"time",radius:qs.get("radius")||"",facility:qs.get("facility")||"",ageBoost:"",shareDate:qs.get("date")||"",shareEvent:qs.get("event")||""};
(qs.get("kind")||"").split(",").forEach(function(k){if(k)state.kinds[k]=true});
if(state.when==="all")state.when="facility"; // v26: 「すべて」は廃止し施設モードへ
if(!/^(today|tomorrow|week|weekend|facility|jidokan|events|daretsu|byouji)$/.test(state.when)&&!(/^date:/.test(state.when)&&!isNaN(parseISO(state.when.slice(5)).getTime())))state.when="today"; // 不正な日付指定は今日へ寄せ、表示と絞り込みを一致させる
if(!qs.get("when")&&(state.ward||state.q||(state.city&&state.city!=="神戸市")))state.when="facility";
// タブと期間は独立させる。旧URLの when=today 等は従来どおり扱う。
function isPurposeTab(){return /^(events|jidokan|daretsu|byouji)$/.test(state.when)}
function validPeriod(v){return /^(today|tomorrow|weekend)$/.test(v)||(/^date:\d{4}-\d{2}-\d{2}$/.test(v)&&!isNaN(parseISO(v.slice(5)).getTime())&&iso(parseISO(v.slice(5)))===v.slice(5))}
state.period=validPeriod(qs.get("period")||"")?qs.get("period"):"all";
function selectedPeriod(){return isPurposeTab()?state.period:state.when}
function setPeriod(v){if(isPurposeTab()&&v!=="facility")state.period=v;else {state.when=v;state.period="all"}state.limit=60}
var eveningDefault=false;
if(!qs.get("when")&&!qs.get("today")&&state.when==="today"&&NOW.getHours()>=17){state.when="tomorrow";eveningDefault=true}
var places=[];try{places=(JSON.parse(localStorage.getItem("kosodate-places")||"[]")||[]).filter(function(x){return x&&isFinite(x.lat)&&isFinite(x.lng)&&x.lat>34.4&&x.lat<35&&x.lng>134.7&&x.lng<135.75})}catch(e){}
if(!places.length){try{var old=JSON.parse(localStorage.getItem("kosodate-home")||"null");if(old)places=[old]}catch(e){}}
var home=null;try{var _sel=localStorage.getItem("kosodate-place-selected");
 home=places.filter(function(x){return (x.name||"自宅")===_sel})[0]||places[0]||null}catch(e){home=places[0]||null}
if(home)state.sort="dist";
// 申込み・誰でも通園は登録地点の市で出し分ける（未登録時は神戸市、切り替え可）。
// 児童館・ひろば・園庭開放・その他は市を跨いで全員が見られる。
var ADM_CITIES=["神戸市","西宮市","芦屋市","尼崎市","大阪市"];
var FACILITY_CITIES=["明石市","姫路市","宝塚市","豊中市","東大阪市"];
var admOverride=qs.get("adm")||"";
if(ADM_CITIES.indexOf(admOverride)<0){try{admOverride=localStorage.getItem("kosodate-adm-city")||""}catch(e){admOverride=""}}
if(ADM_CITIES.indexOf(admOverride)<0)admOverride="";
// v75: 市入口などから city=他市 で来たときは、申込み・誰でも通園の市もその市に合わせる
// （adm= の明示指定があるときはそちらを優先し、端末内保存は上書きしない）。
if(!qs.get("adm")&&ADM_CITIES.indexOf(state.city)>=0)admOverride=state.city;
function cityOfPlace(p){if(!p)return "";
 if(ADM_CITIES.indexOf(p.city)>=0)return p.city;
 var best=null,bd=1e12;FAC.forEach(function(f){if(!f.lat)return;
  var d=distM(p,f);if(d<bd){bd=d;best=f}});
 return best&&bd<=4000&&ADM_CITIES.indexOf(best.city)>=0?best.city:""}
function admCity(){return admOverride||cityOfPlace(home)||"神戸市"}
function setAdmCity(c){admOverride=ADM_CITIES.indexOf(c)>=0?c:"";
 try{if(admOverride)localStorage.setItem("kosodate-adm-city",admOverride);
  else localStorage.removeItem("kosodate-adm-city")}catch(e){}}
function dareVisible(f){return !!(f.daretsu&&(f.city===admCity()||state.when==="daretsu"))}
function enVisible(f){return !!(f.en&&f.city===admCity())}
function hyogoVisible(f){return !!(f.hyogo&&(f.city==="明石市"||f.city===admCity()||state.city===f.city))}
function visibleKinds(f){var ks={};Object.keys(f.kinds).forEach(function(k){
  if(k==="誰でも通園"&&!dareVisible(f))return;
  if(k==="園"&&!enVisible(f))return;
  if(k==="子育て施設"&&!hyogoVisible(f))return;
  ks[k]=1});return ks}
function hasVisibleRole(f){return !!(f.jidokan||f.hiroba||f.other||dareVisible(f)||enVisible(f)||
 hyogoVisible(f)||(f.services&&f.services.length)||f.events.length)}
function cityLabel(f){return f.city+(f.ward||"")}
var favs={};try{favs=JSON.parse(localStorage.getItem("kosodate-favs")||"{}")}catch(e){}
function savePlaces(){try{localStorage.setItem("kosodate-places",JSON.stringify(places.slice(0,3)));
 if(home)localStorage.setItem("kosodate-place-selected",home.name||"自宅");
 else localStorage.removeItem("kosodate-place-selected")}catch(e){}}
function saveFavs(){try{localStorage.setItem("kosodate-favs",JSON.stringify(favs))}catch(e){}}
function syncUrl(){var p=new URLSearchParams();
 if(state.when!=="today"||state.q||state.ward)p.set("when",state.when);if(isPurposeTab()&&state.period!=="all")p.set("period",state.period);if(state.when==="events"&&eventFilter!=="all")p.set("eventType",eventFilter);if(state.ward)p.set("ward",state.ward);if(state.city)p.set("city",state.city);
 if(state.age)p.set("age",state.age);if(state.q)p.set("q",state.q);
 var ks=Object.keys(state.kinds).filter(function(k){return state.kinds[k]});if(ks.length)p.set("kind",ks.join(","));
 if(state.freeOnly)p.set("free","1");if(state.indoorOnly)p.set("indoor","1");if(state.favOnly)p.set("fav","1");if(state.radius)p.set("radius",state.radius);if(state.facility)p.set("facility",state.facility);
 var t=/[?&]today=(\d{4}-\d{2}-\d{2})/.exec(ksSaved());if(t)p.set("today",t[1]);
 if(window.ksReplace)ksReplace(p.toString())}

function distM(a,b){var R=6371000,p=Math.PI/180;var x=(b.lng-a.lng)*p*Math.cos((a.lat+b.lat)/2*p),y=(b.lat-a.lat)*p;return Math.sqrt(x*x+y*y)*R}
function durLabel(min){min=Math.max(1,Math.round(min));if(min<60)return min+"分";
 var h=Math.floor(min/60),r=min%60;if(r===0)return h+"時間";if(r===30)return h+"時間半";return h+"時間"+r+"分"}
function distText(m){return m<1000?Math.round(m/10)*10+"m":(m/1000).toFixed(1)+"km"}
function stationLabel(f){return f.lat&&window.stationText?window.stationText(f.lat,f.lng):""}

function isRegular(e,d){return !!(e.days&&e.days.length&&(e.dates||[]).indexOf(iso(d))<0)}
function periodEvents(f,period){
 // v24軽量化: 期間ごとの行事展開は施設ごとに1回だけ計算して保持する
 var key=period||state.when;f._pe=f._pe||{};
 if(f._pe[key])return f._pe[key];
 var out;
 if(key==="today")out=f.today.map(function(e){return{date:BASE,e:e,regular:isRegular(e,BASE)}});
 else if(key==="tomorrow"){var t=addDays(BASE,1);out=f.tomorrow.map(function(e){return{date:t,e:e,regular:isRegular(e,t)}})}
 else if(key==="weekend"){var dow=BASE.getDay(),satOff=dow===6?0:dow===0?-1:(6-dow),out2=[];[satOff,satOff+1].forEach(function(off){if(off<0)return;var d2=addDays(BASE,off);eventsOn(f,d2).forEach(function(e){out2.push({date:d2,e:e,regular:isRegular(e,d2)})})});out=out2}
 else if(key==="facility"||key==="jidokan"||key==="daretsu"||key==="byouji"){out=[]}
 else if(/^date:/.test(key)){var d=parseISO(key.slice(5));out=eventsOn(f,d).map(function(e){return{date:d,e:e,regular:isRegular(e,d)}})}
 else{out=[];var end=key==="week"?6:60; // eventsも60日分すべて
  for(var i=0;i<=end;i++){var dd=addDays(BASE,i);eventsOn(f,dd).forEach(function(e){out.push({date:dd,e:e,regular:isRegular(e,dd)})})}}
 f._pe[key]=out;return out}
// イベントの主対象は児童館（2026-12-19本人指示）。遊べる場所は「その他」。
// 種類未選択のとき行事は児童館・その他だけ出し、園庭開放・親子活動は種類を選んだときに出す。検索・お気に入り時は全種類出す。
function kindOn(k){if(state.when==="events")return true;var any=Object.keys(state.kinds).some(function(x){return state.kinds[x]});if(any)return!!state.kinds[k];
 // v75: 市・区を指定したときは、その市の行事を種類で沈めない（大阪の拠点・西宮の親子活動等）。
 // 市未指定の初期表示は従来どおり児童館・その他を主にする。
 if(state.city||state.ward)return true;
 return k==="児童館"||k==="その他"||!!state.q||state.favOnly}
function indoorEvent(e,f){if(!e)return false;var n=(e.note||"")+" "+(e.title||"");
 if(/雨天中止/.test(n))return false;
 if(/室内|ホール開放|保育室/.test(n))return true;
 if(e.kind==="園庭開放")return false;
 if(e.kind==="児童館")return true;
 if(!f)return false;
 if(/屋外|冒険遊び場|公園|動物園|牧場/.test((f.category||"")+f.name))return false;
 if(f.jidokan)return true;
 if(f.hiroba&&!f.hiroba.other)return true;
 return /図書館|つどいのひろば|つどいの広場|子育てひろば|地域子育て支援拠点|子ども・子育てプラザ|児童センター|児童館|公民館|生涯学習プラザ|すこやかプラザ|博物館|美術館|科学館|水族館/.test(f.category||"")}
function facQ(f){if(f._q==null)f._q=normQ(f.name+f.address+f.ward+f.city+(f.category||"")+(f.hyogo?f.hyogo.category:"")+(f.en?f.en.category+f.en.name+((f.en.profile&&((f.en.profile.lines||[]).join("")+(f.en.profile.lines2||[]).join("")))||""):"")+(f.hiroba?f.hiroba.category+"子育てひろば":"")+(f.other?f.other.category:"")+((f.services||[]).map(function(s){return s.label}).join("")));return f._q}
function evQ(e){if(e._q==null)e._q=normQ(e.title+" "+(e.note||"")+" "+(e.booking||"")+" "+e.kind);return e._q}
// おでかけ先として明示されたカテゴリだけを対象にし、園・支援拠点等との複合施設を除外。
var OUTING_CATEGORIES=["親子イベント会場","図書館","生涯学習プラザ（公民館相当）","公民館","子どもの博物館・あそび場","科学館","博物館","美術館・博物館","水族館","動物園","公園施設","体験施設","あそびひろば（屋外冒険遊び場）","交流センター","青少年施設・図書室","子どもの本の施設","生涯学習センター","環境学習施設"];
function isOuting(f){return OUTING_CATEGORIES.indexOf(f.category||"")>=0&&!f.jidokan&&!f.en&&!f.hiroba&&!/児童館|児童センター|保育園|保育所|幼稚園|こども園|子育て支援センター|子育てひろば/.test(f.name||"")}
var eventFilter=/^(jido|other|outing)$/.test(qs.get("eventType")||"")?qs.get("eventType"):"all";
var dareNoAge=[]; // 年齢で絞ったとき除いた「年齢区分の公式記載なし」の施設
function dareNoAgeNote(){if(state.when!=="daretsu"||!dareNoAge.length)return"";
 var cs=dareNoAge.map(function(f){return f.city}).filter(function(c,i,a){return a.indexOf(c)===i});
 return"<div class='secnote'>※年齢区分の公式記載がない"+dareNoAge.length+"施設（"+esc(cs.join("・"))+"）は、"+esc(state.age)+"歳の絞り込みから除いています。「年齢問わず」にすると表示します。</div>"}
function rows(){
 var out=[],nq=state.q?normQ(state.q):"";
 dareNoAge=[];
 FAC.forEach(function(f){
  if(state.when==="events"&&eventFilter!=="all"){var isJido=!!f.jidokan||/児童館|児童センター|子ども・子育てプラザ/.test((f.category||"")+f.name);if(eventFilter==="outing"?!isOuting(f):((eventFilter==="jido")!==isJido))return;}
  if(state.city&&f.city!==state.city)return;
  if(state.ward&&f.ward!==state.ward)return;
  var facMatch=!nq||facQ(f).indexOf(nq)>=0;
  function evMatch(e){return !nq||facMatch||evQ(e).indexOf(nq)>=0}
  if(nq&&!facMatch&&!f.events.some(evMatch))return
  if(state.favOnly&&!favs[f.id])return;
  var d=home&&f.lat?distM(home,f):null;
  if(state.radius&&home&&(d==null||d>+state.radius))return;
  if(state.when==="jidokan"||state.when==="daretsu"||state.when==="byouji"){
   if(!facMatch)return;
   var isJ=!!f.jidokan||/児童館|児童センター|子ども・子育てプラザ/.test(f.category||"");
   var isD=!!f.daretsu;
   var isB=!!f.byouji||/病児|病後児/.test((f.category||"")+f.name)||(f.services||[]).some(function(x){return /病児|病後児/.test(x.label||"")});
   if(state.when==="jidokan"&&!isJ)return;
   if(state.when==="daretsu"&&!isD)return;
   if(state.when==="byouji"&&!isB)return;
   // 誰でも通園タブの年齢絞り込みは全市の対象年齢で判定する。公式記載が無い施設は推測で対象にせず、件数を注記する
   var byAge=state.when==="daretsu"&&/^[012]$/.test(state.age),ages=byAge?f.daretsu.accepted_ages||f.daretsu.age_list:null;
   if(byAge){if(ages&&ages.indexOf(+state.age)<0)return}
   else if(state.when==="daretsu"&&state.age&&!dareAgeMatch(f,state.age))return;
   // 当該施設に収録された行事の日付で絞る。開館・空き状況とは異なる。
   if(state.period!=="all"&&!periodEvents(f,state.period).some(function(x){
    return evMatch(x.e)&&ageMatch(x.e,state.age)!==false&&(!state.freeOnly||bookingClass(x.e)==="free")&&(!state.indoorOnly||indoorEvent(x.e,f));
   }))return;
   if(byAge&&!ages){dareNoAge.push(f);return}
   out.push({f:f,date:null,e:null,kind:state.when==="jidokan"?"児童館":state.when==="daretsu"?"誰でも通園":"病児保育",dist:d,facility:true});
   return}
  if(state.when==="facility"){
   // 施設を探すモード: 行事は展開せず、施設を1施設1行で出す（v26項目3）
   if(state.freeOnly||state.indoorOnly)return;
   if(!facMatch)return;
   var ks2=Object.keys(state.kinds).filter(function(k){return state.kinds[k]});
   var vk=visibleKinds(f);
   if(ks2.length&&!ks2.some(function(k){return vk[k]}))return;
   if(!hasVisibleRole(f))return; // 他市の申込み・誰でも通園だけの施設は出さない
   if(state.age){
    if(f.hyogo&&!f.events.length&&!f.jidokan&&!f.hiroba&&!f.other)return; // 公式一覧に年齢情報がない
    var okAge=!!f.jidokan||!!f.other||(f.hiroba&&hirobaAgeMatch(f,state.age))||
     (dareVisible(f)&&dareAgeMatch(f,state.age))||(enVisible(f)&&enAgeMatch(f,state.age))||
     f.events.some(function(e){return ageMatch(e,state.age)!==false});
    if(!okAge)return}
   var pk=dareVisible(f)?"誰でも通園":enVisible(f)?"園":f.jidokan?"児童館":
    f.hiroba?(f.hiroba.other?"その他":"子育てひろば"):f.other?"その他":
    hyogoVisible(f)?"子育て施設":(f.category||"施設");
   out.push({f:f,date:null,e:null,kind:pk,dist:d,facility:true});
   return}
  if(state.when!=="events"){
  var showDare=dareVisible(f)&&kindOn("誰でも通園")&&(state.kinds["誰でも通園"]||state.favOnly||state.q)&&!state.freeOnly&&!state.indoorOnly;
  if(showDare&&facMatch&&dareAgeMatch(f,state.age))out.push({f:f,date:null,e:null,kind:"誰でも通園",dist:d});
  var showJido=f.jidokan&&kindOn("児童館")&&(state.kinds["児童館"]||state.favOnly||state.q)&&!state.freeOnly;
  if(showJido&&facMatch)out.push({f:f,date:null,e:null,kind:"児童館",dist:d});
  var showHyogo=hyogoVisible(f)&&kindOn("子育て施設")&&(state.kinds["子育て施設"]||state.favOnly||state.q)&&!state.freeOnly&&!state.indoorOnly&&!state.age;
  if(showHyogo&&facMatch)out.push({f:f,date:null,e:null,kind:"子育て施設",dist:d});
  var showEn=enVisible(f)&&kindOn("園")&&(state.kinds["園"]||state.favOnly||state.q)&&!state.freeOnly&&!state.indoorOnly&&!showDare&&enAgeMatch(f,state.age);
  if(showEn&&facMatch)out.push({f:f,date:null,e:null,kind:"園",dist:d});
  var hk=f.hiroba&&f.hiroba.other?"その他":"子育てひろば";
  var showHiroba=f.hiroba&&kindOn(hk)&&(state.kinds[hk]||state.favOnly||state.q)&&!state.freeOnly&&hirobaAgeMatch(f,state.age);
  if(showHiroba&&facMatch)out.push({f:f,date:null,e:null,kind:hk,dist:d});
  var showOther=f.other&&!f.hiroba&&kindOn("その他")&&(state.kinds["その他"]||state.favOnly||state.q)&&!state.freeOnly&&!state.indoorOnly;
  if(showOther&&facMatch)out.push({f:f,date:null,e:null,kind:"その他",dist:d});
  // リンクだけの施設（新規カテゴリ等 events:[]）: 行事件数には含めず、
  // 「すべて」・検索・お気に入りで一覧に出す。詳細のリンクボタンへつなぐ。
  if(!Object.keys(f.kinds).length&&facMatch&&
     (state.q||state.favOnly)&&!state.freeOnly&&!state.indoorOnly)
   out.push({f:f,date:null,e:null,kind:f.category||"施設",dist:d});
  }
  periodEvents(f,state.when==="events"&&state.period!=="all"?state.period:null).forEach(function(x){
   if(!kindOn(x.e.kind)||!evMatch(x.e))return;
   var am=ageMatch(x.e,state.age);if(am===false)return;
   if(state.freeOnly&&bookingClass(x.e)!=="free")return;
   if(state.indoorOnly&&!indoorEvent(x.e,f))return;
   out.push({f:f,date:x.date,e:x.e,kind:x.e.kind,dist:d,ageUnknown:am===null,regular:x.regular,ts:timeState(x.date,x.e),risk:deadlineRisk(x.date,x.e)})});
  // 日付未確定の行事は種類を選んだときに出す
  if((state.when==="events"&&state.period==="all")||(state.when!=="events"&&Object.keys(state.kinds).some(function(k){return state.kinds[k]}))){
   f.events.filter(function(e){return e.undated&&!(e.valid_until&&parseISO(e.valid_until)<BASE)}).forEach(function(e){
    if(!kindOn(e.kind)||!evMatch(e))return;var am=ageMatch(e,state.age);if(am===false)return;
    if(state.freeOnly&&bookingClass(e)!=="free")return;
    if(state.indoorOnly&&!indoorEvent(e,f))return;
    out.push({f:f,date:null,e:e,kind:e.kind,dist:d,ageUnknown:am===null,undated:true})})}
 });
 out.sort(function(a,b){
  if(state.sort==="dist"&&home){var dd0=(a.dist==null?1e12:a.dist)-(b.dist==null?1e12:b.dist);if(dd0)return dd0}
  // v26項目6: 日付確認済みを主とし、曜日だけの定例は下段へ分ける
  var ra=a.regular?1:0,rb=b.regular?1:0;if(ra!==rb)return ra-rb;
  var ea=a.ts==="ended"?1:0,eb=b.ts==="ended"?1:0;if(ea!==eb)return ea-eb;
  var aa=ageRankRow(a),ab=ageRankRow(b);if(aa!==ab)return aa-ab;
  if(a.facility&&b.facility&&!(state.sort==="dist"&&home)){
   var WO={"東灘区":0,"灘区":1,"中央区":2,"兵庫区":3,"北区":4,"長田区":5,"須磨区":6,"垂水区":7,"西区":8};
   var wa=WO[a.f.ward]!=null?WO[a.f.ward]:9,wb=WO[b.f.ward]!=null?WO[b.f.ward]:9;
   if(wa!==wb)return wa-wb;
   if(a.f.city!==b.f.city)return a.f.city<b.f.city?-1:1;
   return a.f.name<b.f.name?-1:a.f.name>b.f.name?1:0}
  if(state.sort==="dist"&&home){var dd=(a.dist==null?1e12:a.dist)-(b.dist==null?1e12:b.dist);if(dd)return dd;
   var da2=a.date?a.date.getTime():8.64e15,db2=b.date?b.date.getTime():8.64e15;if(da2!==db2)return da2-db2;
   var sa2=sortStart(a.e,a.date),sb2=sortStart(b.e,b.date);
   return (sa2==null?9999:sa2)-(sb2==null?9999:sb2)}
  var da=a.date?a.date.getTime():8.64e15,db=b.date?b.date.getTime():8.64e15;
  if(da!==db)return da-db;
  var sa=sortStart(a.e,a.date),sb=sortStart(b.e,b.date);
  if(sa!==sb)return (sa==null?9999:sa)-(sb==null?9999:sb);
  return a.f.city===b.f.city?(a.f.name<b.f.name?-1:a.f.name>b.f.name?1:0):(a.f.city<b.f.city?-1:1)});
 return out}
// ピンの階層（v13）: 全部同じ大きさの円で出すと、園587施設が
// 地図を埋めて見にくい（2026-12-17 本人スマホ報告）。主役だけを
// 文字つきピンにし、その他は小さな点に落とし、密集地は件数でまとめる。
// 赤は今日の行事があり本日終了と判定できない施設（時刻判定不能を含む）。本日終了は赤にしない。
function liveToday(f){return f.today.some(function(e){return timeState(BASE,e)!=="ended"})}
function colorOf(f){return liveToday(f)?"#d93025":"#515154"}
function pinLabel(f){
 if(f.jidokan)return"館";
 if(f.hiroba&&f.hiroba.other)return"遊";
 if(f.other)return /博物館|動物園|水族館|科学館|あそび|キッズ|公園|美術/.test((f.other.category||"")+f.name)?"遊":"施";
 if(f.en||f.events.length)return"園";
 if(f.hyogo)return /保育|幼稚園|こども園/.test((f.hyogo.category||"")+f.name)?"園":"施";
 if(f.byouji)return"病";
 if(f.daretsu)return"園";
 if(f.hiroba)return"ひ";
 return"施"}

var MAP=null,MK={},IW=null,homeMarker=null,homeCircle=null,homeRings=[],pickMode=false,mapFailed=false;
function telNum(p,city){p=String(p||"");
 // 市外局番なしの番号に 078 を補うのは神戸市の施設だけ（他市は推測で補わない）
 return city==="神戸市"&&/^\d{3}-\d{4}$/.test(p)?"078-"+p:p}
function phoneHtml(f){if(!f.phone)return"";
 var note=(f.hiroba&&f.hiroba.phone_note)?"（"+esc(f.hiroba.phone_note)+"）":"";
 var tn=telNum(f.phone,f.city);if(/^0/.test(tn))return"<a href='tel:"+esc(tn)+"'>電話 "+esc(tn)+note+"</a>";
 return"<span class='nophone'>電話 "+esc(f.phone)+"</span>"}
function noAgeText(e){return e.age_status==="none_stated"?"対象年齢の記載なし":"対象年齢未確認"}
function ageLabel(e){var a=e.ages||[];if(!a.length)return"";
 var has02=a.indexOf("0〜2歳")>=0,has3=a.indexOf("3歳〜就学前")>=0,hasEl=a.indexOf("小学生")>=0;
 if(has02&&has3)return"対象0歳〜就学前";if(has02)return"対象0〜2歳";
 if(has3&&hasEl)return"対象3歳〜小学生";if(has3)return"対象3歳〜就学前";if(hasEl)return"対象小学生";
 return"対象"+a.join("・")}
// 一覧の判定行: 時間の状態・予約要否・対象・例外を、判断の順に1行で出す。
// 予約条件・注記は詳細画面で全文を見せる。
function judgeLine(r){
 var parts=[];
 if(r.e){
  if(r.ts==="ended")parts.push("<span class='j ended'>本日終了</span>");
  else if(r.ts==="ongoing")parts.push("<span class='j ongoing'>開催中</span>");
  else if(r.ts==="break")parts.push("<span class='j soon'>"+breakLabel(r.e,r.date)+"</span>");
  else if(r.date&&iso(r.date)===iso(BASE)){
   var now=NOW.getHours()*60+NOW.getMinutes(),_nx=nextSessionStart(resolveTime(r.e,r.date),now),left=_nx==null?null:_nx-now;
   if(left!=null&&left>0&&left<=120){
    parts.push("<span class='j soon wrapj'><span class='nb'>あと約"+durLabel(left)+"で</span><span class='nb'>開始</span></span>")}}
  if(r.e.paid)parts.push("<span class='j paid'>有料</span>");
  var bc=bookingClass(r.e);
  if(bc==="free")parts.push("<span class='j free'>予約不要</span>");
  else if(bc==="required")parts.push(r.risk?"<span class='j risk'>要申込・締切に注意</span>":"<span class='j req'>要申込</span>");
  // v72: 予約要否が公式に分からない行事（unknown）は表示しない（推測で埋めない）
  var al=ageLabel(r.e);
  if(al)parts.push("<span class='j wrapj'>"+esc(al)+"</span>");
  else if(state.age)parts.push("<span class='j unknown wrapj'>"+noAgeText(r.e)+"</span>");
  if(r.undated)parts.push("<span class='j unknown'>日付未確定</span>");
  if(r.regular)parts.push("<span class='j unknown'>毎週の行事</span>");
  var rainM=(r.e.note||"").match(/(\d{1,2})\/(\d{1,2})[^。]*雨天中止/);
  if(/雨天中止/.test(r.e.note||"")&&(!rainM||(r.date&&r.date.getMonth()+1===+rainM[1]&&r.date.getDate()===+rainM[2])))parts.push("<span class='j'>雨天中止</span>");
  else if(/室内/.test(r.e.note||""))parts.push("<span class='j'>室内あり</span>");
  if(r.e.title===r.kind)parts.unshift("<span class='j wrapj'>"+esc(r.kind)+"</span>");
  else parts.unshift("<span class='j fac wrapj'>"+esc(r.f.name)+"</span>");
  parts.push("<span class='j citysmall'>"+esc(cityLabel(r.f))+"</span>");
 }else if(r.kind==="開いている場所"){
  parts.push("<span class='j free'>開館曜日から判定</span>");
  if(r.f.hiroba){
   if(r.f.hiroba.hours)parts.push("<span class='j wrapj'>"+esc(r.f.hiroba.hours)+"</span>");
   if(r.f.hiroba.booking)parts.push("<span class='j wrapj'>"+esc(r.f.hiroba.booking)+"</span>");
  }else if(r.f.jidokan){
   var oi=r.f.jidokan.open;
   parts.push(oi?("<span class='j wrapj'>"+esc((r.f.category||"児童館")+" "+(oi.label||"")+" "+(oi.hours||""))+"</span>")
    :r.f.city==="神戸市"?"<span class='j wrapj'><span class='nb'>児童館</span> <span class='nb'>月〜土</span> <span class='nb'>9:30〜17:00</span></span>"
    :"<span class='j wrapj'>"+esc(r.f.category||"児童館")+"</span>")}
  parts.push("<span class='j'>"+esc(cityLabel(r.f))+"</span>");
 }else if(r.kind==="誰でも通園"){
  parts.push("<span class='j req'>申込み・面談が必要</span>");
  if(dareText(r.f.daretsu))parts.push("<span class='j wrapj'>"+esc(dareText(r.f.daretsu))+"</span>");
  else if(r.f.daretsu.accepted_ages)parts.push("<span class='j wrapj'>受入 "+r.f.daretsu.accepted_ages.map(function(a){return a+"歳"}).join("・")+"</span>");
  else if(r.f.daretsu.target)parts.push("<span class='j wrapj'>対象 "+esc(r.f.daretsu.target)+"</span>");
  if(r.f.daretsu.schedule)parts.push("<span class='j wrapj'>"+esc(r.f.daretsu.schedule)+"</span>");
  parts.push("<span class='j citysmall'>"+esc(cityLabel(r.f))+"</span>");
 }else if(r.kind==="園"){
  parts.push("<span class='j wrapj'>"+esc(r.f.en.category)+"</span>");
  if(r.f.en.accept_from)parts.push("<span class='j wrapj'>受入 "+esc(r.f.en.accept_from)+"〜</span>");
  if(dareVisible(r.f))parts.push("<span class='j req'>誰でも通園あり</span>");
  parts.push("<span class='j citysmall'>"+esc(cityLabel(r.f))+"</span>");
  if(r.f.en.coord_level==="town")parts.push("<span class='j wrapj'><span class='nb'>ピンは</span><span class='nb'>町名レベルの概略</span></span>");
 }else if(r.kind==="子育て施設"){
   parts.push("<span class='j wrapj'>"+esc(r.f.city)+"</span>");
   parts.push("<span class='j wrapj'>"+esc(r.f.hyogo.category||"子育て施設")+"</span>");
   if(!r.f.lat)parts.push("<span class='j unknown wrapj'><span class='nb'>地図ピンなし</span><span class='nb'>（住所未掲載）</span></span>");
   else if(r.f.hyogo.coord_level==="town")parts.push("<span class='j wrapj'><span class='nb'>ピンは</span><span class='nb'>町名レベルの概略</span></span>");
   else if(r.f.hyogo.coord_level==="block")parts.push("<span class='j wrapj'><span class='nb'>ピンは</span><span class='nb'>街区レベルの概略</span></span>");
   if(r.f.hyogo.hours)parts.push("<span class='j wrapj'>"+esc(r.f.hyogo.hours)+"</span>");
 }else if(r.kind==="子育てひろば"){
  parts.push("<span class='j'>子育てひろば</span>");
  if(r.f.hiroba.ages)parts.push("<span class='j wrapj'>"+esc(r.f.hiroba.ages)+"</span>");
  else parts.push("<span class='j unknown wrapj'>対象年齢は公式でご確認ください</span>");
  if(r.f.hiroba.hours)parts.push("<span class='j wrapj'>"+esc(r.f.hiroba.hours)+"</span>");
  if(r.f.hiroba.booking)parts.push("<span class='j wrapj'>"+esc(r.f.hiroba.booking)+"</span>");
  if(r.f.hiroba.note)parts.push("<span class='j wrapj'>"+esc(r.f.hiroba.note)+"</span>");
  parts.push("<span class='j citysmall'>"+esc(cityLabel(r.f))+"</span>");
 }else if(r.kind==="その他"&&r.f.other){
  parts.push("<span class='j wrapj'>"+esc(r.f.other.category||"その他")+"</span>");
  if(r.f.other.fee&&/^有料/.test(r.f.other.fee))parts.push("<span class='j paid'>有料</span>");
  parts.push("<span class='j citysmall'>"+esc(cityLabel(r.f))+"</span>");
 }else{
  parts.push("<span class='j wrapj'>"+esc(r.f.jidokan?(r.f.category||"児童館"):r.kind)+"</span>");
  parts.push("<span class='j citysmall'>"+esc(cityLabel(r.f))+"</span>");
 }
 return parts.join("<span class='jsep'>・</span>")}
// 詳細画面の状態表示（従来の1つだけ表示を維持）
function badges(r){
 if(r.ts==="ended")return "<span class='badge ended'>本日終了</span>";
 if(r.risk)return "<span class='badge risk wrapj'><span class='nb'>事前申込・</span><span class='nb'>締切に注意</span></span>";
 if(r.ts==="break")return "<span class='badge soon'>"+breakLabel(r.e,r.date)+"</span>";
 if(r.ts==="ongoing")return "<span class='badge ongoing wrapj'><span class='nb'>開催中・</span><span class='nb'>途中参加は施設に確認</span></span>";
 if(r.undated)return "<span class='badge unknown'>日付未確定</span>";
 return ""}
function hasEvidence(f){ // 収録日表示の根拠: 出典URLがどこかに実在する施設だけ（URLの存在は確認の証明ではないため、表示文言は収録日にする）
 if(safeUrl(f.source_url)||safeUrl(f.hp_url)||safeUrl(f.event_url)||safeUrl(f.website)||
    safeUrl(f.site_url)||safeUrl(f.official_ward_url)||safeUrl(f.newsletter_url)||safeUrl(f.url))return true;
 var rs=[f.daretsu,f.jidokan,f.en,f.hiroba,f.other];
 for(var i=0;i<rs.length;i++){var r=rs[i];
  if(r&&(safeUrl(r.source_url)||safeUrl(r.hp_url)||safeUrl(r.site_url)||safeUrl(r.newsletter_url)))return true}
 if(f.roles)for(var k in f.roles){var q=f.roles[k];
  if(q&&safeUrl(q.source_url))return true}
 if(f.services)for(var s2=0;s2<f.services.length;s2++)
  if(safeUrl(f.services[s2].source_url))return true;
 return (f.events||[]).some(function(e){return !!safeUrl(e.source)})}
function recordedLabel(f){if(!hasEvidence(f))return "";
 var m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(f.checked||"");
 return m?("出典：公式ページ等（"+(+m[2])+"月"+(+m[3])+"日収録）"):""}
// v73 鮮度: 収録日から35日を超えたら、その旨を1行出す（表示日付は更新しない）。
// 月次更新は毎月25日実施・月末期限。25日同士の間隔は最長31日なので、
// 期限内に更新されれば注記はほぼ出ず、更新が遅れた分だけ残る（14日だと常態化する）。
// 出典リンクの無い施設は収録日自体を表示しないため注記も出さない（台帳v73に記録）。
function staleNote(f){if(!hasEvidence(f))return "";
 var d=parseISO(f.checked||"");if(isNaN(d.getTime()))return "";
 var diff=Math.round((BASE-d)/86400000);
 return diff>35?("収録から"+diff+"日たっています。公式ページでご確認ください。"):""}
function stableUrl(f,date,e){var p=new URLSearchParams();p.set("facility",f.id);
 if(ADM_CITIES.indexOf(f.city)>=0)p.set("adm",f.city);
 if(date&&e){p.set("date",iso(date));p.set("event",e.title)}
 return location.origin+location.pathname+"?"+p.toString()}
// カレンダー登録は、開始・終了とも原文（または「各回約40分」等の
// 所要時間の注記）から一意に決まる回だけ。終了不明（開始のみ）を
// 開始+60分で確定登録しない（修正ループ9）。終了が幅・条件で決まらない
// もの（「15～30分程度」「おべんとうひろばがない場合は12:00まで」）も
// 同じく出さない。ボタン表示は calLink の有無で判定するため、
// ICS と Google で条件をそろえる。
function calSessions(e,date){var rt=resolveTime(e,date);
 if(!date||!rt.known||!rt.sessions||!rt.sessions.length)return null;
 if(rt.noEnded&&rt.endBound!=null)return null;
 for(var i=0;i<rt.sessions.length;i++)
  if(rt.sessions[i].start==null||rt.sessions[i].end==null)return null;
 return rt}
function icsText(f,date,e){var rt=calSessions(e,date);
 if(!rt)return "";
 function fmt(d,min){return d.getFullYear()+pad(d.getMonth()+1)+pad(d.getDate())+"T"+pad(Math.floor(min/60))+pad(min%60)+"00"}
 function escI(s){return String(s||"").replace(/\\/g,"\\\\").replace(/;/g,"\\;").replace(/,/g,"\\,").replace(/\n/g,"\\n")}
 var sess=rt.sessions;
 var lines=["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//kosodate-map//JA"];
 sess.forEach(function(s,i){
  lines.push("BEGIN:VEVENT",
   "UID:"+f.id+"-"+iso(date)+"-"+s.start+"@kosodate-map",
   "DTSTAMP:"+new Date().toISOString().replace(/[-:]/g,"").replace(/\.\d{3}Z$/,"Z"),
   "DTSTART:"+fmt(date,s.start),"DTEND:"+fmt(date,s.end),
   "SUMMARY:"+escI(f.name+"「"+e.title+"」"+(sess.length>1?"（"+fmtMin(s.start)+"〜"+fmtMin(s.end)+"）":"")),
   "LOCATION:"+escI(f.address||f.name),
   "DESCRIPTION:"+escI((e.time?e.time+" ":"")+(e.booking||"")+
    (sess.length>1?" 全"+sess.length+"つの時間帯（"+sessionsLabel(rt)+"）をまとめて登録しています。":"")+
    " 参加・申込みの前に電話で確認してください。 "+stableUrl(f,date,e)),
   "END:VEVENT")});
 lines.push("END:VCALENDAR");return lines.join("\r\n")}
// Googleカレンダーは1件ずつしか登録できないため、複数時間帯の行事は
// 時間帯を選んで登録する（修正ループ10）。idx 省略時は第1回。
// ICS（icsText）は全時間帯をまとめて登録する。その違いは
// calButtonsHtml がボタン付近に明示する。
function calLink(f,date,e,idx){var rt=calSessions(e,date);
 if(!rt)return"";
 var i=idx==null?0:idx;
 if(i<0||i>=rt.sessions.length)return"";
 function fmt(d,min){return d.getFullYear()+pad(d.getMonth()+1)+pad(d.getDate())+"T"+pad(Math.floor(min/60))+pad(min%60)+"00"}
 var s0=rt.sessions[i],multi=rt.sessions.length>1;
 var s=fmt(date,s0.start),en=fmt(date,s0.end);
 return "https://calendar.google.com/calendar/render?action=TEMPLATE&text="+
  encodeURIComponent(f.name+"「"+e.title+"」"+(multi?"（"+fmtMin(s0.start)+"〜"+fmtMin(s0.end)+"）":""))+
  "&dates="+s+"/"+en+"&location="+encodeURIComponent(f.address)+"&details="+
  encodeURIComponent((e.time?e.time+" ":"")+(e.booking||"")+
   (multi?" 全"+rt.sessions.length+"つの時間帯（"+sessionsLabel(rt)+"）のうち、"+
     fmtMin(s0.start)+"〜"+fmtMin(s0.end)+"のみの登録です。":"")+
   " 参加・申込みの前に電話で確認してください。")}
// カレンダーボタン一式。要約部（iwsub）と「今後の日程」の両方で使う。
// 複数時間帯のときだけ、ICS=全時間帯／Google=選んだ時間帯のみ、を
// ボタン付近に明示し、Googleリンクを時間帯ごとに並べる。
// 「回目」と呼ばないのは、午前・午後の分割開室や対象年齢別の
// 時間帯もここに含まれるため（全てに正確なのは「時間帯」）。
function calButtonsHtml(f,date,e,cls){var rt=calSessions(e,date);
 if(!rt)return"";
 var sess=rt.sessions,multi=sess.length>1;
 var h="<div class='"+cls+(multi?" calmulti":"")+"'>";
 if(multi)h+="<span class='calnote'>この日は時間帯が"+sess.length+"つあります。"+
  "「カレンダーに入れる」は全ての時間帯をまとめて登録します。"+
  "Googleカレンダーは時間帯を選んでください（選んだ時間帯のみ登録されます）。</span>";
 h+="<button type='button' class='"+(cls.indexOf("iwsub")>=0?"iwbtn icsbtn":"icsbtn")+"' data-ics='"+esc(f.id)+
  "' data-icsdate='"+iso(date)+"' data-icstitle='"+esc(e.title)+
  "'>カレンダーに入れる"+(multi?"（全"+sess.length+"つの時間帯）":"")+"</button>";
 sess.forEach(function(s,i){
  h+=" <a target='_blank' rel='noopener' href='"+calLink(f,date,e,i)+
   "'>Googleカレンダー"+(multi?" "+fmtMin(s.start)+"〜"+fmtMin(s.end):"")+"</a>"});
 return h+"</div>"}
// v20（2026-12-17 本人報告＋ChatGPT・Claude実相談 consult-v20）:
// 吹き出しは施設の詳細ページではなく「明日行くか」の要約。
// 最初の高さは 施設名／直近の行事（明日を目立たせる）／予約・対象／
// 住所1行／道順・電話 の5つでスクロールなしに完結させ、
// 施設説明・出典・今後の日程は「詳しく見る」の折りたたみへ回す。
// 過去・本日終了の日程は出さない。データが無い項目は出さない。
function upcomingEvents(f,limit){
 var out=[];
 for(var i=0;i<=60&&out.length<limit;i++){var dt=addDays(BASE,i);
  eventsOn(f,dt).forEach(function(e){
   if(out.length>=limit)return;
   if(timeState(dt,e)==="ended")return;
   out.push({date:dt,e:e,regular:isRegular(e,dt)})})}
 return out}
function eventJudge(f,x){
 var e=x.e,parts=[];
 parts.push("<span class='j wrapj'>"+esc(e.title)+"</span>");
 if(e.paid)parts.push("<span class='j paid'>有料</span>");
 var bc=bookingClass(e);
 if(bc==="free")parts.push("<span class='j free'>予約不要</span>");
 else if(bc==="required")parts.push(deadlineRisk(x.date,e)?"<span class='j risk'>要申込・締切に注意</span>":"<span class='j req'>要申込</span>");
 var al=ageLabel(e);
 if(al)parts.push("<span class='j wrapj'>"+esc(al)+"</span>");
 if(/雨天中止/.test(e.note||""))parts.push("<span class='j'>雨天中止</span>");
 else if(/室内/.test(e.note||""))parts.push("<span class='j'>室内あり</span>");
 var _ts=timeState(x.date,e);
 if(_ts==="ongoing")parts.push("<span class='j ongoing'>開催中</span>");
 if(_ts==="break")parts.push("<span class='j soon'>"+breakLabel(e,x.date)+"</span>");
 if(_ts==="ended")parts.push("<span class='j ended'>本日終了</span>");
 var _rt=resolveTime(e,x.date);
 if(_rt.closure&&!/閉館|閉室|休み/.test(e.time||""))
  parts.push("<span class='j wrapj'>"+fmtMin(_rt.closure.start)+"–"+fmtMin(_rt.closure.end)+"閉館</span>");
 return parts.join("<span class='jsep'>・</span>")}
// 公式HP／イベントのリンク解決（v21）: 新フィールド hp_url/event_url を最優先し、
// 無ければ既存フィールドから拾う。施設本体と各データ（児童館・誰でも通園・
// 尼崎明石・園）のどこに入っていても拾えるようにする。
function facLinks(f){
 var srcs=[f,f.jidokan,f.daretsu,f.hyogo,f.en,f.hiroba];
 function pick(keys){for(var i=0;i<keys.length;i++)for(var j=0;j<srcs.length;j++){
   var v=srcs[j]&&srcs[j][keys[i]];if(v&&safeUrl(v))return{url:v,key:keys[i]}}return{url:"",key:""}}
 function pickLabel(k){for(var j=0;j<srcs.length;j++){var v=srcs[j]&&srcs[j][k];if(v)return v}return ""}
 var hp=pick(["hp_url","website","site_url","official_ward_url","url"]);
 var ev=pick(["event_url","newsletter_url","site_url","official_ward_url"]);
 var hpLab=pickLabel("hp_label"),evLab=pickLabel("event_label");
 // イベント専用リンクが無く施設HPだけある場合は公式ページと同じURLになる（詳細では重複させない）
 if(!ev.url&&hp.url)ev={url:hp.url,key:"hp_fallback"};
 // ボタン名はリンク先と一致させる（市の案内を施設HPと偽らない等）
 var src=pick(["source_url"]);
 return{hp:hp.url,ev:ev.url,src:src.url,explicit:!!(hpLab||evLab),
  hpLabel:(hpLab==="公式HP"?"公式ページ":hpLab)||(hp.key==="official_ward_url"?"神戸市の施設案内":"公式ページ"),
  evLabel:evLab||(ev.key==="event_url"?"イベント":
   ev.key==="newsletter_url"?"館だより":
   ev.key==="official_ward_url"?"神戸市の施設案内":"公式ページでイベント確認")}}
// 4月入園の申込状況・最低点（v26項目4）。数字は公式表で確認できた分だけ。
// 年齢別内訳が確定できない行は合計だけを出し、内訳は未確認と明記する。
var ADM_BY_EN=null;
var BORDER_SCORES={"2026":{"en-014":{"1":"200","2":"入所なし","3":"170","4":"内定1名","5":"入所なし"},"en-252":{"1":"170","4":"入所なし","5":"入所なし"},"en-015":{"1":"200","3":"枠なし","4":"枠なし","5":"内定1名"},"en-016":{"0":"120","1":"200","3":"200点超","4":"枠なし","5":"枠なし"},"en-017":{"1":"180","2":"枠なし","3":"枠なし","4":"枠なし","5":"枠なし"},"en-018":{"0":"170","1":"200","2":"200点超","3":"枠なし","4":"枠なし","5":"入所なし"},"en-019":{"3":"160","4":"枠なし","5":"枠なし"},"en-020":{"0":"200点超","1":"180","2":"枠なし","3":"内定1名","4":"枠なし","5":"枠なし"},"en-021":{"1":"200点超","2":"枠なし","3":"内定1名","4":"枠なし","5":"枠なし"},"en-022":{"0":"枠なし","1":"枠なし","2":"入所なし","3":"入所なし","4":"入所なし","5":"入所なし"},"en-023":{"1":"165","2":"200","3":"165"},"en-024":{"1":"200点超","2":"枠なし","3":"200点超","4":"枠なし","5":"枠なし"},"en-025":{"1":"200","2":"枠なし","3":"枠なし","4":"枠なし","5":"枠なし"},"en-026":{"0":"118","1":"200点超","2":"内定1名","3":"枠なし","4":"枠なし","5":"枠なし"},"en-027":{"2":"200","3":"160","4":"入所なし","5":"内定1名"},"en-028":{"1":"200","2":"枠なし","3":"200点超","4":"内定1名","5":"枠なし"},"en-029":{"1":"200","2":"枠なし","3":"枠なし","4":"内定1名","5":"枠なし"},"en-030":{"1":"200","2":"196","5":"枠なし"},"en-031":{"1":"175","4":"内定1名","5":"内定1名"},"en-255":{"3":"入所なし","4":"入所なし","5":"入所なし"},"en-256":{"0":"200","1":"200","2":"内定1名","3":"枠なし","4":"枠なし","5":"枠なし"},"en-032":{"1":"200","2":"入所なし","4":"内定1名","5":"入所なし"},"en-034":{"0":"200","1":"200","2":"内定1名","3":"枠なし","4":"枠なし","5":"入所なし"},"en-033":{"1":"200","2":"125","3":"146","4":"枠なし","5":"枠なし"},"en-257":{"1":"110","2":"内定1名","4":"枠なし","5":"200点超"},"en-035":{"1":"110","2":"内定1名","4":"枠なし","5":"200点超"},"en-039":{"4":"枠なし","5":"入所なし"},"en-037":{"3":"200","4":"枠なし","5":"枠なし"},"en-038":{"2":"175","3":"内定1名","4":"200点超","5":"枠なし"},"en-258":{"1":"120","3":"入所なし","5":"入所なし"},"en-259":{"0":"入所なし","2":"入所なし","3":"200"},"en-260":{"2":"枠なし","4":"入所なし","5":"内定1名"},"en-261":{"0":"125","1":"200","2":"200","4":"枠なし","5":"200点超"},"en-262":{"0":"入所なし","1":"200点超","3":"入所なし","4":"入所なし","5":"入所なし"},"en-263":{"0":"入所なし","2":"入所なし","4":"入所なし","5":"入所なし"},"en-264":{"1":"200","2":"200","3":"200","5":"入所なし"},"en-265":{"0":"200","2":"170","5":"内定1名"},"en-266":{"1":"200"},"en-267":{"1":"180","3":"入所なし","4":"入所なし","5":"入所なし"},"en-268":{"1":"200","2":"枠なし","3":"枠なし","4":"枠なし","5":"枠なし"},"en-269":{"1":"200","2":"内定1名","4":"枠なし","5":"内定1名"},"en-270":{"2":"入所なし","3":"入所なし"},"en-271":{"1":"200","2":"枠なし","3":"枠なし","4":"内定1名","5":"枠なし"},"en-273":{"0":"200","1":"200","2":"195","3":"200","4":"枠なし","5":"枠なし"},"en-275":{"1":"200点超","3":"195","4":"枠なし","5":"枠なし"},"en-276":{"0":"120","1":"200","2":"200","3":"内定1名","4":"枠なし","5":"枠なし"},"en-277":{"1":"内定1名","2":"枠なし","3":"枠なし","4":"枠なし","5":"枠なし"},"en-278":{"0":"200","1":"200","2":"枠なし","3":"枠なし","4":"内定1名","5":"枠なし"},"en-279":{"2":"入所なし","3":"入所なし","4":"枠なし","5":"入所なし"},"en-280":{"2":"入所なし","3":"入所なし","4":"内定1名","5":"入所なし"},"en-281":{"0":"200","1":"200","2":"枠なし","3":"枠なし","4":"内定1名","5":"入所なし"},"en-282":{"0":"入所なし"},"en-283":{"1":"入所なし","2":"内定1名"},"en-284":{"0":"入所なし","1":"150","2":"枠なし"},"en-285":{"0":"内定1名","2":"内定1名"},"en-286":{"0":"入所なし","2":"入所なし"},"en-287":{"1":"200"},"en-290":{"0":"入所なし","2":"枠なし"},"en-288":{"0":"入所なし","1":"入所なし","2":"内定1名"},"en-289":{"0":"200点超","1":"入所なし","2":"枠なし"},"en-291":{"0":"入所なし","1":"枠なし","2":"枠なし"},"en-292":{"2":"枠なし"},"en-294":{"0":"入所なし","1":"入所なし","2":"入所なし"},"en-293":{"0":"入所なし","2":"内定1名"},"en-295":{"1":"200","2":"枠なし"},"en-296":{"0":"入所なし","1":"200","2":"枠なし"},"en-297":{"0":"入所なし","2":"200"},"en-298":{"0":"180","1":"枠なし","2":"枠なし"},"en-299":{},"en-301":{"0":"入所なし","1":"入所なし"},"en-300":{"0":"入所なし","2":"入所なし"},"en-302":{"0":"入所なし","1":"入所なし","2":"入所なし"},"en-057":{"3":"内定1名","4":"枠なし","5":"枠なし"},"en-309":{"2":"120"},"en-045":{"0":"160","1":"200","2":"175","3":"枠なし","4":"枠なし","5":"枠なし"},"en-046":{"0":"120","1":"200","2":"200点超","3":"内定1名","4":"枠なし","5":"枠なし"},"en-303":{"0":"200","1":"200","2":"120","4":"枠なし","5":"入所なし"},"en-048":{"0":"200点超","1":"200","2":"200","3":"内定1名","4":"枠なし","5":"枠なし"},"en-304":{"1":"200点超","2":"枠なし","3":"枠なし","4":"枠なし","5":"枠なし"},"en-047":{"0":"100","2":"枠なし","3":"枠なし","4":"枠なし","5":"枠なし"},"en-049":{"3":"155","4":"内定1名","5":"枠なし"},"en-050":{"0":"200","1":"200","2":"枠なし","3":"枠なし","4":"枠なし","5":"枠なし"},"en-305":{"1":"200","2":"枠なし"},"en-051":{"0":"165","1":"200","3":"195","4":"内定1名","5":"入所なし"},"en-052":{"2":"200点超","3":"内定1名","4":"枠なし"},"en-306":{"1":"200"},"en-053":{"1":"200","2":"枠なし","3":"内定1名","4":"枠なし","5":"枠なし"},"en-307":{"0":"110","1":"200点超","2":"内定1名","3":"枠なし","4":"枠なし","5":"入所なし"},"en-308":{"1":"内定1名"},"en-054":{"0":"195","1":"200","2":"入所なし","3":"入所なし","4":"内定1名","5":"枠なし"},"en-055":{"0":"183","1":"120","2":"内定1名","3":"枠なし","4":"枠なし","5":"枠なし"},"en-056":{"1":"200","2":"内定1名","3":"内定1名","4":"枠なし","5":"枠なし"},"en-058":{"1":"200点超","2":"枠なし","3":"内定1名","4":"内定1名","5":"枠なし"},"en-059":{"1":"200点超","2":"200","4":"200点超","5":"枠なし"},"en-310":{"1":"200点超","2":"200","4":"200点超","5":"枠なし"},"en-060":{"1":"200点超","2":"内定1名","3":"内定1名","4":"枠なし","5":"枠なし"},"en-041":{"2":"185","3":"入所なし","4":"入所なし","5":"入所なし"},"en-043":{"1":"200","2":"185","3":"内定1名"},"en-044":{"5":"入所なし"},"en-311":{"5":"入所なし"},"en-312":{"5":"入所なし"},"en-313":{"0":"175","1":"110","3":"枠なし","4":"入所なし","5":"入所なし"},"en-314":{"1":"200","3":"枠なし","5":"入所なし"},"en-315":{"0":"170","1":"200","2":"200","3":"200","4":"内定1名","5":"内定1名"},"en-316":{"2":"入所なし","3":"枠なし","4":"枠なし","5":"入所なし"},"en-317":{"2":"入所なし","4":"枠なし","5":"枠なし"},"en-318":{"0":"200","1":"200","2":"枠なし","3":"枠なし","4":"枠なし","5":"枠なし"},"en-319":{"1":"200","2":"枠なし","3":"枠なし","4":"枠なし","5":"枠なし"},"en-320":{"1":"枠なし","3":"枠なし","4":"枠なし","5":"枠なし"},"en-321":{"0":"200","1":"200","2":"内定1名","5":"入所なし"},"en-324":{"0":"200","1":"200点超","2":"内定1名","3":"100点未満","4":"枠なし","5":"枠なし"},"en-322":{"0":"200点超","1":"200","3":"入所なし","5":"入所なし"},"en-323":{"3":"入所なし","4":"入所なし","5":"入所なし"},"en-325":{"1":"200","3":"200点超","4":"入所なし","5":"枠なし"},"en-326":{"4":"枠なし","5":"枠なし"},"en-327":{"0":"入所なし"},"en-328":{"0":"入所なし"},"en-329":{"1":"200","2":"入所なし"},"en-330":{"1":"200","2":"入所なし"},"en-331":{"2":"180"},"en-332":{"0":"110","1":"200","2":"枠なし"},"en-333":{"0":"入所なし"},"en-334":{"0":"入所なし"},"en-335":{"0":"入所なし","2":"入所なし"},"en-336":{"1":"入所なし","2":"入所なし"},"en-338":{"1":"内定1名","2":"入所なし"},"en-337":{"0":"入所なし"},"en-339":{"1":"180","2":"入所なし"},"en-342":{"0":"入所なし","2":"入所なし"},"en-341":{"0":"入所なし","1":"180","2":"枠なし"},"en-340":{"2":"入所なし"},"en-343":{"1":"入所なし","2":"入所なし"},"en-344":{"0":"200","1":"190","2":"枠なし"},"en-345":{"0":"110","2":"入所なし"},"en-346":{"1":"200","2":"枠なし"},"en-347":{"0":"内定1名","1":"枠なし","2":"枠なし"},"en-070":{"2":"内定1名","3":"180","5":"入所なし"},"en-071":{"0":"200","1":"190","2":"枠なし","3":"200点超","4":"枠なし","5":"入所なし"},"en-072":{"1":"200","2":"180","3":"200点超","4":"入所なし","5":"枠なし"},"en-073":{"0":"200","1":"200点超","2":"枠なし","3":"内定1名","4":"枠なし","5":"枠なし"},"en-074":{"4":"内定1名","5":"入所なし"},"en-075":{"1":"200","2":"180","3":"200点超","4":"枠なし","5":"枠なし"},"en-076":{"0":"183","1":"200","3":"枠なし","4":"170","5":"枠なし"},"en-348":{"1":"200","2":"内定1名","3":"枠なし","4":"枠なし","5":"入所なし"},"en-082":{"1":"126","2":"200","3":"170","4":"入所なし","5":"入所なし"},"en-077":{"1":"175","3":"内定1名","4":"内定1名","5":"枠なし"},"en-078":{"1":"185","2":"入所なし","4":"入所なし","5":"入所なし"},"en-079":{"0":"110","1":"200点超","2":"200点超","3":"枠なし","4":"枠なし","5":"入所なし"},"en-349":{"1":"200","2":"枠なし","3":"入所なし","4":"枠なし","5":"入所なし"},"en-350":{"3":"枠なし","4":"内定1名","5":"入所なし"},"en-080":{"2":"枠なし","3":"枠なし","4":"入所なし","5":"枠なし"},"en-351":{"2":"枠なし","3":"枠なし","4":"入所なし","5":"枠なし"},"en-352":{"3":"200点超","5":"入所なし"},"en-353":{"3":"200","4":"125","5":"枠なし"},"en-081":{"3":"177","4":"枠なし","5":"枠なし"},"en-354":{"1":"120","2":"150","3":"内定1名","4":"枠なし","5":"枠なし"},"en-357":{"2":"入所なし","4":"枠なし","5":"入所なし"},"en-358":{"0":"120","1":"116","2":"入所なし","3":"入所なし"},"en-359":{"1":"200","2":"内定1名","4":"内定1名","5":"入所なし"},"en-355":{"0":"200","2":"枠なし","4":"入所なし","5":"入所なし"},"en-356":{"1":"110","2":"入所なし","3":"枠なし","4":"枠なし","5":"内定1名"},"en-360":{"1":"200","3":"160","5":"入所なし"},"en-361":{"2":"枠なし","4":"内定1名"},"en-362":{"0":"125","1":"200","2":"内定1名","3":"枠なし","4":"160","5":"枠なし"},"en-363":{"1":"200","2":"内定1名","3":"内定1名","4":"枠なし","5":"枠なし"},"en-364":{"0":"180","1":"200点超","2":"200","3":"入所なし","4":"入所なし","5":"入所なし"},"en-365":{"1":"200点超","2":"200","3":"200点超","4":"内定1名","5":"内定1名"},"en-366":{"3":"枠なし","4":"枠なし","5":"内定1名"},"en-367":{"0":"200","1":"200","2":"200点超","3":"枠なし","4":"枠なし","5":"入所なし"},"en-368":{"2":"枠なし","3":"入所なし","4":"枠なし","5":"枠なし"},"en-369":{"0":"内定1名","1":"内定1名","2":"入所なし","3":"内定1名","4":"入所なし","5":"入所なし"},"en-370":{"0":"200","1":"200","2":"200","4":"枠なし","5":"枠なし"},"en-371":{"0":"入所なし"},"en-372":{"1":"入所なし","2":"入所なし"},"en-373":{"0":"200","1":"110","2":"内定1名"},"en-374":{"0":"165","1":"120","2":"内定1名"},"en-375":{"1":"入所なし","2":"内定1名"},"en-376":{"0":"入所なし","1":"入所なし","2":"入所なし"},"en-380":{"0":"入所なし"},"en-378":{"0":"入所なし","1":"180","2":"枠なし"},"en-379":{"0":"入所なし","2":"入所なし"},"en-381":{"1":"入所なし","2":"枠なし"},"en-382":{"0":"内定1名","1":"110","2":"入所なし"},"en-384":{"1":"200点超","2":"内定1名"},"en-383":{"0":"入所なし","1":"120"},"en-385":{"0":"110","1":"200","2":"枠なし"},"en-386":{"0":"入所なし","1":"入所なし","2":"入所なし"},"en-388":{"1":"内定1名","2":"入所なし"},"en-387":{"0":"入所なし","1":"200","2":"枠なし"},"en-390":{"0":"110","1":"200点超","2":"入所なし"},"en-391":{"1":"内定1名","2":"枠なし"},"en-389":{"1":"125","2":"枠なし"},"en-392":{"1":"195","2":"185"},"en-393":{"0":"内定1名","2":"入所なし"},"en-394":{"0":"入所なし","1":"入所なし","2":"枠なし"},"en-093":{"3":"170","4":"入所なし","5":"入所なし"},"en-092":{"0":"175","1":"200","2":"枠なし","3":"内定1名","4":"入所なし","5":"枠なし"},"en-085":{"0":"170","1":"200点超","2":"200","3":"内定1名","4":"枠なし","5":"入所なし"},"en-086":{"1":"200点超","3":"枠なし","4":"枠なし","5":"枠なし"},"en-087":{"1":"200点超","2":"内定1名","3":"200点超","4":"枠なし","5":"枠なし"},"en-088":{"3":"200","4":"枠なし","5":"内定1名"},"en-089":{"2":"枠なし","4":"枠なし","5":"枠なし"},"en-090":{"1":"200","2":"枠なし","4":"枠なし","5":"枠なし"},"en-091":{"0":"200","1":"200","2":"枠なし","3":"196","4":"入所なし","5":"枠なし"},"en-094":{"2":"126","4":"枠なし","5":"枠なし"},"en-095":{"1":"200点超","2":"枠なし","3":"200点超","5":"入所なし"},"en-395":{"1":"200点超","2":"枠なし","3":"200点超","5":"入所なし"},"en-096":{"1":"200","3":"200点超","4":"枠なし","5":"枠なし"},"en-097":{"4":"枠なし","5":"枠なし"},"en-396":{"4":"枠なし","5":"枠なし"},"en-397":{"1":"200","2":"入所なし","3":"120","4":"入所なし","5":"入所なし"},"en-398":{"1":"200","2":"195","3":"枠なし","4":"入所なし","5":"入所なし"},"en-399":{"0":"160","1":"200","2":"200","3":"内定1名","4":"入所なし"},"en-400":{"0":"110","1":"185","2":"入所なし","4":"内定1名"},"en-401":{"1":"200点超","2":"195","3":"内定1名","4":"内定1名","5":"入所なし"},"en-402":{"1":"160","2":"入所なし","3":"枠なし","4":"枠なし","5":"枠なし"},"en-403":{"1":"190","3":"枠なし","5":"入所なし"},"en-404":{"1":"200","2":"枠なし","3":"170","4":"枠なし","5":"入所なし"},"en-405":{"1":"枠なし","2":"枠なし","3":"枠なし","4":"枠なし","5":"枠なし"},"en-406":{"0":"入所なし"},"en-407":{},"en-408":{"1":"200点超","2":"枠なし"},"en-409":{"1":"200","2":"枠なし"},"en-410":{"1":"120","2":"枠なし"},"en-411":{"0":"枠なし","1":"200","2":"枠なし"},"en-412":{"0":"内定1名","1":"120","2":"入所なし"},"en-413":{"1":"120"},"en-414":{"0":"入所なし","1":"200","2":"枠なし"},"en-415":{"0":"200","1":"200","2":"内定1名"},"en-416":{"2":"枠なし"},"en-101":{"0":"197","1":"200点超","2":"枠なし","3":"内定1名","4":"入所なし","5":"枠なし"},"en-102":{"3":"内定1名","4":"枠なし","5":"枠なし"},"en-103":{"2":"枠なし","3":"200","4":"枠なし","5":"枠なし"},"en-104":{"0":"200","1":"195","2":"内定1名","3":"枠なし","4":"入所なし","5":"入所なし"},"en-105":{"0":"200","1":"200点超","2":"200","3":"枠なし","4":"枠なし","5":"枠なし"},"en-106":{"0":"125","1":"200","2":"200点超","3":"枠なし","4":"枠なし","5":"入所なし"},"en-107":{"0":"170","1":"200","2":"200点超","3":"枠なし","4":"枠なし","5":"枠なし"},"en-108":{"1":"200","2":"200点超","4":"200点超","5":"枠なし"},"en-109":{"0":"200","1":"200","2":"内定1名","3":"枠なし","4":"枠なし","5":"入所なし"},"en-110":{"0":"200点超","1":"200","2":"200","4":"枠なし","5":"枠なし"},"en-111":{"1":"200点超","3":"200点超","4":"枠なし","5":"枠なし"},"en-112":{"4":"入所なし","5":"入所なし"},"en-113":{"4":"200点超","5":"200"},"en-114":{"3":"200点超","4":"枠なし","5":"枠なし"},"en-417":{"3":"200点超","4":"枠なし","5":"枠なし"},"en-115":{"1":"200点超","2":"200","3":"200","4":"枠なし"},"en-418":{"4":"入所なし","5":"入所なし"},"en-419":{"0":"170","1":"200点超","2":"200点超","3":"200点超"},"en-420":{"5":"入所なし"},"en-421":{"1":"120","2":"200点超","3":"枠なし","5":"枠なし"},"en-425":{"0":"120","1":"200点超","3":"内定1名","4":"内定1名","5":"入所なし"},"en-422":{"1":"200","2":"枠なし","3":"枠なし","4":"入所なし","5":"枠なし"},"en-424":{"1":"200","2":"内定1名"},"en-426":{"1":"180","2":"枠なし","3":"枠なし","4":"入所なし","5":"入所なし"},"en-427":{"0":"200","1":"200点超","2":"枠なし","3":"枠なし","4":"枠なし"},"en-428":{"0":"入所なし"},"en-429":{},"en-430":{"0":"195","1":"200","2":"枠なし"},"en-431":{"0":"120","1":"200","2":"枠なし"},"en-432":{"1":"200","2":"枠なし"},"en-433":{"1":"200","2":"内定1名"},"en-434":{"0":"入所なし","1":"175","2":"枠なし"},"en-122":{"0":"120","1":"100点未満","3":"内定1名"},"en-123":{"0":"118","1":"200点超","2":"内定1名","3":"枠なし","4":"枠なし","5":"枠なし"},"en-124":{"0":"200","1":"200点超","2":"内定1名","3":"枠なし","4":"枠なし","5":"枠なし"},"en-125":{"1":"200","2":"200点超","3":"170","4":"枠なし","5":"枠なし"},"en-126":{"1":"200","2":"200","3":"200点超","4":"枠なし","5":"枠なし"},"en-127":{"1":"200","2":"200","3":"枠なし","4":"枠なし","5":"枠なし"},"en-128":{"2":"枠なし","5":"枠なし"},"en-129":{"0":"200","1":"190","2":"200","3":"200点超","4":"枠なし","5":"入所なし"},"en-130":{"1":"200","2":"枠なし","3":"枠なし","4":"200点超","5":"入所なし"},"en-435":{"0":"枠なし","1":"135","2":"枠なし"},"en-131":{"3":"枠なし","4":"枠なし","5":"入所なし"},"en-436":{"1":"200","2":"200"},"en-132":{"2":"200","3":"200","4":"200点超","5":"内定1名"},"en-133":{"2":"155","3":"枠なし","4":"枠なし","5":"枠なし"},"en-134":{"1":"200点超","2":"200点超","3":"内定1名","4":"枠なし","5":"枠なし"},"en-437":{"1":"195","2":"内定1名","5":"入所なし"},"en-438":{"1":"200点超","2":"枠なし","3":"200点超","4":"入所なし","5":"枠なし"},"en-439":{"1":"125","2":"内定1名","4":"入所なし","5":"枠なし"},"en-440":{"1":"200点超","2":"195","3":"枠なし","4":"枠なし","5":"枠なし"},"en-441":{"4":"入所なし","5":"枠なし"},"en-442":{"1":"200","2":"内定1名","3":"200","4":"枠なし","5":"入所なし"},"en-443":{"0":"枠なし","2":"枠なし"},"en-444":{"1":"入所なし"},"en-445":{"0":"110","2":"枠なし"},"en-446":{"0":"入所なし","1":"内定1名","2":"200"},"en-447":{"0":"200点超","1":"200点超","2":"枠なし"},"en-448":{"1":"内定1名"},"en-449":{"0":"枠なし"},"en-450":{"0":"入所なし","1":"入所なし","2":"枠なし"},"en-451":{"1":"枠なし","2":"枠なし"},"en-148":{"1":"168","2":"200点超","3":"185","4":"入所なし","5":"入所なし"},"en-139":{"0":"110","1":"200","2":"200点超","3":"枠なし","4":"枠なし","5":"枠なし"},"en-140":{"3":"内定1名","4":"枠なし","5":"入所なし"},"en-141":{"1":"200","2":"200点超","3":"枠なし","4":"内定1名"},"en-142":{"1":"190","2":"入所なし","3":"200点超","4":"入所なし","5":"入所なし"},"en-143":{"2":"200","3":"内定1名","4":"枠なし","5":"入所なし"},"en-147":{"2":"195","3":"160","4":"枠なし","5":"枠なし"},"en-452":{},"en-144":{"0":"200","2":"枠なし","3":"枠なし","4":"枠なし","5":"入所なし"},"en-145":{"1":"125","2":"枠なし","3":"枠なし","4":"入所なし","5":"枠なし"},"en-146":{"1":"200点超","2":"枠なし","3":"枠なし","4":"枠なし","5":"枠なし"},"en-149":{"1":"200点超","2":"内定1名","3":"枠なし","4":"枠なし","5":"枠なし"},"en-150":{"4":"枠なし","5":"枠なし"},"en-453":{"2":"175","4":"入所なし","5":"入所なし"},"en-455":{"1":"175","3":"入所なし","5":"入所なし"},"en-454":{"1":"180","2":"枠なし","3":"入所なし","4":"入所なし"},"en-456":{"5":"入所なし"},"en-457":{"2":"入所なし","4":"入所なし","5":"入所なし"},"en-458":{"3":"入所なし","4":"入所なし","5":"入所なし"},"en-459":{"2":"130","4":"入所なし","5":"入所なし"},"en-460":{"0":"125","4":"入所なし","5":"入所なし"},"en-461":{"0":"200","1":"190","4":"入所なし","5":"入所なし"},"en-462":{"1":"150","2":"枠なし","3":"入所なし","4":"入所なし","5":"入所なし"},"en-463":{"1":"200","2":"195","3":"入所なし","5":"入所なし"},"en-464":{"0":"200","2":"枠なし"},"en-465":{"0":"入所なし","1":"200","2":"枠なし"},"en-466":{"1":"内定1名","2":"枠なし"},"en-155":{"0":"入所なし","3":"入所なし","4":"入所なし","5":"枠なし"},"en-156":{"1":"200点超","3":"200点超","4":"枠なし","5":"枠なし"},"en-157":{"1":"175","2":"内定1名","3":"200点超","4":"内定1名","5":"枠なし"},"en-158":{"4":"枠なし","5":"枠なし"},"en-467":{"0":"入所なし","2":"入所なし","3":"内定1名","4":"内定1名","5":"入所なし"},"en-159":{"1":"170","3":"内定1名","4":"内定1名","5":"枠なし"},"en-470":{"0":"入所なし","1":"内定1名","2":"枠なし","3":"入所なし","4":"枠なし","5":"枠なし"},"en-160":{"0":"126","1":"200","2":"枠なし","3":"枠なし","4":"枠なし","5":"入所なし"},"en-161":{"1":"内定1名","4":"内定1名"},"en-162":{"0":"入所なし","1":"200","2":"200","3":"200点超","4":"200点超","5":"155"},"en-163":{"4":"150"},"en-164":{},"en-165":{"3":"160","4":"内定1名","5":"枠なし"},"en-471":{"1":"180","2":"200点超","5":"入所なし"},"en-472":{"0":"163","1":"200","3":"入所なし","4":"入所なし","5":"入所なし"},"en-473":{"1":"200","2":"枠なし","4":"入所なし"},"en-474":{"1":"200点超","2":"内定1名","4":"枠なし","5":"枠なし"},"en-475":{"2":"入所なし","3":"内定1名","4":"枠なし","5":"入所なし"},"en-477":{"4":"120","5":"枠なし"},"en-478":{"1":"180"},"en-476":{"1":"200点超","2":"内定1名","3":"枠なし","4":"枠なし","5":"入所なし"},"en-479":{"0":"入所なし","1":"入所なし","2":"入所なし"},"en-480":{"1":"内定1名"},"en-481":{"0":"入所なし"},"en-482":{"2":"枠なし"},"en-483":{"0":"枠なし","2":"枠なし"},"en-484":{"0":"枠なし","2":"枠なし"},"en-485":{"0":"入所なし"},"en-486":{"1":"195","2":"枠なし"},"en-487":{"1":"200","2":"枠なし"},"en-488":{"0":"枠なし"},"en-489":{"0":"入所なし","2":"200"},"en-168":{"1":"200","3":"200点超","5":"枠なし"},"en-169":{"1":"200点超","5":"入所なし"},"en-170":{"1":"200点超","2":"200点超","3":"内定1名","4":"枠なし","5":"枠なし"},"en-171":{"1":"200点超","2":"200","3":"枠なし","4":"枠なし","5":"枠なし"},"en-172":{"1":"200","3":"枠なし","4":"内定1名","5":"入所なし"},"en-173":{"0":"125","1":"200","3":"190","4":"内定1名","5":"枠なし"},"en-174":{"2":"185","3":"200点超","4":"200点超","5":"200点超"},"en-491":{"1":"200","5":"入所なし"},"en-492":{"1":"200","2":"200点超","3":"枠なし","4":"入所なし","5":"入所なし"},"en-493":{"1":"200","2":"183","3":"200点超","4":"枠なし","5":"枠なし"},"en-494":{"1":"200","3":"200点超","4":"入所なし","5":"枠なし"},"en-495":{"0":"200点超","1":"200","2":"内定1名","3":"200点超","4":"内定1名","5":"枠なし"},"en-496":{"1":"200","2":"200点超","3":"200点超","4":"200","5":"入所なし"},"en-497":{"0":"入所なし"},"en-498":{"0":"100点未満","1":"200","2":"入所なし"},"en-499":{"0":"入所なし","1":"170"},"en-500":{"1":"200"},"en-181":{"0":"200点超","1":"120","2":"171","4":"内定1名","5":"入所なし"},"en-182":{"0":"150","1":"200点超","2":"入所なし","4":"入所なし","5":"内定1名"},"en-183":{"1":"200","2":"195","4":"枠なし","5":"枠なし"},"en-184":{"0":"200点超","1":"165","3":"内定1名","4":"枠なし","5":"枠なし"},"en-185":{"1":"200","2":"入所なし","3":"入所なし","4":"内定1名","5":"内定1名"},"en-501":{"4":"入所なし","5":"入所なし"},"en-186":{"0":"160","2":"200","4":"枠なし","5":"枠なし"},"en-187":{"1":"200","2":"171","4":"200点超"},"en-188":{"1":"200","2":"枠なし","3":"枠なし","4":"枠なし","5":"枠なし"},"en-189":{"0":"185","1":"200点超","3":"内定1名","4":"枠なし","5":"枠なし"},"en-190":{"0":"200点超","1":"190","2":"200","3":"内定1名","4":"枠なし","5":"内定1名"},"en-191":{"0":"120","2":"200点超","4":"200点超","5":"内定1名"},"en-192":{"2":"枠なし","4":"入所なし","5":"枠なし"},"en-193":{"1":"200","2":"200","3":"200点超","4":"内定1名","5":"枠なし"},"en-194":{"2":"枠なし","3":"枠なし","4":"入所なし","5":"入所なし"},"en-502":{},"en-195":{"0":"200","1":"170","3":"165","4":"内定1名","5":"枠なし"},"en-196":{"1":"200点超","3":"枠なし","4":"枠なし","5":"枠なし"},"en-197":{"1":"120","2":"枠なし","3":"枠なし","4":"枠なし","5":"枠なし"},"en-198":{"0":"120","1":"200点超","3":"枠なし","4":"枠なし","5":"枠なし"},"en-199":{"1":"190","2":"195","3":"195","4":"入所なし","5":"入所なし"},"en-200":{"0":"200","1":"200点超","2":"枠なし","3":"枠なし","4":"枠なし","5":"枠なし"},"en-201":{"0":"100点未満","1":"200","2":"枠なし","3":"内定1名","4":"入所なし","5":"入所なし"},"en-202":{"1":"110","2":"150","3":"内定1名","4":"枠なし","5":"枠なし"},"en-203":{"0":"170","1":"185","2":"195","3":"195","4":"200"},"en-204":{"1":"170","2":"200","3":"191","4":"200点超","5":"190"},"en-206":{"1":"200","4":"200点超","5":"入所なし"},"en-205":{"1":"180","3":"200","4":"枠なし","5":"枠なし"},"en-504":{"0":"入所なし","1":"200","2":"枠なし"},"en-207":{"2":"枠なし"},"en-208":{"1":"200","2":"110","3":"内定1名","4":"枠なし","5":"入所なし"},"en-209":{"5":"入所なし"},"en-210":{"1":"185","3":"155","4":"155","5":"200点超"},"en-211":{"1":"107","2":"100点未満","3":"170","4":"200","5":"100"},"en-212":{"4":"200点超","5":"内定1名"},"en-213":{"5":"入所なし"},"en-505":{"1":"120","2":"入所なし","4":"入所なし","5":"入所なし"},"en-506":{"2":"枠なし","3":"入所なし","4":"入所なし","5":"入所なし"},"en-507":{"1":"110","4":"入所なし","5":"枠なし"},"en-508":{"0":"120","1":"118","2":"枠なし","3":"185","4":"入所なし","5":"入所なし"},"en-509":{"2":"入所なし","3":"150","4":"入所なし","5":"枠なし"},"en-510":{"3":"150","4":"枠なし","5":"入所なし"},"en-511":{"2":"内定1名","3":"入所なし","4":"入所なし","5":"枠なし"},"en-512":{"2":"枠なし","3":"入所なし","4":"入所なし","5":"枠なし"},"en-513":{"0":"200点超","1":"内定1名","2":"内定1名","3":"枠なし","4":"枠なし","5":"枠なし"},"en-514":{"3":"枠なし","4":"枠なし","5":"枠なし"},"en-515":{"0":"枠なし","1":"枠なし","2":"枠なし","3":"入所なし","4":"入所なし","5":"枠なし"},"en-516":{"1":"200","2":"入所なし","3":"内定1名","4":"入所なし","5":"入所なし"},"en-517":{"1":"200","2":"枠なし","3":"200","4":"枠なし","5":"枠なし"},"en-518":{"0":"入所なし","1":"200","2":"内定1名","3":"入所なし","4":"内定1名","5":"入所なし"},"en-519":{"0":"入所なし","1":"128","4":"200点超"},"en-521":{"0":"入所なし","1":"入所なし","2":"入所なし"},"en-522":{"0":"内定1名"},"en-520":{"0":"入所なし","1":"入所なし"},"en-523":{"0":"内定1名","1":"内定1名","2":"枠なし"},"en-524":{"0":"入所なし","2":"枠なし"},"en-525":{"2":"入所なし"},"en-526":{"0":"入所なし","1":"180","2":"入所なし"},"en-527":{"0":"入所なし","2":"入所なし"},"en-528":{"1":"枠なし","2":"入所なし"},"en-529":{"0":"入所なし","1":"入所なし","2":"枠なし"},"en-530":{"0":"内定1名","1":"入所なし","2":"入所なし"},"en-531":{"0":"入所なし","1":"入所なし","2":"入所なし"},"en-532":{"2":"入所なし"},"en-533":{"0":"200","1":"枠なし","2":"枠なし"},"en-534":{"0":"入所なし","1":"内定1名","2":"入所なし"},"en-535":{"0":"入所なし","1":"入所なし","2":"枠なし"},"en-536":{"0":"183","1":"内定1名","2":"入所なし"},"en-539":{},"en-537":{"0":"入所なし","1":"内定1名","2":"内定1名"},"en-538":{"2":"入所なし"},"en-540":{"0":"116","1":"内定1名","2":"内定1名"},"en-541":{"1":"枠なし","2":"枠なし"},"en-542":{"0":"入所なし"},"en-543":{"0":"入所なし","2":"入所なし"},"en-544":{"1":"枠なし","2":"内定1名"},"en-546":{"1":"枠なし","2":"枠なし"},"en-545":{"0":"内定1名","1":"200","2":"枠なし"},"en-547":{"1":"200","2":"枠なし"},"en-548":{"0":"枠なし","1":"枠なし","2":"枠なし"},"en-549":{"0":"入所なし","1":"入所なし","2":"入所なし"},"en-550":{"0":"180","1":"内定1名","2":"枠なし"},"en-551":{"0":"入所なし","1":"入所なし","2":"入所なし"},"en-552":{"0":"入所なし","2":"枠なし"},"en-221":{"0":"175","1":"120","3":"内定1名","4":"内定1名","5":"枠なし"},"en-554":{"0":"166","1":"200","2":"枠なし","3":"121","4":"入所なし","5":"枠なし"},"en-222":{"0":"123","1":"200","3":"枠なし","4":"内定1名","5":"枠なし"},"en-223":{"4":"入所なし","5":"入所なし"},"en-224":{"1":"200点超","2":"枠なし","3":"枠なし","4":"内定1名","5":"枠なし"},"en-555":{"0":"枠なし","2":"枠なし"},"en-225":{"1":"180","2":"120","3":"内定1名","4":"枠なし","5":"入所なし"},"en-226":{"0":"200","1":"200点超","2":"200","5":"内定1名"},"en-227":{"0":"110","1":"200","2":"枠なし","3":"枠なし","4":"内定1名","5":"枠なし"},"en-228":{"1":"200点超","2":"195","4":"内定1名","5":"枠なし"},"en-229":{"0":"枠なし","1":"200点超","3":"枠なし","4":"枠なし","5":"200点超"},"en-251":{"1":"200","2":"内定1名","3":"200点超","4":"内定1名","5":"枠なし"},"en-230":{"1":"200点超","2":"内定1名","3":"枠なし","4":"枠なし","5":"内定1名"},"en-231":{"1":"200","2":"170","3":"枠なし","4":"枠なし","5":"枠なし"},"en-556":{"0":"入所なし"},"en-232":{"1":"185","2":"120","3":"150"},"en-233":{"0":"枠なし","3":"195","4":"入所なし","5":"入所なし"},"en-234":{"1":"200","2":"190","3":"枠なし","4":"枠なし","5":"枠なし"},"en-235":{"1":"135","2":"150","4":"150","5":"内定1名"},"en-236":{"1":"200","2":"200","3":"枠なし","4":"枠なし","5":"枠なし"},"en-237":{"0":"135","1":"200","2":"200","3":"200点超","4":"内定1名","5":"枠なし"},"en-238":{"0":"枠なし","1":"200","4":"枠なし","5":"入所なし"},"en-239":{"3":"200","4":"160","5":"枠なし"},"en-242":{"0":"135","1":"200点超","2":"200点超","3":"200点超","4":"200点超","5":"内定1名"},"en-243":{"3":"200","4":"200点超","5":"200点超"},"en-240":{"2":"入所なし","3":"125","4":"枠なし","5":"入所なし","1":"125"},"en-241":{"0":"200","1":"200","2":"193","3":"内定1名","4":"枠なし","5":"枠なし"},"en-558":{"0":"200","1":"200","2":"内定1名","3":"200点超","4":"枠なし","5":"枠なし"},"en-559":{"2":"195","3":"200点超","4":"200点超","5":"入所なし","1":"200"},"en-244":{"1":"200","2":"枠なし","3":"168","4":"枠なし","5":"枠なし"},"en-245":{"0":"110","3":"120","5":"入所なし"},"en-246":{"1":"200","2":"枠なし","3":"枠なし","4":"枠なし","5":"枠なし"},"en-561":{"0":"枠なし","1":"180","2":"枠なし","3":"枠なし","4":"枠なし","5":"枠なし"},"en-247":{"0":"枠なし","1":"180","2":"枠なし","3":"枠なし","4":"枠なし","5":"枠なし"},"en-248":{"1":"入所なし","2":"内定1名","3":"入所なし","4":"入所なし","5":"入所なし"},"en-249":{"2":"125","4":"180","5":"190"},"en-250":{"1":"200","2":"200","3":"200点超","4":"枠なし","5":"枠なし"},"en-562":{"0":"109","2":"145","3":"125","4":"入所なし","5":"入所なし"},"en-563":{"2":"入所なし","5":"入所なし"},"en-564":{"1":"120","2":"入所なし","3":"入所なし","4":"入所なし","5":"入所なし"},"en-565":{"2":"入所なし","4":"枠なし","5":"入所なし"},"en-566":{"0":"120","1":"200点超","2":"200点超","3":"120","4":"枠なし","5":"内定1名"},"en-567":{"1":"120"},"en-568":{"0":"入所なし","1":"入所なし","2":"入所なし"},"en-569":{"1":"125","3":"内定1名","4":"入所なし","5":"枠なし"},"en-570":{"1":"200","2":"100点未満","3":"170","4":"入所なし","5":"内定1名"},"en-571":{"0":"190","1":"200点超","4":"枠なし","5":"入所なし"},"en-572":{},"en-573":{"0":"入所なし","1":"入所なし","2":"枠なし"},"en-574":{"0":"120","1":"120","2":"枠なし"},"en-575":{"0":"枠なし","2":"枠なし"},"en-576":{"1":"200","2":"枠なし"},"en-577":{"0":"入所なし","1":"120","2":"内定1名"},"en-578":{"0":"入所なし","2":"枠なし"},"en-579":{"1":"200"},"en-580":{"2":"内定1名"},"en-581":{"0":"120","1":"110","2":"120"},"en-582":{},"en-583":{"1":"枠なし","2":"入所なし"},"en-584":{"0":"入所なし","1":"入所なし","2":"入所なし"},"en-587":{"0":"入所なし","1":"170","2":"入所なし"},"en-585":{"1":"内定1名"},"en-586":{"0":"枠なし","1":"枠なし","2":"枠なし"}},"2025":{"en-014":{"1":"110","2":"入所なし","4":"枠なし","5":"枠なし"},"en-252":{"1":"200","3":"120","4":"枠なし","5":"枠なし"},"en-015":{"0":"120","1":"200点超","2":"190","3":"枠なし","4":"枠なし","5":"枠なし"},"en-016":{"1":"200点超","2":"120","3":"内定1名","4":"枠なし","5":"枠なし"},"en-017":{"0":"185","1":"180","2":"枠なし","3":"内定1名","4":"入所なし","5":"枠なし"},"en-018":{"1":"200点超","2":"200点超","3":"枠なし","4":"枠なし","5":"枠なし"},"en-019":{"1":"180","3":"200点超"},"en-020":{"1":"200","2":"内定1名","3":"内定1名","4":"枠なし","5":"枠なし"},"en-021":{"0":"200","1":"200","2":"枠なし","3":"枠なし","4":"内定1名","5":"枠なし"},"en-022":{"0":"枠なし","2":"枠なし","3":"入所なし","4":"入所なし","5":"入所なし"},"en-023":{"1":"200","2":"200点超","3":"175","4":"入所なし"},"en-024":{"0":"200","1":"200","2":"枠なし","3":"200点超","4":"枠なし","5":"枠なし"},"en-025":{"0":"200","1":"200","2":"枠なし","3":"枠なし","4":"枠なし","5":"枠なし"},"en-026":{"1":"200","2":"内定1名","3":"内定1名","4":"枠なし","5":"枠なし"},"en-027":{"1":"125","2":"枠なし","3":"枠なし","4":"枠なし","5":"内定1名"},"en-028":{"1":"200","2":"枠なし","3":"内定1名","4":"枠なし","5":"枠なし"},"en-029":{"1":"200","2":"枠なし","3":"200","4":"入所なし","5":"枠なし"},"en-030":{"1":"190","2":"200点超","3":"156","4":"200点超","5":"枠なし"},"en-031":{"1":"117","2":"200","3":"165","4":"200点超","5":"枠なし"},"en-255":{"3":"入所なし","4":"入所なし","5":"枠なし"},"en-256":{"0":"190","1":"200","2":"内定1名","3":"枠なし","4":"枠なし","5":"枠なし"},"en-032":{"0":"200点超","1":"200","2":"190","3":"190"},"en-034":{"1":"200","2":"枠なし","3":"160","4":"入所なし"},"en-033":{"1":"200","2":"185","3":"内定1名","4":"枠なし","5":"入所なし"},"en-257":{"1":"200点超","2":"195","3":"200点超","4":"195","5":"200点超"},"en-035":{"1":"200点超","2":"195","3":"200点超","4":"195","5":"200点超"},"en-039":{"0":"入所なし","2":"入所なし","3":"200","4":"入所なし","5":"枠なし"},"en-037":{"3":"180","4":"200点超"},"en-038":{"2":"190","3":"195","5":"入所なし"},"en-258":{"3":"入所なし","4":"入所なし","5":"入所なし"},"en-259":{"0":"内定1名","2":"入所なし","3":"200","4":"入所なし","5":"入所なし"},"en-260":{"1":"200","3":"200点超","5":"入所なし"},"en-261":{"0":"200","1":"200","3":"190","4":"入所なし","5":"内定1名"},"en-262":{"3":"入所なし","4":"入所なし","5":"入所なし"},"en-263":{"0":"100点未満","3":"100点未満","4":"入所なし","5":"入所なし"},"en-264":{"1":"100点未満","3":"枠なし","5":"入所なし"},"en-265":{"0":"200点超","1":"190","2":"入所なし","3":"内定1名","5":"入所なし"},"en-266":{"1":"200点超","3":"160","4":"入所なし"},"en-267":{"1":"180","3":"180","4":"入所なし","5":"入所なし"},"en-268":{"1":"110","2":"枠なし","3":"200点超","4":"内定1名","5":"枠なし"},"en-269":{"0":"200","1":"200","2":"内定1名","3":"内定1名","4":"入所なし","5":"内定1名"},"en-270":{"1":"200","2":"200","3":"入所なし"},"en-271":{"1":"200","2":"枠なし","3":"内定1名","4":"枠なし","5":"枠なし"},"en-273":{"0":"110","1":"200","2":"170","3":"200点超","4":"枠なし","5":"入所なし"},"en-275":{"1":"200点超","2":"内定1名","3":"200","4":"入所なし","5":"枠なし"},"en-276":{"0":"128","1":"200","2":"200","3":"内定1名","4":"内定1名","5":"枠なし"},"en-277":{"0":"200","1":"内定1名","2":"内定1名","3":"内定1名","4":"枠なし","5":"入所なし"},"en-278":{"1":"200点超","2":"内定1名","3":"内定1名","4":"枠なし","5":"枠なし"},"en-279":{"2":"枠なし","3":"入所なし","4":"入所なし","5":"枠なし"},"en-280":{"1":"200","3":"入所なし","4":"入所なし","5":"入所なし"},"en-281":{"0":"200","1":"170","2":"内定1名","3":"枠なし","5":"入所なし"},"en-282":{},"en-283":{"1":"内定1名","2":"枠なし"},"en-284":{"0":"入所なし","1":"120","2":"入所なし"},"en-285":{"0":"入所なし","1":"200","2":"枠なし"},"en-286":{"0":"入所なし","2":"入所なし"},"en-287":{"1":"200","2":"200"},"en-290":{"0":"入所なし","1":"内定1名","2":"入所なし"},"en-288":{"0":"入所なし","2":"入所なし"},"en-289":{"0":"入所なし","1":"内定1名","2":"枠なし"},"en-291":{"0":"内定1名","1":"枠なし","2":"枠なし"},"en-292":{"2":"枠なし"},"en-294":{"2":"入所なし"},"en-293":{"0":"入所なし","1":"160","2":"枠なし"},"en-295":{"0":"165","1":"200","2":"内定1名"},"en-296":{"0":"入所なし","1":"内定1名","2":"入所なし"},"en-297":{"0":"枠なし","2":"枠なし"},"en-298":{"1":"枠なし","2":"内定1名"},"en-299":{"1":"180"},"en-301":{"0":"入所なし","1":"120","2":"内定1名"},"en-300":{"0":"入所なし","2":"入所なし"},"en-057":{"3":"200点超","4":"160","5":"枠なし"},"en-309":{"1":"200","2":"200"},"en-045":{"1":"200","2":"170","3":"内定1名","4":"枠なし","5":"枠なし"},"en-046":{"1":"200点超","2":"200","3":"200点超","4":"枠なし","5":"枠なし"},"en-303":{"1":"200","2":"100点未満","3":"内定1名","4":"内定1名","5":"入所なし"},"en-048":{"1":"180","3":"枠なし","4":"内定1名","5":"枠なし"},"en-304":{"0":"200","1":"200点超","2":"内定1名","3":"200","4":"入所なし","5":"枠なし"},"en-047":{"1":"200","2":"枠なし","3":"枠なし","4":"枠なし","5":"枠なし"},"en-049":{"4":"入所なし","5":"内定1名"},"en-050":{"0":"200","1":"200点超","2":"枠なし","3":"枠なし","4":"枠なし","5":"枠なし"},"en-305":{"1":"200","2":"枠なし"},"en-051":{"0":"110","1":"200","2":"195","3":"195","5":"内定1名"},"en-052":{"3":"200点超","4":"枠なし","5":"入所なし"},"en-306":{"1":"200"},"en-053":{"1":"200","2":"内定1名","3":"枠なし","4":"枠なし","5":"枠なし"},"en-307":{"0":"200","1":"200点超","2":"入所なし","3":"内定1名","4":"枠なし","5":"枠なし"},"en-308":{"1":"枠なし"},"en-054":{"1":"120","2":"枠なし","3":"枠なし","4":"枠なし","5":"枠なし"},"en-055":{"2":"内定1名","3":"枠なし","4":"枠なし","5":"枠なし"},"en-056":{"1":"200点超","2":"枠なし","3":"枠なし","4":"枠なし","5":"枠なし"},"en-058":{"1":"200","2":"枠なし","3":"枠なし","4":"枠なし","5":"枠なし"},"en-059":{"1":"200点超","2":"200","3":"110","4":"枠なし","5":"内定1名"},"en-310":{"1":"200点超","2":"200","3":"110","4":"枠なし","5":"内定1名"},"en-060":{"1":"200","2":"200点超","3":"200点超","4":"200点超","5":"135"},"en-311":{"4":"入所なし","5":"申込なし"},"en-312":{"1":"120","3":"125","4":"内定1名","5":"申込なし"},"en-313":{"2":"170","3":"入所なし"},"en-314":{"1":"200","2":"200点超","3":"枠なし","5":"枠なし"},"en-315":{"0":"200","1":"190","2":"200","3":"200点超","4":"内定1名","5":"入所なし"},"en-316":{"3":"枠なし","4":"入所なし","5":"申込なし"},"en-317":{"4":"内定1名","5":"枠なし"},"en-318":{"0":"195","1":"200点超","2":"内定1名","3":"枠なし","4":"枠なし","5":"枠なし"},"en-319":{"1":"200点超","2":"内定1名","3":"枠なし","4":"内定1名","5":"枠なし"},"en-320":{"0":"188","1":"枠なし","3":"200点超","4":"枠なし"},"en-321":{"2":"枠なし","4":"申込なし","5":"申込なし"},"en-324":{"0":"200点超","1":"200点超","2":"入所なし","3":"内定1名","4":"枠なし","5":"枠なし"},"en-322":{"0":"200","2":"200","3":"200","5":"申込なし"},"en-323":{"4":"125","5":"申込なし"},"en-325":{"1":"200点超","2":"165","3":"内定1名","4":"内定1名","5":"入所なし"},"en-326":{"3":"枠なし","4":"枠なし","5":"枠なし"},"en-327":{},"en-328":{"2":"入所なし"},"en-329":{"2":"200"},"en-330":{"2":"枠なし"},"en-331":{},"en-332":{"0":"入所なし","1":"内定1名","2":"枠なし"},"en-333":{"0":"申込なし","1":"入所なし","2":"申込なし"},"en-334":{"0":"入所なし","2":"入所なし"},"en-335":{"0":"200","1":"内定1名","2":"枠なし"},"en-336":{"0":"入所なし","2":"申込なし"},"en-338":{"2":"枠なし"},"en-337":{"0":"200","1":"171"},"en-339":{"2":"内定1名"},"en-342":{"0":"入所なし","2":"枠なし"},"en-341":{"1":"125","2":"枠なし"},"en-340":{"1":"120","2":"申込なし"},"en-343":{"0":"入所なし","1":"120","2":"入所なし"},"en-344":{"0":"200","2":"内定1名"},"en-345":{"1":"120","2":"入所なし"},"en-346":{"1":"200","2":"枠なし"},"en-347":{"0":"内定1名","2":"申込なし"},"en-070":{"0":"入所なし","1":"200","2":"内定1名","3":"190","4":"枠なし","5":"枠なし"},"en-071":{"0":"200","1":"110","2":"枠なし","3":"200点超","4":"内定1名","5":"枠なし"},"en-072":{"0":"120","1":"200点超","2":"200点超","3":"200点超","4":"枠なし","5":"内定1名"},"en-073":{"0":"200","1":"200点超","2":"枠なし","3":"枠なし","4":"枠なし","5":"枠なし"},"en-074":{"4":"入所なし","5":"内定1名"},"en-075":{"0":"185","1":"200","2":"190","3":"200","4":"内定1名","5":"内定1名"},"en-076":{"0":"180","1":"200","2":"200点超","3":"枠なし"},"en-348":{"0":"110","1":"内定1名","2":"内定1名","3":"内定1名","4":"入所なし","5":"入所なし"},"en-082":{"1":"200","2":"185","3":"200","4":"入所なし"},"en-077":{"1":"120","3":"枠なし","4":"入所なし","5":"入所なし"},"en-078":{"2":"入所なし","3":"枠なし","4":"入所なし","5":"入所なし"},"en-079":{"0":"200点超","1":"200","2":"200","3":"枠なし","5":"枠なし"},"en-349":{"2":"枠なし","3":"枠なし","4":"入所なし","5":"入所なし"},"en-350":{"3":"枠なし","4":"入所なし","5":"入所なし"},"en-080":{"2":"枠なし","3":"内定1名","4":"枠なし","5":"枠なし"},"en-351":{"2":"枠なし","3":"内定1名","4":"枠なし","5":"枠なし"},"en-352":{"4":"入所なし","5":"枠なし"},"en-353":{"3":"175","4":"入所なし","5":"枠なし"},"en-081":{"4":"入所なし","5":"枠なし"},"en-354":{"1":"100点未満","2":"内定1名","3":"枠なし","4":"枠なし","5":"枠なし"},"en-357":{"3":"170","5":"入所なし"},"en-358":{"2":"入所なし","3":"入所なし"},"en-359":{"2":"入所なし","4":"入所なし","5":"入所なし"},"en-355":{"0":"入所なし","1":"200","2":"枠なし","4":"入所なし","5":"入所なし"},"en-356":{"2":"200","3":"内定1名","5":"入所なし"},"en-360":{"1":"200","2":"175","3":"200","4":"185","5":"入所なし"},"en-361":{"2":"内定1名","3":"125","4":"入所なし","5":"入所なし"},"en-362":{"0":"195","1":"200点超","3":"枠なし","4":"枠なし","5":"枠なし"},"en-363":{"1":"200","2":"195","3":"内定1名","4":"枠なし","5":"枠なし"},"en-364":{"0":"200","1":"200","2":"内定1名","3":"枠なし","4":"入所なし","5":"入所なし"},"en-365":{"1":"200点超","2":"200","3":"200","4":"内定1名","5":"枠なし"},"en-366":{"3":"内定1名","4":"枠なし","5":"枠なし"},"en-367":{"1":"200点超","2":"200点超","3":"枠なし","4":"入所なし","5":"入所なし"},"en-368":{"2":"枠なし","3":"内定1名","4":"枠なし","5":"枠なし"},"en-369":{"0":"内定1名","1":"内定1名","2":"枠なし","3":"190","4":"入所なし","5":"枠なし"},"en-370":{"0":"110","1":"200","3":"200点超","5":"枠なし"},"en-371":{"0":"入所なし"},"en-372":{"2":"内定1名"},"en-373":{},"en-374":{"2":"入所なし"},"en-375":{"0":"入所なし","2":"入所なし"},"en-376":{"0":"入所なし","2":"枠なし"},"en-380":{"0":"入所なし","2":"入所なし"},"en-378":{"0":"入所なし","2":"内定1名"},"en-379":{"0":"入所なし","1":"入所なし","2":"入所なし"},"en-381":{"2":"枠なし"},"en-382":{"0":"入所なし","2":"枠なし"},"en-384":{"1":"200","2":"200"},"en-383":{"0":"入所なし","2":"入所なし"},"en-385":{"2":"入所なし"},"en-386":{"1":"入所なし","2":"入所なし"},"en-388":{"0":"入所なし","1":"入所なし","2":"入所なし"},"en-387":{"1":"200","2":"入所なし"},"en-390":{"0":"200","1":"150","2":"内定1名"},"en-391":{"0":"入所なし","1":"内定1名","2":"枠なし"},"en-389":{"0":"内定1名","1":"200","2":"枠なし"},"en-392":{"2":"160"},"en-393":{},"en-394":{"0":"入所なし","1":"入所なし","2":"枠なし"},"en-093":{"2":"入所なし","4":"入所なし","5":"入所なし"},"en-092":{"0":"173","1":"200","2":"枠なし","3":"入所なし","4":"枠なし","5":"枠なし"},"en-085":{"0":"200","1":"200","2":"196","3":"枠なし","4":"入所なし"},"en-086":{"0":"200","1":"200点超","2":"200","3":"枠なし","4":"枠なし","5":"枠なし"},"en-087":{"1":"200点超","2":"枠なし","3":"枠なし","4":"枠なし","5":"枠なし"},"en-088":{"2":"120","4":"枠なし","5":"枠なし"},"en-089":{"1":"120","2":"入所なし","4":"入所なし","5":"枠なし"},"en-090":{"0":"190","1":"200","2":"内定1名","3":"内定1名","4":"枠なし","5":"入所なし"},"en-091":{"0":"200","1":"200","2":"枠なし","5":"枠なし"},"en-094":{"3":"160","4":"入所なし","5":"内定1名"},"en-095":{"1":"200点超","2":"内定1名","3":"180","4":"枠なし","5":"入所なし"},"en-395":{"1":"200点超","2":"内定1名","3":"180","4":"枠なし","5":"入所なし"},"en-096":{"1":"120","2":"120","3":"130","4":"195","5":"枠なし"},"en-097":{"3":"入所なし","4":"入所なし","5":"入所なし"},"en-396":{"3":"入所なし","4":"入所なし","5":"入所なし"},"en-397":{"1":"190","4":"入所なし","5":"入所なし"},"en-398":{"0":"120","1":"200","2":"120","3":"枠なし","5":"入所なし"},"en-399":{"1":"200","2":"200点超","3":"内定1名","4":"入所なし","5":"入所なし"},"en-400":{"0":"120","1":"120","4":"入所なし","5":"入所なし"},"en-401":{"0":"180","1":"200","2":"180","3":"200点超","4":"入所なし","5":"入所なし"},"en-402":{"2":"135","3":"枠なし","4":"枠なし","5":"枠なし"},"en-403":{"2":"170","3":"200点超","4":"内定1名","5":"枠なし"},"en-404":{"1":"200","2":"内定1名","4":"入所なし","5":"入所なし"},"en-405":{"1":"内定1名","2":"枠なし","3":"内定1名","4":"枠なし"},"en-406":{},"en-407":{"0":"入所なし"},"en-408":{"1":"200点超","2":"入所なし"},"en-409":{"0":"入所なし","1":"190","2":"入所なし"},"en-410":{"1":"120","2":"入所なし"},"en-411":{"0":"198","1":"190","2":"枠なし"},"en-412":{"0":"枠なし","1":"入所なし","2":"入所なし"},"en-413":{"1":"120"},"en-414":{"2":"枠なし"},"en-415":{"0":"175","1":"200","2":"内定1名"},"en-416":{"1":"180","2":"枠なし"},"en-101":{"1":"200","2":"内定1名","5":"入所なし"},"en-102":{"2":"200","3":"150","4":"枠なし","5":"枠なし"},"en-103":{"2":"内定1名","4":"枠なし","5":"枠なし"},"en-104":{"1":"200","2":"内定1名","4":"入所なし","5":"枠なし"},"en-105":{"0":"200","1":"200","2":"185","3":"枠なし","4":"枠なし","5":"枠なし"},"en-106":{"1":"200","2":"内定1名","3":"200点超","4":"内定1名","5":"内定1名"},"en-107":{"1":"200","2":"200","3":"枠なし","4":"枠なし","5":"内定1名"},"en-108":{"0":"入所なし","1":"170","4":"枠なし","5":"入所なし"},"en-109":{"1":"200","2":"200点超","3":"枠なし","4":"枠なし","5":"枠なし"},"en-110":{"0":"200","1":"200点超","2":"200点超","3":"200点超","4":"200点超","5":"200点超"},"en-111":{"2":"190","4":"枠なし","5":"枠なし"},"en-112":{"3":"190","4":"187","5":"内定1名"},"en-113":{"2":"200","3":"200点超","4":"内定1名","5":"200点超"},"en-114":{"3":"200","5":"入所なし"},"en-417":{"3":"200","5":"入所なし"},"en-115":{"1":"200","2":"195","3":"185","5":"枠なし"},"en-418":{"5":"入所なし"},"en-419":{"0":"168","1":"200点超","2":"200点超","3":"195","4":"枠なし","5":"枠なし"},"en-420":{},"en-421":{"1":"200","2":"200点超","3":"入所なし","4":"入所なし","5":"内定1名"},"en-425":{"1":"200点超","2":"200点超","3":"枠なし","4":"入所なし","5":"内定1名"},"en-422":{"1":"200点超","3":"内定1名","5":"枠なし"},"en-424":{"1":"200","2":"枠なし"},"en-426":{"0":"入所なし","1":"200","2":"内定1名","3":"内定1名","4":"入所なし","5":"枠なし"},"en-427":{"0":"180","1":"200点超","2":"枠なし","3":"200点超","4":"枠なし","5":"入所なし"},"en-428":{"0":"入所なし"},"en-429":{},"en-430":{"1":"200","2":"枠なし"},"en-431":{"0":"入所なし","1":"200","2":"入所なし"},"en-432":{"0":"入所なし","1":"182","2":"入所なし"},"en-433":{"1":"200","2":"内定1名"},"en-434":{"0":"入所なし","1":"内定1名","2":"枠なし"},"en-122":{"0":"125","1":"200","2":"枠なし","3":"200点超","4":"入所なし","5":"入所なし"},"en-123":{"1":"枠なし","2":"枠なし","3":"枠なし","4":"枠なし","5":"枠なし"},"en-124":{"1":"200点超","2":"195","3":"枠なし","4":"枠なし","5":"枠なし"},"en-125":{"1":"200点超","2":"200点超","3":"200点超","4":"枠なし","5":"入所なし"},"en-126":{"1":"200点超","2":"200点超","3":"枠なし","4":"枠なし","5":"枠なし"},"en-127":{"1":"200","2":"200","3":"内定1名","4":"200","5":"入所なし"},"en-128":{"1":"200","2":"内定1名","3":"枠なし","4":"枠なし","5":"枠なし"},"en-129":{"2":"入所なし","4":"内定1名","5":"入所なし"},"en-130":{"0":"200","1":"200","2":"枠なし","3":"枠なし","4":"200","5":"200"},"en-435":{"0":"枠なし","1":"120","2":"枠なし"},"en-131":{"3":"200点超","4":"入所なし","5":"入所なし"},"en-436":{"1":"内定1名"},"en-132":{"2":"200","3":"200点超","4":"200点超","5":"200点超"},"en-133":{"2":"100","3":"200","4":"内定1名","5":"枠なし"},"en-134":{"1":"200","2":"180","3":"125","4":"枠なし"},"en-437":{"3":"内定1名","5":"入所なし"},"en-438":{"1":"200点超","2":"枠なし","3":"200点超","4":"枠なし","5":"枠なし"},"en-439":{"0":"165","4":"入所なし","5":"入所なし"},"en-440":{"0":"200点超","1":"200点超","2":"185","3":"内定1名","4":"180","5":"内定1名"},"en-441":{"4":"入所なし","5":"入所なし"},"en-442":{"0":"125","1":"200","2":"内定1名","3":"枠なし","4":"入所なし","5":"入所なし"},"en-443":{"0":"枠なし","1":"200","2":"枠なし"},"en-444":{},"en-445":{"0":"内定1名","1":"125","2":"枠なし"},"en-446":{"0":"入所なし","2":"120"},"en-447":{"0":"200","1":"200点超","2":"枠なし"},"en-449":{"0":"枠なし","2":"110"},"en-450":{"0":"枠なし","1":"入所なし","2":"入所なし"},"en-451":{"1":"188"},"en-148":{"1":"120","2":"入所なし","3":"入所なし","4":"入所なし","5":"入所なし"},"en-139":{"1":"200","2":"内定1名","3":"枠なし","4":"枠なし","5":"枠なし"},"en-140":{"3":"枠なし","5":"枠なし"},"en-141":{"0":"120","1":"200","2":"200点超","3":"枠なし","4":"入所なし","5":"枠なし"},"en-142":{"1":"200","2":"枠なし","3":"枠なし","4":"枠なし","5":"枠なし"},"en-143":{"1":"200","2":"入所なし","3":"枠なし","5":"枠なし"},"en-147":{"3":"200点超","4":"枠なし","5":"200点超"},"en-452":{},"en-144":{"1":"180","2":"120","3":"枠なし","4":"内定1名","5":"枠なし"},"en-145":{"1":"120","2":"200点超","4":"枠なし","5":"枠なし"},"en-146":{"0":"160","1":"200","2":"枠なし","3":"枠なし","4":"枠なし","5":"枠なし"},"en-149":{"1":"200点超","2":"枠なし","3":"枠なし","4":"枠なし","5":"枠なし"},"en-150":{"3":"195","4":"枠なし","5":"入所なし"},"en-453":{"1":"200","2":"175","3":"入所なし","4":"入所なし","5":"内定1名"},"en-455":{"3":"内定1名","5":"入所なし"},"en-454":{"2":"枠なし","4":"入所なし","5":"入所なし"},"en-456":{"5":"入所なし"},"en-457":{"4":"入所なし","5":"入所なし"},"en-458":{"3":"入所なし","4":"入所なし","5":"入所なし"},"en-459":{"1":"135","2":"入所なし","4":"入所なし"},"en-460":{"0":"150","5":"入所なし"},"en-461":{"0":"120","3":"170","4":"枠なし"},"en-462":{"1":"125","2":"175","3":"125","4":"入所なし","5":"枠なし"},"en-463":{"0":"160","1":"200","2":"200","4":"入所なし","5":"枠なし"},"en-464":{"0":"120"},"en-465":{"1":"120","2":"枠なし"},"en-466":{"0":"入所なし","1":"内定1名","2":"入所なし"},"en-155":{"0":"枠なし","2":"入所なし","3":"入所なし","4":"枠なし","5":"枠なし"},"en-156":{"1":"200","3":"200点超","4":"190","5":"枠なし"},"en-157":{"1":"200","2":"200点超","3":"200","4":"200点超","5":"200点超"},"en-158":{"3":"180","4":"枠なし","5":"枠なし"},"en-467":{"2":"枠なし","3":"枠なし","4":"入所なし","5":"入所なし"},"en-159":{"1":"200","2":"内定1名","3":"内定1名","4":"枠なし","5":"枠なし"},"en-470":{"0":"入所なし","1":"内定1名","2":"枠なし","3":"枠なし","4":"枠なし","5":"枠なし"},"en-160":{"0":"200","1":"200点超","2":"枠なし","3":"内定1名","4":"入所なし","5":"枠なし"},"en-161":{"0":"175","1":"内定1名","2":"175","3":"200点超","5":"枠なし"},"en-162":{"0":"200点超","1":"200点超","2":"内定1名","3":"200点超","4":"200点超","5":"200"},"en-163":{"4":"120"},"en-164":{},"en-165":{"3":"200点超","5":"内定1名"},"en-471":{"0":"120","1":"200","2":"120","5":"入所なし"},"en-472":{"1":"200点超","2":"入所なし","3":"枠なし","4":"枠なし","5":"枠なし"},"en-473":{"1":"195","2":"枠なし","4":"入所なし","5":"入所なし"},"en-474":{"1":"200","2":"枠なし","3":"120","4":"枠なし","5":"枠なし"},"en-475":{"2":"内定1名","3":"193","4":"入所なし","5":"入所なし"},"en-477":{"3":"195","4":"枠なし","5":"入所なし"},"en-478":{"0":"180","1":"200点超","2":"190"},"en-476":{"0":"120","1":"200点超","3":"枠なし","4":"枠なし","5":"枠なし"},"en-479":{"1":"内定1名"},"en-480":{"1":"枠なし"},"en-481":{},"en-482":{"2":"200"},"en-483":{"0":"枠なし","1":"185","2":"内定1名"},"en-484":{"0":"枠なし","2":"165"},"en-485":{"2":"枠なし"},"en-486":{"1":"200点超","2":"枠なし"},"en-487":{"1":"200点超","2":"枠なし"},"en-488":{"0":"入所なし"},"en-168":{"0":"160","1":"185","2":"200","3":"187","4":"内定1名","5":"200点超"},"en-169":{"1":"200","3":"191","5":"入所なし"},"en-170":{"0":"200","1":"200点超","2":"200点超","3":"枠なし","4":"入所なし","5":"枠なし"},"en-171":{"0":"200","1":"200","2":"200点超","3":"枠なし","4":"枠なし","5":"枠なし"},"en-172":{"1":"200","2":"200点超","3":"枠なし","4":"枠なし","5":"枠なし"},"en-173":{"1":"200","2":"190","5":"枠なし"},"en-174":{"2":"200","3":"枠なし","4":"枠なし","5":"125"},"en-491":{"1":"200","2":"185","4":"入所なし","5":"入所なし"},"en-492":{"2":"200点超","3":"枠なし","4":"枠なし","5":"内定1名"},"en-493":{"0":"120","1":"200","2":"200点超","4":"枠なし","5":"枠なし"},"en-494":{"0":"110","1":"200","2":"200","3":"内定1名","4":"175","5":"入所なし"},"en-495":{"0":"110","1":"200点超","2":"内定1名","3":"200点超","4":"枠なし","5":"枠なし"},"en-496":{"0":"200","1":"200点超","2":"200点超","3":"枠なし","4":"枠なし","5":"枠なし"},"en-497":{"0":"入所なし"},"en-181":{"0":"200点超","1":"200","2":"内定1名","3":"枠なし","4":"枠なし","5":"枠なし"},"en-182":{"0":"200","2":"内定1名","3":"195","4":"入所なし","5":"枠なし"},"en-183":{"0":"100点未満","1":"200","2":"枠なし","3":"内定1名","4":"枠なし","5":"枠なし"},"en-184":{"0":"200点超","1":"150","2":"内定1名","3":"枠なし","4":"枠なし","5":"枠なし"},"en-185":{"0":"200","1":"200点超","2":"入所なし","3":"枠なし","4":"枠なし","5":"枠なし"},"en-501":{"3":"内定1名","5":"入所なし"},"en-186":{"3":"100","4":"枠なし","5":"枠なし"},"en-187":{"1":"200","2":"150","3":"150","4":"195","5":"内定1名"},"en-188":{"0":"170","1":"125","2":"枠なし","3":"枠なし","4":"枠なし","5":"枠なし"},"en-189":{"0":"200","2":"120","3":"120","4":"内定1名","5":"内定1名"},"en-190":{"0":"200点超","1":"170","2":"枠なし","3":"枠なし","4":"枠なし","5":"枠なし"},"en-191":{"1":"125","2":"内定1名","4":"150","5":"内定1名"},"en-192":{"0":"200","1":"200","2":"枠なし","3":"枠なし","4":"枠なし","5":"枠なし"},"en-193":{"1":"200","2":"200","3":"200点超","4":"枠なし","5":"枠なし"},"en-194":{"2":"内定1名","3":"195","4":"入所なし","5":"枠なし"},"en-502":{"1":"200"},"en-195":{"0":"195","1":"200","3":"枠なし","4":"枠なし","5":"枠なし"},"en-196":{"0":"200点超","1":"200点超","2":"200点超","3":"枠なし","4":"枠なし","5":"枠なし"},"en-197":{"1":"200","2":"内定1名","3":"枠なし","4":"枠なし","5":"枠なし"},"en-198":{"2":"内定1名","4":"枠なし","5":"枠なし"},"en-199":{"0":"200","1":"200","2":"135","3":"内定1名","4":"枠なし","5":"枠なし"},"en-200":{"1":"200点超","2":"枠なし","3":"枠なし","4":"内定1名","5":"枠なし"},"en-201":{"1":"200","2":"枠なし","3":"185","4":"入所なし","5":"入所なし"},"en-202":{"0":"196","2":"内定1名","3":"枠なし","4":"枠なし","5":"枠なし"},"en-203":{"2":"内定1名","3":"枠なし","4":"枠なし","5":"枠なし"},"en-204":{"1":"200","2":"185","3":"195","4":"内定1名","5":"枠なし"},"en-206":{"1":"110","2":"185","5":"枠なし"},"en-205":{"0":"200点超","1":"200","2":"200点超","3":"枠なし","4":"枠なし","5":"枠なし"},"en-504":{"0":"200","1":"120","2":"内定1名","5":"入所なし"},"en-207":{"1":"120","2":"枠なし","3":"枠なし","4":"枠なし","5":"入所なし"},"en-208":{"3":"枠なし","4":"内定1名","5":"入所なし"},"en-209":{"3":"195","4":"入所なし"},"en-210":{"1":"200","3":"140","5":"枠なし"},"en-211":{"2":"135","3":"190","4":"入所なし"},"en-212":{"3":"180","5":"200"},"en-213":{"2":"内定1名","4":"枠なし","5":"枠なし"},"en-505":{"2":"入所なし"},"en-506":{"1":"180","2":"入所なし","3":"入所なし","4":"内定1名","5":"入所なし"},"en-507":{"0":"190","4":"内定1名","5":"入所なし"},"en-508":{"0":"103","2":"枠なし","3":"200","4":"入所なし","5":"入所なし"},"en-509":{"2":"枠なし","4":"入所なし","5":"入所なし"},"en-510":{"0":"120","1":"100点未満","2":"200","3":"135","4":"内定1名","5":"内定1名"},"en-511":{"2":"枠なし","3":"枠なし","4":"枠なし","5":"枠なし"},"en-512":{"2":"186","3":"内定1名","4":"内定1名","5":"枠なし"},"en-513":{"0":"200","1":"内定1名","2":"内定1名","3":"枠なし","4":"枠なし","5":"内定1名"},"en-514":{"3":"枠なし","4":"枠なし","5":"枠なし"},"en-515":{"0":"枠なし","1":"枠なし","2":"枠なし","3":"枠なし","4":"内定1名","5":"枠なし"},"en-516":{"0":"200","1":"200","2":"120","3":"180","4":"入所なし","5":"入所なし"},"en-517":{"0":"120","1":"200点超","2":"内定1名","3":"枠なし","4":"枠なし","5":"枠なし"},"en-518":{"1":"200","2":"内定1名","3":"内定1名","4":"入所なし","5":"入所なし"},"en-519":{"1":"内定1名","2":"内定1名","3":"200点超","4":"内定1名","5":"枠なし"},"en-521":{"0":"入所なし","1":"入所なし","2":"入所なし"},"en-522":{"0":"入所なし"},"en-520":{"0":"入所なし","1":"入所なし"},"en-523":{"0":"枠なし","1":"内定1名","2":"枠なし"},"en-524":{"0":"入所なし","1":"内定1名","2":"入所なし"},"en-525":{"0":"入所なし","1":"枠なし","2":"入所なし"},"en-526":{"0":"200","1":"入所なし","2":"枠なし"},"en-527":{"0":"内定1名","1":"内定1名","2":"内定1名"},"en-528":{"0":"入所なし","1":"入所なし","2":"入所なし"},"en-529":{"0":"内定1名","1":"121","2":"枠なし"},"en-530":{"0":"入所なし","1":"入所なし","2":"165"},"en-531":{"0":"入所なし","1":"入所なし","2":"入所なし"},"en-532":{"0":"200","1":"200","2":"内定1名"},"en-533":{"0":"200","1":"内定1名","2":"内定1名"},"en-534":{"0":"入所なし","2":"内定1名"},"en-535":{"0":"入所なし"},"en-536":{"0":"入所なし","1":"内定1名","2":"枠なし"},"en-539":{"0":"200点超","1":"内定1名","2":"200点超"},"en-537":{"0":"内定1名","1":"135","2":"入所なし"},"en-538":{"1":"内定1名","2":"枠なし"},"en-540":{"0":"入所なし","1":"入所なし","2":"入所なし"},"en-541":{"0":"入所なし","1":"入所なし","2":"内定1名"},"en-542":{"0":"195","2":"内定1名"},"en-543":{"0":"入所なし","2":"枠なし"},"en-544":{"0":"120","1":"200点超","2":"内定1名"},"en-546":{"1":"内定1名","2":"枠なし"},"en-545":{"0":"入所なし","1":"200","2":"内定1名"},"en-547":{"0":"内定1名","1":"180"},"en-548":{"0":"枠なし","1":"枠なし","2":"枠なし"},"en-549":{"1":"入所なし"},"en-550":{"0":"200","1":"枠なし","2":"枠なし"},"en-551":{"0":"入所なし","1":"入所なし","2":"入所なし"},"en-552":{"0":"入所なし","1":"180","2":"枠なし"},"en-221":{"0":"125","2":"195","3":"内定1名","4":"160","5":"枠なし"},"en-554":{"0":"200","1":"200","2":"枠なし","3":"枠なし","4":"内定1名","5":"入所なし"},"en-222":{"0":"200","2":"150","3":"枠なし","4":"内定1名","5":"枠なし"},"en-223":{"4":"入所なし","5":"入所なし"},"en-224":{"0":"180","1":"200","2":"枠なし","3":"枠なし","4":"内定1名","5":"枠なし"},"en-555":{"0":"枠なし","1":"200","2":"内定1名"},"en-225":{"1":"180","3":"内定1名","4":"枠なし","5":"入所なし"},"en-226":{"1":"200","2":"200点超","3":"枠なし","4":"枠なし","5":"枠なし"},"en-227":{"1":"200点超","2":"枠なし","3":"枠なし","4":"枠なし","5":"枠なし"},"en-228":{"0":"200","1":"200点超","2":"200点超","3":"200点超","4":"枠なし","5":"枠なし"},"en-229":{"0":"200","1":"200","3":"155","4":"枠なし","5":"入所なし"},"en-251":{"1":"120","2":"枠なし","3":"171","4":"内定1名","5":"入所なし"},"en-230":{"1":"200","2":"枠なし","3":"枠なし","4":"枠なし","5":"枠なし"},"en-231":{"1":"200点超","2":"内定1名","3":"枠なし","4":"枠なし","5":"枠なし"},"en-556":{},"en-232":{"1":"枠なし","2":"入所なし","3":"枠なし","4":"入所なし"},"en-233":{"0":"120","1":"156","5":"入所なし"},"en-234":{"1":"160","3":"内定1名","4":"枠なし","5":"枠なし"},"en-235":{"1":"135","3":"175","4":"120","5":"内定1名"},"en-236":{"1":"160","2":"内定1名","3":"内定1名","4":"200点超","5":"内定1名"},"en-237":{"0":"200","1":"200点超","2":"200","3":"枠なし","4":"枠なし","5":"枠なし"},"en-238":{"0":"枠なし","3":"枠なし","4":"枠なし","5":"枠なし"},"en-239":{"4":"200点超","5":"枠なし"},"en-242":{"0":"120","1":"200点超","2":"枠なし","3":"200点超","4":"200点超","5":"200点超"},"en-243":{"3":"175","4":"185","5":"150"},"en-240":{"2":"120","3":"185","4":"入所なし","5":"枠なし","0":"170","1":"120"},"en-241":{"1":"120","2":"200点超","3":"枠なし","4":"枠なし","5":"枠なし"},"en-558":{"0":"内定1名","1":"200","2":"200","3":"内定1名","4":"入所なし","5":"枠なし"},"en-559":{"2":"200点超","3":"枠なし","4":"内定1名","5":"枠なし","1":"200"},"en-244":{"1":"195","2":"枠なし","3":"183","4":"枠なし","5":"枠なし"},"en-245":{"2":"100点未満","5":"入所なし"},"en-246":{"0":"168","1":"200","2":"200","3":"枠なし","4":"枠なし","5":"枠なし"},"en-561":{"0":"枠なし","1":"175","2":"枠なし"},"en-247":{"0":"枠なし","1":"175","2":"枠なし"},"en-248":{"0":"入所なし","1":"入所なし","2":"入所なし","4":"入所なし","5":"入所なし"},"en-249":{"1":"200点超","2":"200点超","3":"200点超","4":"枠なし","5":"枠なし"},"en-250":{"2":"200","3":"200","4":"155"},"en-562":{"1":"120","4":"入所なし","5":"入所なし"},"en-563":{"2":"入所なし","4":"入所なし"},"en-564":{"2":"入所なし","4":"入所なし","5":"入所なし"},"en-565":{"1":"内定1名","4":"入所なし","5":"入所なし"},"en-566":{"0":"185","1":"200","2":"200点超","3":"枠なし","4":"枠なし","5":"枠なし"},"en-567":{"1":"200","2":"枠なし","4":"枠なし","5":"枠なし"},"en-568":{"2":"120"},"en-569":{"1":"175","2":"内定1名","3":"枠なし","4":"枠なし","5":"枠なし"},"en-570":{"3":"115","4":"内定1名","5":"入所なし"},"en-571":{"1":"200","3":"枠なし","4":"入所なし","5":"入所なし"},"en-572":{"0":"入所なし"},"en-573":{},"en-574":{"2":"185"},"en-575":{"0":"入所なし","1":"120","2":"入所なし"},"en-576":{"1":"枠なし","2":"枠なし"},"en-577":{"0":"入所なし","1":"入所なし"},"en-578":{"0":"入所なし","2":"枠なし"},"en-579":{"1":"170","2":"内定1名"},"en-580":{"0":"入所なし","1":"175","2":"枠なし"},"en-581":{"1":"200","2":"枠なし"},"en-582":{"1":"170","2":"200"},"en-584":{"1":"入所なし"},"en-587":{"0":"枠なし","1":"枠なし","2":"枠なし"},"en-586":{"0":"入所なし","1":"内定1名"}},"2024":{"en-014":{"0":"200","1":"200","2":"内定1名","4":"内定1名","5":"入所なし"},"en-252":{"1":"200","2":"175","3":"165","4":"195","5":"枠なし"},"en-015":{"1":"200","2":"枠なし","3":"枠なし","4":"枠なし","5":"入所なし"},"en-016":{"1":"200点超","2":"200","3":"200点超","4":"200","5":"枠なし"},"en-017":{"0":"180","1":"200","2":"入所なし","3":"190","4":"枠なし","5":"内定1名"},"en-018":{"0":"200","1":"200","2":"200点超","3":"枠なし","4":"枠なし","5":"枠なし"},"en-019":{"1":"180","2":"200","4":"枠なし","5":"入所なし"},"en-020":{"0":"200","1":"200","2":"枠なし","3":"内定1名","4":"枠なし","5":"枠なし"},"en-021":{"0":"185","1":"105","2":"内定1名","3":"枠なし","4":"内定1名","5":"入所なし"},"en-022":{"1":"185","2":"入所なし","3":"入所なし","4":"入所なし","5":"入所なし"},"en-023":{"1":"160","2":"200"},"en-024":{"0":"200","1":"200点超","2":"枠なし","3":"200","4":"枠なし","5":"枠なし"},"en-025":{"1":"200","2":"枠なし","3":"枠なし","4":"枠なし","5":"枠なし"},"en-026":{"1":"200","2":"200","3":"200点超","4":"入所なし","5":"枠なし"},"en-027":{"1":"128","3":"内定1名","4":"枠なし","5":"入所なし"},"en-028":{"1":"200","2":"枠なし","3":"枠なし","4":"枠なし","5":"枠なし"},"en-029":{"0":"120","1":"200","2":"枠なし","3":"枠なし","4":"枠なし","5":"枠なし"},"en-030":{"3":"内定1名","4":"枠なし","5":"枠なし"},"en-031":{"1":"200","3":"165","4":"枠なし","5":"枠なし"},"en-255":{"3":"内定1名","4":"枠なし","5":"枠なし"},"en-256":{"0":"200","1":"200点超","2":"200","3":"枠なし","4":"枠なし","5":"枠なし"},"en-032":{"1":"110","2":"枠なし","5":"入所なし"},"en-034":{"1":"200","2":"内定1名","3":"200","4":"入所なし"},"en-033":{"1":"120","4":"入所なし","5":"枠なし"},"en-257":{"1":"200点超","2":"200点超","3":"枠なし","4":"枠なし","5":"枠なし"},"en-035":{"1":"200点超","2":"200点超","3":"枠なし","4":"枠なし","5":"枠なし"},"en-037":{"3":"200点超","4":"枠なし","5":"200点超"},"en-258":{"2":"入所なし","4":"入所なし","5":"入所なし"},"en-259":{"2":"枠なし","3":"入所なし","5":"入所なし"},"en-260":{"1":"200","2":"枠なし","3":"枠なし","4":"入所なし","5":"入所なし"},"en-261":{"0":"200","1":"180","3":"165","4":"枠なし","5":"入所なし"},"en-262":{"1":"125","4":"入所なし","5":"入所なし"},"en-263":{"5":"入所なし"},"en-264":{"1":"200","2":"200点超","3":"枠なし","4":"入所なし","5":"入所なし"},"en-265":{"0":"200","1":"170","3":"内定1名"},"en-266":{"1":"200点超","2":"170","3":"170","4":"入所なし"},"en-267":{"1":"150","2":"180","4":"入所なし","5":"入所なし"},"en-268":{"1":"200","2":"枠なし","3":"枠なし","4":"内定1名","5":"入所なし"},"en-269":{"0":"200","1":"200点超","2":"内定1名","3":"200点超","4":"枠なし","5":"枠なし"},"en-270":{"3":"入所なし"},"en-271":{"1":"200","2":"200点超","3":"200点超","4":"枠なし","5":"枠なし"},"en-039":{"2":"枠なし","4":"枠なし","5":"入所なし"},"en-273":{"0":"160","1":"200","2":"200","3":"200点超","4":"枠なし","5":"枠なし"},"en-275":{"1":"200点超","2":"枠なし","3":"175","4":"入所なし","5":"枠なし"},"en-276":{"1":"200点超","2":"200","3":"入所なし","4":"枠なし","5":"内定1名"},"en-277":{"1":"内定1名","2":"枠なし","3":"枠なし","4":"枠なし","5":"枠なし"},"en-278":{"1":"200点超","2":"枠なし","3":"入所なし","4":"枠なし","5":"枠なし"},"en-279":{"0":"180","3":"入所なし","4":"入所なし","5":"枠なし"},"en-280":{"1":"200","2":"内定1名","3":"200","5":"入所なし"},"en-281":{"1":"200点超","2":"枠なし","3":"入所なし","5":"入所なし"},"en-282":{},"en-283":{"0":"入所なし","1":"200","2":"枠なし"},"en-284":{"0":"入所なし","1":"190","2":"枠なし"},"en-285":{"0":"入所なし","1":"入所なし","2":"枠なし"},"en-286":{"0":"入所なし","2":"入所なし"},"en-290":{"2":"枠なし"},"en-288":{"0":"入所なし","1":"枠なし","2":"枠なし"},"en-289":{"0":"入所なし","2":"枠なし"},"en-291":{"2":"入所なし"},"en-292":{"0":"入所なし","2":"枠なし"},"en-294":{"0":"入所なし","1":"入所なし","2":"枠なし"},"en-293":{"2":"入所なし"},"en-295":{"0":"200","1":"200","2":"枠なし"},"en-296":{"0":"入所なし","2":"入所なし"},"en-297":{"0":"枠なし","1":"入所なし","2":"枠なし"},"en-298":{"0":"200","1":"内定1名","2":"入所なし"},"en-299":{"1":"200"},"en-301":{"0":"入所なし","2":"入所なし"},"en-300":{"0":"入所なし","1":"入所なし","2":"入所なし"},"en-057":{"5":"枠なし"},"en-309":{"1":"200","2":"180"},"en-045":{"0":"135","1":"190","2":"175","3":"198","4":"枠なし","5":"枠なし"},"en-046":{"1":"200","2":"200","3":"200点超","4":"枠なし","5":"枠なし"},"en-303":{"1":"198","2":"180","3":"200点超","4":"枠なし","5":"枠なし"},"en-048":{"1":"200点超","2":"200","3":"枠なし","4":"枠なし","5":"枠なし"},"en-304":{"0":"200","1":"200点超","2":"枠なし","3":"枠なし","4":"枠なし","5":"枠なし"},"en-047":{"2":"枠なし","3":"枠なし","4":"枠なし","5":"枠なし"},"en-049":{"3":"100点未満","5":"200点超"},"en-050":{"1":"200点超","2":"枠なし","3":"内定1名","4":"枠なし","5":"枠なし"},"en-305":{"1":"200","2":"枠なし"},"en-051":{"1":"200","2":"200","3":"200点超","4":"枠なし","5":"枠なし"},"en-052":{"2":"195","3":"200点超","4":"枠なし","5":"枠なし"},"en-306":{"1":"200"},"en-053":{"1":"200","2":"枠なし","3":"内定1名","4":"枠なし","5":"内定1名"},"en-307":{"0":"200","1":"200点超","2":"枠なし","3":"枠なし","4":"内定1名","5":"枠なし"},"en-308":{"0":"120","1":"200点超"},"en-054":{"0":"200点超","2":"枠なし","3":"枠なし","4":"枠なし","5":"入所なし"},"en-055":{"2":"入所なし","3":"枠なし","4":"枠なし","5":"枠なし"},"en-056":{"1":"200","2":"枠なし","3":"枠なし","4":"枠なし","5":"枠なし"},"en-058":{"1":"200","2":"枠なし","3":"内定1名","4":"内定1名","5":"入所なし"},"en-059":{"1":"200点超","2":"200点超","3":"200点超","4":"枠なし"},"en-310":{"1":"200点超","2":"200点超","3":"200点超","4":"枠なし"},"en-060":{"1":"200点超","2":"200","3":"200点超","4":"180"},"en-311":{"3":"160"},"en-312":{"0":"120","2":"195","3":"内定1名","4":"内定1名","5":"入所なし"},"en-313":{"1":"200","2":"200","3":"枠なし","5":"入所なし"},"en-314":{"1":"200","2":"200","3":"200点超","4":"125","5":"入所なし"},"en-315":{"0":"200","1":"200点超","2":"195","3":"内定1名","4":"枠なし","5":"入所なし"},"en-316":{"2":"160","4":"入所なし","5":"入所なし"},"en-317":{"1":"170","2":"200点超","3":"165","4":"枠なし","5":"入所なし"},"en-318":{"1":"200","2":"枠なし","3":"150","4":"枠なし","5":"入所なし"},"en-319":{"0":"133","1":"200点超","2":"枠なし","3":"内定1名","4":"枠なし","5":"枠なし"},"en-320":{"1":"枠なし","2":"117","3":"枠なし","4":"枠なし","5":"枠なし"},"en-321":{"1":"200","2":"枠なし","3":"195","4":"入所なし","5":"枠なし"},"en-324":{"0":"200","1":"200","2":"内定1名","3":"200点超","4":"枠なし","5":"内定1名"},"en-322":{"0":"内定1名","1":"195","2":"200","5":"入所なし"},"en-323":{"3":"入所なし","4":"入所なし","5":"入所なし"},"en-325":{"0":"枠なし","1":"枠なし","2":"枠なし","3":"枠なし","4":"枠なし","5":"枠なし"},"en-326":{"3":"200点超","4":"枠なし","5":"枠なし"},"en-327":{"0":"入所なし"},"en-328":{},"en-329":{"1":"110","2":"内定1名"},"en-330":{"1":"200","2":"枠なし"},"en-331":{"0":"入所なし","2":"入所なし"},"en-332":{"1":"200","2":"枠なし"},"en-333":{"0":"入所なし","2":"入所なし"},"en-335":{"2":"入所なし"},"en-336":{"0":"入所なし","2":"入所なし"},"en-338":{"0":"入所なし","2":"枠なし"},"en-337":{"0":"入所なし","2":"入所なし"},"en-339":{"2":"枠なし"},"en-342":{"0":"入所なし","2":"入所なし"},"en-341":{"0":"入所なし","1":"200","2":"枠なし"},"en-340":{"0":"入所なし","1":"120","2":"枠なし"},"en-343":{"2":"入所なし"},"en-344":{"1":"130","2":"150"},"en-345":{"1":"178","2":"200"},"en-346":{"0":"枠なし","2":"枠なし"},"en-347":{"0":"190","1":"入所なし","2":"内定1名"},"en-070":{"1":"190","2":"内定1名","3":"180","4":"枠なし","5":"枠なし"},"en-071":{"0":"200","1":"200","2":"枠なし","3":"内定1名","4":"枠なし","5":"枠なし"},"en-072":{"1":"200点超","2":"180","3":"200","4":"枠なし","5":"枠なし"},"en-073":{"0":"200","1":"200点超","2":"枠なし","3":"枠なし","4":"枠なし","5":"枠なし"},"en-074":{"3":"125","4":"内定1名","5":"入所なし"},"en-075":{"1":"190","3":"170","4":"内定1名","5":"入所なし"},"en-076":{"1":"200","2":"枠なし","3":"入所なし","4":"枠なし","5":"内定1名"},"en-348":{"1":"枠なし","2":"内定1名","3":"枠なし","4":"入所なし","5":"入所なし"},"en-082":{"2":"内定1名","3":"枠なし","4":"入所なし","5":"入所なし"},"en-077":{"2":"200点超","3":"枠なし","4":"内定1名","5":"内定1名"},"en-078":{"1":"200","3":"125","4":"入所なし","5":"入所なし"},"en-079":{"0":"150","1":"200点超","2":"200点超","3":"200","4":"200","5":"内定1名"},"en-349":{"5":"入所なし"},"en-350":{"4":"170","5":"入所なし"},"en-080":{"1":"180","2":"枠なし","3":"170","4":"入所なし","5":"入所なし"},"en-351":{"1":"180","2":"枠なし","3":"170","4":"入所なし","5":"入所なし"},"en-352":{"3":"入所なし","4":"入所なし","5":"入所なし"},"en-353":{"4":"枠なし","5":"入所なし"},"en-081":{"3":"160","4":"枠なし","5":"枠なし"},"en-354":{"2":"内定1名","3":"200点超","5":"枠なし"},"en-357":{"2":"150","5":"枠なし"},"en-358":{"2":"200点超","3":"入所なし"},"en-359":{"1":"100","2":"135","4":"枠なし","5":"入所なし"},"en-355":{"2":"枠なし","4":"入所なし","5":"入所なし"},"en-356":{"1":"200","2":"180","3":"内定1名","4":"入所なし","5":"入所なし"},"en-360":{"1":"200","2":"175","4":"190","5":"入所なし"},"en-361":{"4":"入所なし","5":"入所なし"},"en-362":{"0":"200","1":"200","2":"200点超","3":"枠なし","4":"入所なし","5":"枠なし"},"en-363":{"1":"200点超","2":"200","3":"内定1名","4":"枠なし","5":"枠なし"},"en-364":{"1":"200","2":"200点超","3":"入所なし","4":"200点超","5":"入所なし"},"en-365":{"1":"200点超","3":"130","4":"入所なし","5":"入所なし"},"en-366":{"3":"枠なし","4":"枠なし","5":"枠なし"},"en-367":{"0":"120","1":"200点超","2":"枠なし","3":"枠なし","4":"枠なし","5":"枠なし"},"en-368":{"2":"枠なし","3":"枠なし","4":"入所なし","5":"枠なし"},"en-369":{"0":"内定1名","1":"内定1名","2":"内定1名","3":"入所なし","5":"枠なし"},"en-370":{"0":"100点未満","1":"200","2":"195","4":"200点超"},"en-371":{"0":"入所なし"},"en-372":{"2":"枠なし"},"en-373":{"0":"入所なし","2":"入所なし"},"en-374":{"1":"入所なし","2":"枠なし"},"en-375":{"0":"入所なし","1":"入所なし","2":"入所なし"},"en-376":{"0":"入所なし","2":"入所なし"},"en-380":{"0":"内定1名","2":"枠なし"},"en-379":{"0":"内定1名","1":"170","2":"枠なし"},"en-381":{"0":"200","1":"200","2":"入所なし"},"en-382":{"1":"170","2":"枠なし"},"en-384":{"0":"150","1":"内定1名"},"en-383":{"0":"入所なし","1":"入所なし","2":"枠なし"},"en-385":{"1":"126","2":"枠なし"},"en-386":{"0":"入所なし","1":"入所なし","2":"入所なし"},"en-388":{"0":"入所なし","1":"入所なし","2":"枠なし"},"en-387":{"0":"入所なし","2":"入所なし"},"en-390":{"2":"内定1名"},"en-391":{"1":"入所なし","2":"枠なし"},"en-389":{"0":"入所なし","2":"入所なし"},"en-392":{},"en-393":{"0":"入所なし"},"en-394":{"0":"入所なし","1":"入所なし","2":"枠なし"},"en-093":{"4":"内定1名","5":"入所なし"},"en-092":{"0":"200","1":"200","2":"200","3":"200点超","4":"入所なし","5":"入所なし"},"en-085":{"1":"200","2":"200","3":"内定1名","4":"枠なし","5":"枠なし"},"en-086":{"1":"170","2":"200","3":"枠なし","4":"枠なし"},"en-087":{"0":"200","1":"200","2":"200点超","3":"内定1名","4":"枠なし","5":"入所なし"},"en-088":{"4":"枠なし","5":"枠なし"},"en-089":{"0":"200点超","2":"入所なし","3":"枠なし","4":"枠なし","5":"入所なし"},"en-090":{"1":"200","2":"枠なし","3":"枠なし","4":"枠なし","5":"枠なし"},"en-091":{"0":"180","1":"200","2":"内定1名","3":"入所なし","4":"枠なし","5":"枠なし"},"en-094":{"2":"内定1名","3":"内定1名","4":"内定1名","5":"枠なし"},"en-096":{"4":"枠なし"},"en-097":{"4":"入所なし","5":"入所なし"},"en-396":{"4":"入所なし","5":"入所なし"},"en-397":{"2":"入所なし","5":"入所なし"},"en-398":{"1":"200","2":"200","3":"枠なし","5":"入所なし"},"en-399":{"0":"100点未満","1":"200","2":"120","3":"内定1名","5":"入所なし"},"en-400":{"1":"180","5":"入所なし"},"en-401":{"0":"120","1":"200","3":"200点超","4":"枠なし","5":"入所なし"},"en-402":{"1":"180","2":"入所なし","3":"入所なし","4":"枠なし","5":"枠なし"},"en-403":{"1":"200","4":"入所なし","5":"入所なし"},"en-404":{"1":"200点超","3":"入所なし","4":"入所なし","5":"入所なし"},"en-405":{"1":"200点超","2":"200点超","3":"200点超","5":"入所なし"},"en-406":{},"en-407":{},"en-408":{"1":"200","2":"枠なし"},"en-409":{"0":"入所なし","1":"180"},"en-410":{"2":"入所なし"},"en-411":{"0":"内定1名","1":"120","2":"枠なし"},"en-412":{"1":"入所なし","2":"入所なし"},"en-413":{"1":"170"},"en-414":{"1":"内定1名","2":"入所なし"},"en-415":{"0":"175","1":"200","2":"内定1名"},"en-416":{"1":"120","2":"内定1名"},"en-101":{"1":"200点超","2":"内定1名","3":"200点超","5":"入所なし"},"en-102":{"5":"入所なし"},"en-103":{"2":"枠なし","3":"120"},"en-104":{"0":"170","1":"110","2":"枠なし","3":"枠なし","4":"枠なし","5":"枠なし"},"en-105":{"1":"197","2":"内定1名","3":"200点超","4":"枠なし","5":"枠なし"},"en-106":{"0":"190","1":"200点超","3":"200点超","4":"枠なし","5":"枠なし"},"en-107":{"0":"200","1":"200","2":"200点超","3":"枠なし","4":"枠なし","5":"枠なし"},"en-108":{"2":"165","3":"190","4":"内定1名","5":"内定1名"},"en-109":{"1":"200","2":"200点超","3":"枠なし","4":"枠なし","5":"枠なし"},"en-110":{"0":"200点超","1":"200","2":"200","3":"200点超","5":"枠なし"},"en-111":{"1":"200","3":"180","4":"入所なし","5":"枠なし"},"en-112":{"4":"195"},"en-113":{"2":"190","3":"200点超","4":"内定1名","5":"内定1名"},"en-114":{"3":"135","4":"入所なし"},"en-417":{"3":"135","4":"入所なし"},"en-418":{"2":"入所なし","4":"枠なし","5":"入所なし"},"en-419":{"1":"200点超","2":"枠なし","4":"内定1名"},"en-420":{"0":"入所なし","3":"内定1名","4":"入所なし","5":"入所なし"},"en-421":{"0":"153","1":"200","3":"枠なし","5":"入所なし"},"en-425":{"1":"200","2":"200","3":"内定1名","4":"内定1名","5":"入所なし"},"en-422":{"0":"163","1":"200","2":"枠なし","3":"枠なし","4":"入所なし"},"en-424":{"1":"200点超","2":"入所なし"},"en-426":{"1":"125","2":"枠なし","3":"内定1名","4":"入所なし","5":"入所なし"},"en-427":{"1":"200","2":"枠なし","3":"内定1名","4":"入所なし","5":"枠なし"},"en-428":{"0":"入所なし"},"en-429":{"0":"入所なし"},"en-430":{"0":"200","1":"186","2":"枠なし"},"en-431":{"2":"枠なし"},"en-432":{"1":"180","2":"内定1名"},"en-433":{"1":"200点超"},"en-434":{"0":"入所なし","1":"内定1名","2":"入所なし"},"en-122":{"1":"190","2":"入所なし","4":"申込なし","5":"枠なし"},"en-123":{"0":"165","1":"内定1名","3":"枠なし","4":"枠なし","5":"枠なし"},"en-124":{"0":"190","1":"200点超","2":"枠なし","3":"枠なし","4":"枠なし","5":"枠なし"},"en-125":{"1":"200","2":"200点超","3":"200点超","4":"内定1名","5":"枠なし"},"en-126":{"1":"200点超","2":"200","3":"190","4":"枠なし","5":"枠なし"},"en-127":{"1":"200点超","2":"200点超","3":"200点超","4":"申込なし","5":"申込なし"},"en-128":{"1":"120","2":"190","3":"枠なし","4":"枠なし","5":"枠なし"},"en-129":{"0":"200","1":"200","3":"160","5":"申込なし"},"en-130":{"0":"150","1":"200点超","2":"枠なし","3":"内定1名","4":"枠なし","5":"200点超"},"en-435":{"1":"185","2":"枠なし"},"en-131":{"4":"申込なし","5":"申込なし"},"en-436":{"1":"200","2":"160"},"en-132":{"2":"185","3":"150","4":"200点超","5":"枠なし"},"en-133":{"4":"内定1名","5":"枠なし"},"en-437":{"3":"200点超","5":"申込なし"},"en-438":{"1":"200","2":"枠なし","3":"200","4":"枠なし","5":"枠なし"},"en-439":{"0":"申込なし","1":"190","3":"入所なし","4":"申込なし","5":"枠なし"},"en-440":{"0":"200","1":"200点超","2":"200点超","3":"内定1名","4":"内定1名","5":"内定1名"},"en-441":{"2":"枠なし","4":"申込なし","5":"申込なし"},"en-442":{"0":"160","1":"200","2":"200"},"en-443":{"0":"内定1名","2":"入所なし"},"en-444":{},"en-445":{"0":"入所なし","2":"枠なし"},"en-446":{"0":"入所なし","1":"内定1名","2":"内定1名"},"en-447":{"0":"170","1":"200","2":"180"},"en-449":{"0":"枠なし","1":"入所なし","2":"120"},"en-450":{"1":"入所なし"},"en-451":{"1":"内定1名","2":"入所なし"},"en-148":{"2":"190","3":"入所なし","4":"190","5":"入所なし"},"en-139":{"1":"200","2":"195","3":"枠なし","4":"枠なし","5":"枠なし"},"en-140":{"2":"125","3":"入所なし","4":"枠なし","5":"入所なし"},"en-141":{"1":"200","2":"200","3":"枠なし","4":"枠なし","5":"枠なし"},"en-142":{"2":"枠なし","3":"枠なし","4":"枠なし","5":"枠なし"},"en-143":{"3":"入所なし","4":"枠なし","5":"枠なし"},"en-147":{"2":"140","4":"枠なし","5":"枠なし"},"en-452":{},"en-144":{"1":"175","2":"160","3":"入所なし","4":"枠なし","5":"枠なし"},"en-145":{"1":"200","3":"入所なし"},"en-146":{"1":"200","2":"枠なし","3":"枠なし","4":"枠なし","5":"枠なし"},"en-149":{"3":"200点超","4":"枠なし","5":"枠なし"},"en-150":{"3":"175","4":"内定1名","5":"枠なし"},"en-453":{"2":"200点超","4":"枠なし","5":"入所なし"},"en-455":{"1":"180","3":"入所なし","4":"入所なし","5":"入所なし"},"en-454":{"2":"入所なし","4":"入所なし","5":"入所なし"},"en-456":{"0":"120"},"en-457":{"3":"125","4":"内定1名"},"en-458":{"3":"入所なし","4":"入所なし","5":"入所なし"},"en-459":{"4":"入所なし"},"en-460":{"3":"入所なし","5":"入所なし"},"en-461":{"0":"190","1":"160","3":"200点超","4":"入所なし","5":"入所なし"},"en-462":{"4":"入所なし","5":"入所なし"},"en-463":{"1":"190","3":"入所なし","4":"166","5":"枠なし"},"en-464":{"0":"入所なし","2":"枠なし"},"en-465":{"0":"入所なし","1":"200","2":"枠なし"},"en-466":{"1":"内定1名","2":"入所なし"},"en-155":{"0":"200点超","1":"180","3":"内定1名","4":"入所なし","5":"入所なし"},"en-156":{"3":"185","4":"200点超","5":"枠なし"},"en-157":{"1":"200","2":"180","3":"200点超","4":"枠なし","5":"200点超"},"en-158":{"3":"160","4":"枠なし","5":"枠なし"},"en-467":{"0":"125","2":"内定1名","3":"内定1名","4":"入所なし","5":"枠なし"},"en-159":{"0":"180","1":"160","2":"200点超","3":"内定1名","4":"枠なし","5":"枠なし"},"en-470":{"0":"入所なし","1":"200","2":"内定1名","3":"内定1名","4":"入所なし","5":"枠なし"},"en-160":{"0":"200","1":"200","2":"枠なし","3":"枠なし","4":"枠なし","5":"入所なし"},"en-161":{"0":"200","1":"200点超","2":"200","3":"200点超","4":"175","5":"入所なし"},"en-162":{"0":"180","1":"内定1名","2":"枠なし","3":"内定1名","4":"枠なし","5":"枠なし"},"en-163":{"3":"200点超","4":"200点超","5":"193"},"en-164":{"3":"入所なし","4":"入所なし","5":"入所なし"},"en-165":{"3":"185","4":"入所なし","5":"入所なし"},"en-471":{"0":"180","1":"120","2":"内定1名","3":"100点未満","4":"入所なし","5":"入所なし"},"en-472":{"0":"120","3":"内定1名","4":"入所なし","5":"入所なし"},"en-473":{"0":"150","1":"200","2":"枠なし","3":"100点未満","4":"入所なし","5":"165"},"en-474":{"0":"120","1":"185","2":"内定1名","3":"内定1名","4":"枠なし","5":"枠なし"},"en-475":{"0":"170","1":"200","2":"200","4":"入所なし","5":"入所なし"},"en-477":{"3":"200点超"},"en-478":{"1":"170","2":"200点超"},"en-476":{"0":"200","1":"200点超","2":"200","3":"枠なし","4":"枠なし","5":"入所なし"},"en-479":{"1":"190"},"en-480":{"1":"175"},"en-481":{},"en-482":{"2":"入所なし"},"en-483":{"0":"枠なし","2":"160"},"en-484":{"0":"枠なし","1":"170","2":"枠なし"},"en-485":{"1":"185","2":"入所なし"},"en-486":{"1":"200","2":"枠なし"},"en-487":{"0":"120","1":"200","2":"内定1名"},"en-488":{"0":"枠なし"},"en-168":{"1":"200","2":"170","3":"135","5":"枠なし"},"en-169":{"1":"170","3":"200"},"en-170":{"0":"120","1":"200","2":"200","3":"枠なし","4":"枠なし","5":"枠なし"},"en-171":{"1":"200","2":"200点超","3":"内定1名","4":"200点超","5":"枠なし"},"en-172":{"0":"146","1":"200点超","2":"196","3":"枠なし","4":"枠なし","5":"枠なし"},"en-173":{"1":"200","2":"195","3":"195","5":"入所なし"},"en-174":{"3":"195","5":"入所なし"},"en-491":{"1":"200点超","2":"165","5":"入所なし"},"en-492":{"1":"200","2":"200点超","3":"枠なし","4":"枠なし"},"en-493":{"0":"200","1":"200点超","2":"200","3":"200点超","4":"枠なし","5":"枠なし"},"en-494":{"1":"200","2":"200点超","3":"枠なし","4":"枠なし","5":"枠なし"},"en-495":{"0":"200","1":"200点超","2":"内定1名","3":"200点超","4":"枠なし","5":"枠なし"},"en-496":{"1":"200","2":"内定1名","3":"200点超","4":"枠なし","5":"枠なし"},"en-497":{"0":"入所なし"},"en-181":{"0":"200","2":"100点未満","4":"枠なし","5":"枠なし"},"en-182":{"0":"200","1":"200","2":"内定1名","3":"枠なし","4":"枠なし","5":"枠なし"},"en-183":{"3":"内定1名","4":"枠なし","5":"入所なし"},"en-184":{"0":"200点超","1":"135","2":"160","3":"180","4":"内定1名","5":"枠なし"},"en-185":{"0":"200点超","1":"170","2":"入所なし","3":"枠なし","4":"枠なし","5":"枠なし"},"en-501":{"3":"入所なし","5":"入所なし"},"en-186":{"2":"内定1名","4":"入所なし","5":"枠なし"},"en-187":{"1":"135","2":"195","4":"内定1名","5":"枠なし"},"en-188":{"1":"200","2":"枠なし","3":"内定1名","4":"200点超","5":"内定1名"},"en-189":{"1":"195","2":"165","4":"枠なし","5":"枠なし"},"en-190":{"0":"200","1":"200","2":"枠なし","3":"枠なし","4":"枠なし","5":"枠なし"},"en-191":{"1":"200","2":"入所なし","4":"枠なし","5":"入所なし"},"en-192":{"1":"100点未満","3":"枠なし","4":"内定1名","5":"枠なし"},"en-193":{"1":"200点超","2":"200点超","3":"枠なし","4":"枠なし","5":"枠なし"},"en-194":{"2":"枠なし","4":"枠なし","5":"枠なし"},"en-502":{"1":"200"},"en-195":{"0":"193","1":"200","2":"枠なし","3":"枠なし","4":"枠なし","5":"枠なし"},"en-196":{"0":"200点超","1":"内定1名","2":"枠なし","3":"枠なし","4":"枠なし","5":"枠なし"},"en-197":{"1":"200点超","2":"200点超","3":"枠なし","4":"枠なし","5":"内定1名"},"en-198":{"1":"200","2":"枠なし","4":"枠なし","5":"入所なし"},"en-199":{"1":"200点超","3":"内定1名","4":"枠なし","5":"入所なし"},"en-200":{"1":"200","2":"内定1名","3":"入所なし","4":"内定1名","5":"枠なし"},"en-201":{"1":"200","2":"枠なし","4":"入所なし","5":"枠なし"},"en-202":{"2":"枠なし","4":"枠なし","5":"枠なし"},"en-203":{"1":"200点超","2":"枠なし","3":"枠なし","4":"枠なし","5":"枠なし"},"en-204":{"2":"100点未満","3":"100点未満","4":"100点未満","5":"枠なし"},"en-206":{"1":"200","4":"枠なし","5":"枠なし"},"en-205":{"2":"200点超","3":"200","4":"枠なし"},"en-504":{"0":"200点超","1":"200","2":"枠なし","4":"枠なし","5":"枠なし"},"en-207":{"1":"200","2":"枠なし","4":"入所なし","5":"枠なし"},"en-208":{"4":"入所なし"},"en-209":{"3":"180","4":"内定1名"},"en-210":{"2":"115","5":"入所なし"},"en-211":{"4":"200点超"},"en-212":{"1":"200","5":"内定1名"},"en-213":{"2":"入所なし","4":"入所なし","5":"枠なし"},"en-505":{"1":"185","5":"入所なし"},"en-506":{"3":"入所なし","4":"入所なし"},"en-507":{"5":"枠なし"},"en-508":{"1":"200","2":"入所なし","3":"180"},"en-509":{"2":"枠なし","4":"入所なし","5":"入所なし"},"en-510":{"2":"200点超"},"en-511":{"2":"内定1名","3":"枠なし","4":"枠なし","5":"枠なし"},"en-512":{"2":"120","4":"枠なし","5":"枠なし"},"en-513":{"0":"200","1":"内定1名","2":"内定1名","3":"内定1名","4":"枠なし","5":"枠なし"},"en-514":{"3":"内定1名","4":"枠なし","5":"枠なし"},"en-515":{"0":"枠なし","1":"200","2":"入所なし","3":"内定1名","4":"枠なし","5":"入所なし"},"en-516":{"1":"200","3":"枠なし","4":"入所なし","5":"入所なし"},"en-517":{"0":"170","1":"内定1名","2":"枠なし","3":"枠なし","4":"枠なし","5":"枠なし"},"en-518":{"0":"入所なし","1":"180","2":"入所なし","5":"入所なし"},"en-519":{"1":"200点超","2":"枠なし","3":"内定1名","4":"内定1名","5":"入所なし"},"en-521":{"1":"入所なし","2":"入所なし"},"en-522":{"0":"入所なし"},"en-520":{"0":"入所なし"},"en-523":{"0":"枠なし","1":"内定1名","2":"枠なし"},"en-524":{"2":"入所なし"},"en-525":{"0":"入所なし","1":"入所なし"},"en-526":{"0":"申込なし","2":"内定1名"},"en-527":{"0":"入所なし","1":"188","2":"枠なし"},"en-528":{"0":"入所なし","2":"入所なし"},"en-529":{"0":"入所なし","2":"125"},"en-530":{"0":"内定1名"},"en-531":{"2":"128"},"en-532":{"0":"125","1":"120","2":"入所なし"},"en-533":{"0":"185","1":"内定1名","2":"枠なし"},"en-534":{"0":"入所なし","1":"入所なし","2":"枠なし"},"en-535":{"0":"枠なし","1":"106","2":"120"},"en-536":{"0":"入所なし","2":"枠なし"},"en-539":{"0":"入所なし","2":"枠なし"},"en-537":{"1":"100点未満"},"en-538":{"0":"120","1":"200","2":"枠なし"},"en-540":{"0":"入所なし","1":"140"},"en-541":{"1":"枠なし","2":"枠なし"},"en-542":{"1":"120","2":"内定1名"},"en-543":{"0":"120","1":"内定1名","2":"枠なし"},"en-544":{"1":"枠なし","2":"100点未満"},"en-546":{"0":"入所なし","1":"内定1名","2":"枠なし"},"en-545":{"0":"入所なし","1":"200点超","2":"180"},"en-548":{"0":"枠なし","1":"枠なし","2":"枠なし"},"en-549":{"0":"入所なし","1":"入所なし","2":"枠なし"},"en-550":{"1":"枠なし","2":"枠なし"},"en-551":{"0":"入所なし","1":"入所なし","2":"入所なし"},"en-552":{"0":"入所なし","2":"入所なし"},"en-221":{"1":"180","2":"200","3":"枠なし","4":"枠なし","5":"枠なし"},"en-554":{"0":"200","1":"200","2":"内定1名","3":"200","4":"枠なし","5":"枠なし"},"en-222":{"2":"170","3":"入所なし","4":"入所なし","5":"200"},"en-223":{"3":"120","4":"170","5":"入所なし"},"en-224":{"0":"190","1":"200点超","2":"枠なし","3":"内定1名","4":"枠なし","5":"枠なし"},"en-555":{"0":"枠なし","1":"200","2":"枠なし"},"en-225":{"3":"190","4":"入所なし","5":"枠なし"},"en-226":{"0":"190","1":"200点超","2":"200点超","3":"200点超","4":"内定1名","5":"内定1名"},"en-227":{"1":"200点超","2":"枠なし","3":"内定1名","4":"枠なし","5":"枠なし"},"en-228":{"0":"200","1":"200","2":"内定1名","3":"200点超","4":"内定1名","5":"枠なし"},"en-229":{"1":"200","2":"195","3":"枠なし","4":"枠なし","5":"枠なし"},"en-251":{"1":"120","2":"190","4":"入所なし","5":"枠なし"},"en-230":{"1":"200","2":"200点超","3":"枠なし","4":"枠なし","5":"枠なし"},"en-231":{"1":"200","2":"195","3":"200","4":"枠なし","5":"枠なし"},"en-556":{"0":"入所なし"},"en-232":{"0":"135","2":"入所なし","3":"185","4":"入所なし","5":"入所なし"},"en-233":{"1":"155","5":"入所なし"},"en-234":{"0":"入所なし","1":"200","3":"150","5":"入所なし"},"en-235":{"4":"入所なし","5":"枠なし"},"en-236":{"1":"200","2":"200点超","3":"200点超","5":"200点超"},"en-237":{"0":"120","1":"170","2":"200","3":"195","4":"内定1名","5":"内定1名"},"en-238":{"0":"内定1名","2":"175","3":"内定1名","4":"枠なし","5":"枠なし"},"en-239":{"3":"170","4":"内定1名","5":"200点超"},"en-242":{"1":"200","2":"195","3":"200点超","4":"200点超","5":"枠なし"},"en-243":{"3":"180","4":"枠なし","5":"枠なし"},"en-240":{"2":"170","4":"内定1名","5":"入所なし"},"en-241":{"1":"180","2":"190","3":"162","4":"枠なし","5":"枠なし"},"en-558":{"0":"185","1":"183","2":"150","3":"内定1名","4":"内定1名"},"en-559":{"2":"枠なし","3":"枠なし","4":"枠なし","5":"枠なし","0":"入所なし"},"en-244":{"1":"120","2":"内定1名","3":"170","4":"枠なし","5":"内定1名"},"en-245":{"0":"150","2":"内定1名","4":"入所なし","5":"入所なし"},"en-246":{"0":"200","1":"200","2":"200","3":"内定1名","4":"枠なし","5":"入所なし"},"en-561":{"0":"枠なし","1":"160","2":"190","5":"枠なし"},"en-247":{"0":"枠なし","1":"160","2":"190","5":"枠なし"},"en-248":{"0":"入所なし","1":"入所なし","2":"入所なし","3":"入所なし","4":"入所なし","5":"入所なし"},"en-249":{"1":"190","2":"195","3":"135","4":"枠なし","5":"枠なし"},"en-250":{"3":"125","4":"内定1名"},"en-562":{"3":"175","4":"入所なし"},"en-563":{"0":"内定1名","3":"入所なし","4":"入所なし","5":"入所なし"},"en-564":{"4":"入所なし","5":"入所なし"},"en-565":{"1":"175","4":"入所なし"},"en-566":{"1":"200","2":"200","3":"200点超","4":"内定1名","5":"枠なし"},"en-567":{"1":"160","2":"100点未満","4":"枠なし","5":"入所なし"},"en-568":{"2":"入所なし","3":"内定1名"},"en-569":{"2":"枠なし","3":"枠なし","4":"枠なし","5":"枠なし"},"en-570":{"2":"155","4":"入所なし","5":"枠なし"},"en-571":{"1":"185","3":"入所なし","4":"枠なし","5":"枠なし"},"en-572":{"0":"入所なし"},"en-573":{"1":"入所なし"},"en-574":{"1":"100点未満","2":"枠なし"},"en-575":{"0":"150","1":"入所なし","2":"入所なし"},"en-576":{"1":"120","2":"枠なし"},"en-578":{},"en-579":{"0":"枠なし","1":"183","2":"枠なし"},"en-580":{"0":"内定1名","1":"200点超","2":"200点超"},"en-581":{"2":"内定1名"},"en-582":{"2":"内定1名"},"en-584":{"0":"入所なし","1":"入所なし","2":"入所なし"},"en-587":{"0":"入所なし","1":"入所なし","2":"入所なし"},"en-586":{"0":"入所なし","1":"入所なし","2":"入所なし"}}};
function admIndex(){
 if(ADM_BY_EN||!ADM)return ADM_BY_EN||{};
 ADM_BY_EN={};
 Object.keys(ADM.districts||{}).forEach(function(dist){
  ADM.districts[dist].rows.forEach(function(r){
   (r.en||[]).forEach(function(id){
    ADM_BY_EN[id]=ADM_BY_EN[id]||{app:[],old:[]};
    ADM_BY_EN[id].app.push({district:dist,url:ADM.districts[dist].url,row:r})})})});
 Object.keys(ADM.old||{}).forEach(function(dist){
  ADM.old[dist].rows.forEach(function(r){
   (r.en||[]).forEach(function(id){
    ADM_BY_EN[id]=ADM_BY_EN[id]||{app:[],old:[]};
    ADM_BY_EN[id].old.push({district:dist,url:ADM.old[dist].url,row:r})})})});
 return ADM_BY_EN}
function ageTable(by,label){
 var h="<div class='admtable'><span class='admlab'>"+esc(label)+"</span>";
 for(var a=0;a<=5;a++){
  h+="<span class='admcell'><small>"+a+"歳児</small><b>"+(by&&by[a]!=null?by[a]:"—")+"</b></span>"}
 return h+"</div>"}
function admissionHtml(f){
 if(!f.en||!ADM||f.city!=="神戸市"||!enVisible(f))return "";
 var idx=admIndex()[f.en.id]||{app:[],old:[]};
 var oneGoOnly=["公立幼稚園","幼稚園（新制度）","幼稚園（私学助成）"].indexOf(f.en.category)>=0;
 var h="<div class='iwsec admsec'><b>4月入園の申込状況・最低点</b>";
 h+="<div class='admtabs' role='tablist'>"+
  "<button type='button' data-admtab='2027' aria-pressed='true'>2027年4月申込</button>"+
  "<button type='button' data-admtab='2026' aria-pressed='false'>2026年最低点</button>"+
  "<button type='button' data-admtab='2025' aria-pressed='false'>2025年最低点</button>"+
  "<button type='button' data-admtab='2024' aria-pressed='false'>2024年最低点</button>"+
  "<button type='button' data-admtab='old' aria-pressed='false'>受入予定</button></div>";
 // 2027年4月1次申込状況（2026-11-30時点）
 h+="<div data-admpanel='2027'>";
 if(idx.app.length){
  idx.app.forEach(function(x){
   var r=x.row;
   h+="<div class='admrow'>"+(r.n!==f.name?"<div>"+esc(r.n)+"</div>":"");
   if(r.by)h+=ageTable(r.by,"申込（年齢別）");
   else h+="<div><small>年齢別の内訳は分かりません。</small></div>";
   h+="</div>"});
  if(idx.app.length>1)h+="<div><small>本園・分園など、複数の申込が載っています。</small></div>";
 }else if(oneGoOnly){
  h+="<div>この園は1号認定のみのため、2・3号の申込状況表には原則として載りません。</div>";
 }else{
  h+="<div>この園の申込人数は、公式の表では分かりません。</div>";
 }
 h+="<small>2027年4月入園1次、2026年11月30日時点。年齢は2027年4月1日時点。申込児童数は第1希望のみの集計です。年齢別の受入予定は、公式の表が公開終了のため分かりません。2027年1月27日頃の2次表で確認できます。定員の合計では代用しません（定員はクラスの定員で、4月の空き枠ではないため）。2次申込は2027年2月10日まで、次回の表は2027年1月27日頃に掲載予定です（神戸市公式）。</small>"+
  "<br><a href='"+esc(ADM.meta.source_page)+"' target='_blank' rel='noopener'>神戸市公式「申込状況」</a>";
 if(idx.app.length)h+="　<a href='"+esc(idx.app[0].url)+"' target='_blank' rel='noopener'>"+esc(idx.app[0].district)+"の申込状況（神戸市）</a>";
 h+="</div>";
 // 最低点（ボーダー点数）2026・2025・2024（公式表から転記済み、ページ内に表示）
 ["2026","2025","2024"].forEach(function(y){
  h+="<div data-admpanel='"+y+"' hidden>";
  var scores=(BORDER_SCORES[y]||{})[f.en.id];
  if(oneGoOnly)h+="<div>この園は1号認定のみのため、2・3号の最低点表には原則として載りません。</div>";
  else if(scores)h+=ageTable(scores,"最低点（年齢別）");
  else h+="<div>この園の最低点は、公式の表では分かりません。</div>";
  h+="<small>ボーダー点数は、保留者が発生した施設・クラスで内定した人の中で最も低い利用調整点数です。空欄は保留者なし、「内定1名」「入所なし」「枠なし」の表記があります。点数以上でも内定するとは限りません。出典：神戸市公表の最低点。</small>"+
   "<br><a href='"+esc(ADM.border[y].page)+"' target='_blank' rel='noopener'>出典：神戸市公式 "+y+"年4月1次選考の最低点</a></div>"});
 // 受入予定 旧版（2026-11-05時点、兵庫区・西区のみ確認）
 h+="<div data-admpanel='old' hidden>";
 if(idx.old.length){
  idx.old.forEach(function(x){
   var r=x.row;
   h+="<div class='admrow'>"+(r.n!==f.name?"<div>"+esc(r.n)+"</div>":"");
   if(r.split_ok&&r.acc&&r.app){
    h+=ageTable(r.acc,"受入予定（年齢別）")+ageTable(r.app,"申込（年齢別・第1希望）");
   }else if(r.split_ok&&r.total!=null){
    h+="<div><small>年齢別の受入予定・申込は分かりません。</small></div>";
   }else{
    h+="<div>受入予定と申込の内訳は分かりません。</div>";
   }
   h+="</div>"});
  h+="<small>2027年4月入園、2026年11月5日時点の受入予定です。受入予定人数は今後変更となる場合があります。</small>";
 }else{
  h+="<div>受入予定（2026年11月5日時点）が分かるのは兵庫区・西区のみです。この園の受入予定は、公式の表が公開終了のため分かりません。2027年1月27日頃の2次表で確認できます。</div>"+
   "<small>2026年4月以前の園ごとの申込・受入予定も、公式の表がもう公開されていないため分かりません。</small>";
 }
 h+="</div></div>";
 return h}

// 園の様子（v32）: 神戸市公式施設一覧の項目を転載（出典明記）。
// ここdeサーチ専用利用規約はPDL1.0準拠（出典記載で利用可、2026-12-18確認）。数値事実は出典・確認日付きで記載可、園の文章・写真と退職者数は載せない。
function profileHtml(f){
 if(!f.en||!f.en.profile||!enVisible(f))return "";
 var p=f.en.profile,h="<div class='iwsec profsec'><b>園の様子</b>";
 if(p.movement)h+="<br>"+esc(p.movement);
 if(p.lines&&p.lines.length)h+="<br>"+p.lines.map(esc).join("<br>")+
  (p.lines.join(" ").indexOf("*")>=0?"<br><small>定員の「*」は、1号と2・3号の定員を合わせた数・別途定員がある印です（神戸市公式施設一覧の注記）。</small>":"")+
  "<br><small>出典：神戸市「教育・保育施設一覧」2026年度</small>";
 if(p.lines2&&p.lines2.length)h+="<br>"+p.lines2.map(esc).join("<br>")+
  "<br><small>出典：運営主体・一時保育・誰でも通園は神戸市公式ページ。</small>";
 if(p.third)h+="<br>"+esc(p.third);
 if(p.kokode_data){
  var k=p.kokode_data;
  if(k.cap)h+="<br>年齢別定員　"+k.cap.map(function(v,a){return "<span style='white-space:nowrap'>"+a+"歳"+(v==null?"—":v+"人")+"</span>"}).join("。")+"（合計"+k.cap_total+"人）"+
   (String(k.cap_type||"").indexOf("認定こども園")===0&&!k.cap_eq23?"<br><small>認定こども園の3〜5歳定員は、1号認定を含む園全体の定員です。</small>":"")+
   (String(k.cap_type||"").indexOf("施設型給付を受ける幼稚園")===0?"<br><small>この定員は1号認定の定員です。</small>":"");
  if(k.staff)h+="<br>職員　常勤"+(k.staff[0]==null?"—":k.staff[0]+"人")+"・非常勤"+(k.staff[1]==null?"—":k.staff[1]+"人")+
   (k.exp!=null?"　平均経験年数（常勤）<span style='white-space:nowrap'>"+k.exp+"年</span>":"");
  h+="<br><small>出典：子ども・子育て支援情報公表システム。平均経験年数は職種別の人数をもとに計算しています。</small>";
 }
 return h+"</div>"}
// 鮮度（v26項目2）: カテゴリごとに「いつの情報か」「次に古くなる日」
function freshnessLine(f){
 var parts=[];
 if(f.events&&f.events.length){
  var vu=f.events.map(function(e){return e.valid_until}).filter(Boolean).sort();
  if(vu.length)parts.push("行事は"+vu[vu.length-1]+"までの予定です");
  else parts.push("行事日程は確認できた分だけ（定例は"+REGULAR_UNTIL+"まで表示）")}
 if(f.jidokan&&f.city==="神戸市")parts.push("児童館の開館曜日は神戸市の原則です（例外は分かりません）");
 else if(f.jidokan)parts.push("児童館・プラザの開館曜日は施設ごとに違います");
 if(f.hiroba)parts.push("子育てひろばの祝日・年末年始の扱いは分かりません");
 if(f.en&&f.city==="神戸市")parts.push("出典：神戸市「教育・保育施設一覧」");
 if(f.daretsu&&f.city==="神戸市")parts.push("出典：神戸市公式「こども誰でも通園」実施施設一覧");
 if(f.hyogo)parts.push(f.city==="明石市"?"出典：明石市「子育て施設一覧」":"出典：尼崎市「子育て施設一覧」");
 if(f.city!=="神戸市"&&f.city!=="明石市")parts.push("出典："+f.city+"公式ページと各施設の公式情報");
 if(!parts.length)parts.push("掲載は確認できた分だけです");
 return parts.join("。")+"。"}
function detailHtml(f,ctx,inIW){
 var ups=upcomingEvents(f,12);
 var sum=null;
 if(ctx&&ctx.e&&ctx.date)sum={date:ctx.date,e:ctx.e};
 if(!sum&&state.facility===f.id&&state.shareDate&&state.shareEvent){
  var _sd=parseISO(state.shareDate);
  var _se=(f.events||[]).filter(function(x){return x.title===state.shareEvent})[0];
  if(_se&&!isNaN(_sd.getTime()))sum={date:_sd,e:_se}}
 if(!sum){var pe=periodEvents(f).filter(function(x){return timeState(x.date,x.e)!=="ended"});
  if(pe.length)sum={date:pe[0].date,e:pe[0].e}}
 if(!sum&&ups.length)sum=ups[0];
 if(!sum){var et=eventsOn(f,BASE);if(et.length)sum={date:BASE,e:et[0],ended:true}}
 var h="<div class='iw'>";
 h+="<div class='iwhead'><h3>"+esc(f.name)+"<span class='citysmall'>"+esc(cityLabel(f))+"</span></h3>"+
  "<button class='favbtn iwfav' data-fav='"+esc(f.id)+"' aria-label='お気に入り' title='お気に入り'>"+(favs[f.id]?"★":"☆")+"</button>"+
  (inIW?"<button class='iwclose' aria-label='閉じる'>×</button>":"")+"</div>";
 if(sum){
   if(state.when==="tomorrow"&&Math.round((sum.date-BASE)/86400000)>1&&!(ctx&&ctx.e))
   h+="<div class='iwnote'>明日の行事は載っていません。次回は</div>";
  h+="<div class='iwstatus'>"+lab(sum.date)+(sum.ended?" 本日終了":"")+
   (sum.e.time?"　"+esc(sum.e.time):"")+"</div>";
  h+="<div class='iwjudge'>"+eventJudge(f,sum)+
   (isRegular(sum.e,sum.date)?"<span class='jsep'>・</span><span class='j unknown'>毎週の行事</span>":"")+"</div>";
  if(dareVisible(f)&&dareText(f.daretsu))h+="<div class='iwjudge'>"+esc(dareText(f.daretsu))+"</div>";
 }else if(dareVisible(f)){
  h+="<div class='iwstatus'>こども誰でも通園</div>";
  h+=(dareText(f.daretsu)?"<div class='iwjudge'>"+esc(dareText(f.daretsu))+"</div>":"")+"<div class='iwjudge'>申込み・面談が必要"+
   (dareText(f.daretsu)?"":f.daretsu.accepted_ages?"<span class='jsep'>・</span>受入 "+f.daretsu.accepted_ages.map(function(a){return a+"歳"}).join("・")
    :f.daretsu.target?"<span class='jsep'>・</span>対象 "+esc(f.daretsu.target):"")+
   (f.daretsu.schedule?"<span class='jsep'>・</span>"+esc(f.daretsu.schedule):"")+"</div>";
 }else if(f.en){
  h+="<div class='iwjudge'>"+esc(f.en.category)+
   (f.en.accept_from?"<span class='jsep'>・</span>受入 "+esc(f.en.accept_from)+"〜":"")+"</div>";
 }else if(f.jidokan){
  h+="<div class='iwjudge'>"+esc(f.category||"児童館")+"<span class='jsep'>・</span>"+esc(cityLabel(f))+
   (facLinks(f).ev?"<span class='jsep'>・</span>行事はリンク先に掲載":"")+"</div>";
 }else if(f.hiroba){
   h+="<div class='iwstatus'>子育てひろば</div>";
   h+="<div class='iwjudge'>"+esc(f.hiroba.ages||"")+(f.hiroba.hours?"<span class='jsep'>・</span>"+esc(f.hiroba.hours):"")+"</div>";
 }else if(f.category){
  h+="<div class='iwjudge'>"+esc(f.category)+
   (facLinks(f).ev?"<span class='jsep'>・</span>行事はリンク先に掲載":"")+"</div>";
 }else if(f.hyogo){
  h+="<div class='iwjudge'>"+esc(f.hyogo.category||"子育て施設")+
   (f.hyogo.hours?"<span class='jsep'>・</span>"+esc(f.hyogo.hours):"")+"</div>";
 }
 h+="<div class='iwaddr'>"+esc(f.address||"住所は公式ページでご確認ください")+(f.city==="神戸市"&&f.ward?"（"+esc(f.ward)+"）":"")+"</div>"+(stationLabel(f)?"<div class='iwaddr station'>"+esc(stationLabel(f))+"</div>":"");
  var _src=(sum&&safeUrl(sum.e.source))||safeUrl(f.source_url)||facLinks(f).hp;
  var _fresh=recordedLabel(f),_stale=staleNote(f);
  if(_fresh||_src)h+="<div class='iwfresh'>"+esc(_fresh)+
   (_src?(_fresh?"　":"")+"<a href='"+esc(_src)+"' target='_blank' rel='noopener'>出典・公式ページ</a>":"")+
   "　<a href='mailto:info@shikasoken.com?subject="+encodeURIComponent("情報の誤り報告："+f.name)+
   "&body="+encodeURIComponent("施設名："+f.name+"\nページ："+stableUrl(f,sum?sum.date:null,sum?sum.e:null)+"\n版："+SITE_VERSION+"\n\n違う内容：")+"'>情報が違う</a>"+(_stale?"<br>"+esc(_stale):"")+"</div>";
  var telOk=f.phone&&/^0/.test(telNum(f.phone,f.city));
 var lk=facLinks(f);
 // 公式ページは常に出す（v46 本人指摘2026-12-18「なぜ公式ページがないの？」）。
 // 以前は公式とイベントが同じURLだと公式ボタンを消し「イベント」だけ出していたため、
 // 住之江児童館など39館で公式ページが見えなかった。同じURLならイベント側を省く。
 var sameLink=lk.hp&&lk.ev&&lk.hp===lk.ev;
 var evBtn=(lk.ev&&!sameLink)?"<button type='button' class='iwbtn' data-evlist='1' data-evurl='"+esc(lk.ev)+"'>"+esc(lk.evLabel)+"</button>":"";
 var hpBtn=lk.hp?"<a class='iwbtn"+(sum?"":" primary")+"' target='_blank' rel='noopener' href='"+esc(lk.hp)+"'>"+esc(lk.hpLabel)+"</a>"
  :(lk.src?"<a class='iwbtn"+(sum?"":" primary")+"' target='_blank' rel='noopener' href='"+esc(lk.src)+"'>"+esc(f.city)+"公式ページ</a>":"");
 var newsUrl=f.jidokan&&safeUrl(f.jidokan.newsletter_url);
 var newsBtn=(newsUrl&&newsUrl!==lk.hp&&newsUrl!==lk.ev)?"<a class='iwbtn' target='_blank' rel='noopener' href='"+esc(newsUrl)+"'>館だより</a>":"";
 var dirBtn=f.lat?"<a class='iwbtn"+(sum?" primary":"")+"' target='_blank' rel='noopener' href='https://www.google.com/maps/dir/?api=1&destination="+f.lat+","+f.lng+"'>道順</a>":"";
 var telBtn=telOk?"<a class='iwbtn' href='tel:"+esc(telNum(f.phone,f.city))+"'>電話</a>":"";
 h+="<div class='iwactions'>"+
  // 日付データが無い施設はイベント系ボタンを先頭で強調する
  hpBtn+evBtn+newsBtn+dirBtn+telBtn+
   "<button class='iwbtn sharefac' data-sharefac='"+esc(f.id)+"'"+
   (sum?" data-sharedate='"+iso(sum.date)+"' data-shareevent='"+esc(sum.e.title)+"'":"")+">共有</button></div>";
  if(sum)h+=calButtonsHtml(f,sum.date,sum.e,"iwsub calbox");
 // ---- 詳しく見る（折りたたみ） ----
 var more="";
 if(sum&&(sum.e.booking||sum.e.note||sum.e.source)){
  more+="<div class='iwsec'><b>"+lab(sum.date)+" "+esc(sum.e.title)+"</b>"+
   (sum.e.booking?"<br>"+esc(sum.e.booking):"")+
   (sum.e.note?"<br><small>"+esc(cleanNote(sum.e.note))+"</small>":"")+
   (safeUrl(sum.e.source)?"<br><a href='"+esc(safeUrl(sum.e.source))+"' target='_blank' rel='noopener'>出典・公式ページ</a>":"")+"</div>"}
 // 今後の日程は今日より後だけ（今日分は上の今日分にだけ出す。二重表示防止 2026-12-18 本人指摘）
 var restAll=ups.filter(function(x){return !(sum&&iso(x.date)===iso(sum.date)&&x.e.title===sum.e.title&&x.e.time===sum.e.time)});
 var rest=restAll.slice(0,8);
 if(rest.length){
  more+="<div class='iwsec'><b>今後の日程</b>";
  rest.forEach(function(x){
   more+="<div class='iwev'>"+esc(x.e.title)+"　"+lab(x.date)+(x.regular?"（毎週の行事）":"")+"<br>"+esc(x.e.time||"")+"　"+esc(x.e.booking||"")+
     ((x.e.ages||[]).length?"<br>対象："+esc(x.e.ages.join("・")):"<br>対象："+noAgeText(x.e))+
    (x.e.note?"<br><small>"+esc(cleanNote(x.e.note))+"</small>":"")+
    (safeUrl(x.e.source)?"<br><a href='"+esc(safeUrl(x.e.source))+"' target='_blank' rel='noopener'>出典・公式ページ</a>":"")+
     calButtonsHtml(f,x.date,x.e,"calbox")+"</div>"});
  if(restAll.length>rest.length)more+="<div class='iwev'>ほかに"+(restAll.length-rest.length)+"件</div>";
  more+="</div>"}
 f.events.filter(function(e){return e.undated&&!(e.valid_until&&parseISO(e.valid_until)<BASE)}).forEach(function(e){
  more+="<div class='iwsec'><b>日付未確定 "+esc(e.title)+"</b><br>"+esc(e.time||"")+"　"+esc(e.booking||"")+
   ((e.ages||[]).length?"<br>対象："+esc(e.ages.join("・")):"<br>対象："+noAgeText(e))+
   (e.note?"<br><small>"+esc(cleanNote(e.note))+"</small>":"")+"</div>"});
 more+=profileHtml(f);
 if(f.phone)more+="<div class='iwsec'>"+phoneHtml(f)+"</div>";
 if(f.jidokan&&f.jidokan.coord_approx)more+="<div class='iwsec'><small>ピンの位置は町名レベルの概略です。</small></div>";
 if(f.hyogo&&f.hyogo.coord_level==="town")more+="<div class='iwsec'><small>ピンの位置は町名・丁目レベルの概略です。</small></div>";
 if(f.hyogo&&f.hyogo.coord_level==="block")more+="<div class='iwsec'><small>ピンの位置は街区（番）レベルの概略です。</small></div>";
 if(f.hyogo&&!f.lat)more+="<div class='iwsec'><small>住所が分からないため、地図には出していません。</small></div>";
 more+=byoujiHtml(f)+jidoHtml(f);
 if(dareVisible(f)){var d=f.daretsu;
  if(d.accepted_ages){
  more+="<div class='iwsec'><b>こども誰でも通園</b>（預ける制度。申込み・面談が必要）<br>受入年齢："+d.accepted_ages.map(function(a){return a+"歳児"}).join("・")+
  "<br>利用方式："+esc((d.usage_types||[]).join("・"))+"<br>給食"+(d.meal_provided?"あり":"なし")+"・おやつ"+(d.snack_provided?"あり":"なし")+
  (d.inquiry_hours?"<br>問い合わせ："+esc(d.inquiry_hours):"")+
  (d.implementation_methods?"<br>実施方法："+esc(d.implementation_methods.join("・")):"")+
  "<br>一時保育"+(d.temporary_care?"あり":"なし")+(d.start_period?"　開始："+esc(d.start_period):"")+
  "<br>受入年齢は歳児クラス（年度基準）です。空き状況は載せていません。園へお問い合わせください。</div>"
  }else{
  more+="<div class='iwsec'><b>こども誰でも通園</b>（預ける制度。申込み・面談が必要）"+
  (dareText(d)?"<br>"+esc(dareText(d)):"")+
  (d.target?"<br>対象："+esc(d.target):"")+
  (d.schedule?"<br>実施日・時間："+esc(d.schedule):"")+
  (d.fee?"<br>料金："+esc(d.fee):"")+
  (d.note?"<br>"+esc(d.note):"")+
  "<br>空き状況は載せていません。申込みの進め方は"+esc(f.city)+"公式ページでご確認ください。"+
  (d.source_url?"<br><a href='"+esc(safeUrl(d.source_url))+"' target='_blank' rel='noopener'>"+esc(f.city)+"公式「こども誰でも通園」</a>":"")+"</div>"}}
 if(enVisible(f)){var en2=f.en;
  more+="<div class='iwsec'><b>"+esc(en2.category)+"</b>"
  +(en2.accept_from?"<br>受入開始年齢："+esc(en2.accept_from):"")
  +"<br>空き状況は載せていません。園へお問い合わせください。"
  +(en2.coord_level==="town"?"<br><small>ピンの位置は町名レベルの目安です。</small>":"")
  +(f.city==="神戸市"?"<br><small>出典：神戸市「教育・保育施設一覧」</small>":"")+"</div>"}
 if(hyogoVisible(f)){var hg=f.hyogo;
  more+="<div class='iwsec'><b>"+esc(hg.category||"子育て施設")+"</b>（"+esc(f.city)+"）"
  +(hg.ages?"<br>受入年齢："+esc(hg.ages):"")+(hg.hours?"<br>利用可能："+esc(hg.hours):"")
  +(hg.temporary?"<br>一時預かり："+esc(hg.temporary):"")
  +"<br>空き状況は載せていません。園・施設へお問い合わせください。"
  +(f.city==="明石市"?"<br><small>出典：明石市「子育て施設一覧」</small>"
                     :"<br><small>出典：尼崎市「子育て施設一覧」</small>")+"</div>"}
 if(f.hiroba){var hb=f.hiroba;
  more+="<div class='iwsec'><b>"+esc(hb.category)+"</b>（親子で一緒に過ごす場所です）"
  +(hb.ages?"<br>対象："+esc(hb.ages):"")+(hb.hours?"<br>開室："+esc(hb.hours):"")
  +(hb.booking?"<br>予約・定員："+esc(hb.booking):"<br>予約要否は公式ページでご確認ください")
  +(hb.note?"<br>"+esc(hb.note):"")
  +(hb.coord_level==="town"?"<br><small>ピンの位置は町名レベルの概略です。</small>":"")
  +"<br><small>祝日・年末年始の休みは公式ページでご確認ください。</small>"
  +(hb.source_url?"<br><small>出典：<a href='"+esc(safeUrl(hb.source_url))+"' target='_blank' rel='noopener'>"+esc(f.city)+"公式ページ</a></small>":"")+"</div>"}
 if(f.jidokan&&f.jidokan.official_ward_url&&lk.hp!==safeUrl(f.jidokan.official_ward_url)&&lk.ev!==safeUrl(f.jidokan.official_ward_url))
  more+="<div class='iwsec iwlinks'><a href='"+esc(safeUrl(f.jidokan.official_ward_url))+"' target='_blank' rel='noopener'>"+esc(f.city)+"公式ページ</a></div>";
 if(f.other){var ot=f.other;
  more+="<div class='iwsec'><b>"+esc(ot.category||"その他")+"</b>（"+esc(cityLabel(f))+"）"
  +(ot.ages?"<br>対象："+esc(ot.ages):"")
  +(ot.hours?"<br>開館："+esc(ot.hours):"")
  +(ot.fee?"<br>料金："+esc(ot.fee):"")
  +(ot.note?"<br>"+esc(ot.note):"")+"</div>"}
 (f.services||[]).forEach(function(s){
  more+="<div class='iwsec'><b>"+esc(s.label)+"</b>"
  +(s.schedule?"<br>実施日・時間："+esc(s.schedule):"")
  +(s.fee?"<br>料金："+esc(s.fee):"")
  +(s.note?"<br>"+esc(s.note):"")
  +(s.source_url?"<br><a href='"+esc(safeUrl(s.source_url))+"' target='_blank' rel='noopener'>"+esc(f.city)+"公式ページ</a>":"")+"</div>"});
 if((f.daretsu&&!dareVisible(f))||(f.en&&!enVisible(f))||(f.hyogo&&!hyogoVisible(f))){
  more+="<div class='iwsec'>この施設の申込み・こども誰でも通園は、表示する市を"+esc(f.city)+
   "に切り替えると見られます。<br><button type='button' class='iwbtn' data-admswitch='"+esc(f.city)+"'>"+esc(f.city)+"に切り替える</button></div>"}
 // 開館曜日と今日の状態（項目5）
 if(f.hiroba||f.jidokan){
  var ost=openStatus(f,BASE);
  var oi2=(f.hiroba&&f.hiroba.open)||(f.jidokan&&f.jidokan.open);
  more+="<div class='iwsec'><b>開館曜日</b><br>"+
   (oi2?esc(((oi2.label||"")+" "+(oi2.hours||"")).trim()||(f.hiroba?f.hiroba.hours||"":""))
    :f.hiroba?esc(f.hiroba.hours||"")
    :f.city==="神戸市"?("児童館は原則 月〜土 9:30〜17:00、日曜・祝日・年末年始休館"+
     (JIDO_OPEN_UNKNOWN_SUN.indexOf(f.name)>=0?"。この館は開館日時が異なると公式案内にあるため、詳しい開館日時は分かりません":""))
    :"開館曜日はこのサイトに載せていません。公式ページ・電話でご確認ください")+
   "<br>"+lab(BASE)+"は開館曜日から「"+
   (ost==="open"?"開いている":ost==="closed"?"休館":"分かりません")+"」です。臨時休館かどうかは分からないため、行く前に公式ページ・電話で確認をしてください。</div>"}
 // 期限切れ行事は消さずに「更新待ち」（項目2）
 var expired=f.events.filter(function(e){return e.valid_until&&parseISO(e.valid_until)<BASE});
 if(expired.length){
  more+="<div class='iwsec'><b>今後の日程は施設へご確認ください</b>";
  expired.slice(0,5).forEach(function(e){
   more+="<div class='iwev'>"+esc(e.title)+"（"+esc(e.valid_until)+"までの情報。新しい日程はまだ分かりません）</div>"});
  if(restAll.length>rest.length)more+="<div class='iwev'>ほかに"+(restAll.length-rest.length)+"件</div>";
  more+="</div>"}
 more+=admissionHtml(f);
 // 鮮度と「情報が違う」報告（受付先 info@shikasoken.com、本人決定2026-12-18）
 more+="<div class='iwsec'><b>情報について</b><br><small>"+esc(freshnessLine(f))+"</small>"+
  "<br><a class='iwbtn reportbtn' href='mailto:info@shikasoken.com?subject="+encodeURIComponent("情報の誤り報告："+f.name)+"&body="+encodeURIComponent("施設名："+f.name+"\nページ："+stableUrl(f)+"\n版："+SITE_VERSION+"\n\n違う内容：")+"'>情報が違う</a>"+
  "<span class='reportnote'>誤りの連絡先：info@shikasoken.com</span></div>";
 if(more)h+="<details class='iwmore'><summary>詳しく見る</summary>"+more+"</details>";
 h+="</div>";return h}

function bindDetail(root){
 Array.prototype.forEach.call(root.querySelectorAll("[data-admswitch]"),function(b){
  if(b.dataset.admBound)return;b.dataset.admBound="1";
  b.addEventListener("click",function(){setAdmCity(b.dataset.admswitch);render();
   var f=FAC.filter(function(x){return x.id===state.facility})[0];
   if(f)openFacility(f)})});
 Array.prototype.forEach.call(root.querySelectorAll('[data-evlist]'),function(b){if(b.dataset.evBound)return;b.dataset.evBound='1';b.addEventListener('click',function(){var d=root.querySelector('details');if(d){d.open=true;if(window.innerWidth<900&&typeof setSheet==='function'){try{setSheet('full')}catch(e){}}setTimeout(function(){d.scrollIntoView({behavior:'smooth',block:'start'})},50);}else if(b.dataset.evurl){window.open(b.dataset.evurl,'_blank','noopener');}});});Array.prototype.forEach.call(root.querySelectorAll("[data-admtab]"),function(b){
  if(b.dataset.admBound)return;b.dataset.admBound="1";
  b.addEventListener("click",function(){
   var sec=b.closest(".admsec");if(!sec)return;
   Array.prototype.forEach.call(sec.querySelectorAll("[data-admtab]"),function(x){
    x.setAttribute("aria-pressed",x===b)});
   Array.prototype.forEach.call(sec.querySelectorAll("[data-admpanel]"),function(pn){
    pn.hidden=pn.dataset.admpanel!==b.dataset.admtab});
   })})}
function bindFav(root){Array.prototype.forEach.call(root.querySelectorAll("[data-fav]"),function(b){
 if(b.dataset.favBound)return;b.dataset.favBound="1";
 b.addEventListener("click",function(ev){ev.stopPropagation();var id=b.dataset.fav;
  if(favs[id])delete favs[id];else favs[id]=1;saveFavs();b.textContent=favs[id]?"★":"☆";render()})})}
function bindShareFac(root){Array.prototype.forEach.call(root.querySelectorAll("[data-sharefac]"),function(b){
 if(b.dataset.shareBound)return;b.dataset.shareBound="1";
 b.addEventListener("click",function(ev){ev.stopPropagation();
  var f=FAC.filter(function(x){return x.id===b.dataset.sharefac})[0];if(!f)return;
  var d=b.dataset.sharedate?parseISO(b.dataset.sharedate):null;
  var url=stableUrl(f,d&&!isNaN(d.getTime())?d:null,b.dataset.shareevent?{title:b.dataset.shareevent}:null);
  var text=f.name+(b.dataset.shareevent?"「"+b.dataset.shareevent+"」":"");
  if(navigator.share)navigator.share({title:text,text:text,url:url}).catch(function(){});
  else if(navigator.clipboard)navigator.clipboard.writeText(url).then(function(){msg("この施設のリンクをコピーしました。")});
  ga("share",{kind:b.dataset.shareevent?"event":"facility"})})});
 Array.prototype.forEach.call(root.querySelectorAll("[data-ics]"),function(b){
  if(b.dataset.icsBound)return;b.dataset.icsBound="1";
  b.addEventListener("click",function(ev){ev.stopPropagation();
   var f=FAC.filter(function(x){return x.id===b.dataset.ics})[0];if(!f)return;
   var d=parseISO(b.dataset.icsdate);
   var e=(f.events||[]).filter(function(x){return x.title===b.dataset.icstitle})[0];if(!e)return;
   var blob=new Blob([icsText(f,d,e)],{type:"text/calendar;charset=utf-8"});
   var a=document.createElement("a");a.href=URL.createObjectURL(blob);
   a.download=f.name+"-"+b.dataset.icsdate+".ics";document.body.appendChild(a);a.click();
   setTimeout(function(){URL.revokeObjectURL(a.href);a.remove()},500);
   ga("calendar_add",{})})})}
function openFacility(f,ctx){
 state.facility=f.id;syncUrl();
 ga("list_to_detail",{kind:Object.keys(f.kinds).join(",")});
 // v43: 吹き出し(InfoWindow)は使わない。Google側の入れ物の中で上部が途切れ、
 // 「詳しく見る」を開くと×がスクロールしないと出ない再発があったため、
 // 広い画面・スマホとも詳細パネルに統一する。施設名と×の見出し行は
 // パネル上部に固定し、開いた直後もスクロール後も常に見える。
 if(IW)try{IW.close()}catch(e){}
 var p=document.getElementById("detailpanel");
 p.hidden=false;p.scrollTop=0;p.innerHTML=detailHtml(f,ctx,true);
 bindFav(p);bindShareFac(p);bindDetail(p);
 document.getElementById("sheet").classList.add("hasdetail");
 var xb=p.querySelector(".iwclose");
 if(xb)xb.addEventListener("click",function(){p.hidden=true;document.getElementById("sheet").classList.remove("hasdetail");if(window.innerWidth<900)setSheet("peek")});
 if(MAP&&f.lat){
  if(MAP.getZoom()<15)MAP.setZoom(15);
  refreshMarkers();
  if(window.innerWidth<900){
   var _sh=document.getElementById("sheet").getBoundingClientRect().height;
   var _topH=(document.getElementById("top")||{}).offsetHeight||84;
   panPinTo(f,window.innerWidth/2,(_topH+window.innerHeight-_sh)/2);
  }else panPinIntoView(f);
 }}
// ピンが画面上の目標位置（右パネル400pxと上部バーを除いた範囲）に来るよう中心をずらす
function panPinIntoView(f){
 var topH=(document.getElementById("top")||{}).offsetHeight||84;
 panPinTo(f,Math.max(190,(window.innerWidth-400)/2),
  Math.min(window.innerHeight-110,Math.max(topH+330,window.innerHeight*0.58)))}
function panPinTo(f,wantX,wantY){
 var proj=MAP.getProjection&&MAP.getProjection();
 if(!proj||!google.maps.LatLng){MAP.panTo({lat:f.dlat,lng:f.dlng});return}
 var scale=Math.pow(2,MAP.getZoom()||15);
 var pt=proj.fromLatLngToPoint(new google.maps.LatLng(f.dlat,f.dlng));
 var cx=pt.x-(wantX-window.innerWidth/2)/scale;
 var cy=pt.y-(wantY-window.innerHeight/2)/scale;
 MAP.panTo(proj.fromPointToLatLng(new google.maps.Point(cx,cy)))}
// ピン表示：一覧の施設に加え、地図の表示範囲内にある施設も出す。
// 一覧は「今日の行事」等で絞られるため、一覧だけをピンにすると
// 地図を隣の区へ動かしても施設が何も出てこない（2026-12-17 本人報告）。
// 範囲内の施設は灰色ピン（今日の行事がある施設は赤）で出し、
// タップで詳細を開ける。市・区・種類・検索・お気に入り・半径の
// 絞り込みは範囲内ピンにも効かせる。予約不要・室内は行事単位の
// 条件で施設単位では判定できないため、その条件中は一覧の施設だけ出す。
var currentVis={},currentEventVis={},currentLiveVis={},currentOpenVis={},currentRowOrder={},clusterMarkers=[],pinState={};
// v14（2026-12-17 ChatGPT・Claude実相談の統合）:
// 587施設全部を同じ重さで見せない。画面内のマーカーは最大40件、
// 文字ピンは狭い画面8件・広い画面12件まで。優先順位は
// 選択中＞お気に入り＞未終了の行事＞終了した行事＞一覧の施設＞
// その他で、同順位は一覧の並び（近い順／時間順）→地図中心からの距離。
// 上限を超えた分は点に落とし、それでも超える分は一覧のみに残す。
var PIN_TOTAL_MAX=window.innerWidth<900?56:80;
function textPinMax(){return window.innerWidth<900?18:36}
function pinEligible(f){
 if(isPurposeTab())return !!currentVis[f.id];
 if(state.freeOnly||state.indoorOnly)return false;
 if(state.city&&f.city!==state.city)return false;
 if(state.ward&&f.ward!==state.ward)return false;
 if(state.favOnly&&!favs[f.id])return false;
 if(state.radius&&home&&(!f.lat||distM(home,f)>+state.radius))return false;
 if(!hasVisibleRole(f))return false;
 var ks=Object.keys(state.kinds).filter(function(k){return state.kinds[k]});
 var vk=visibleKinds(f);
 if(ks.length&&!ks.some(function(k){return vk[k]}))return false;
 if(state.q){var nq=normQ(state.q);
  if(facQ(f).indexOf(nq)<0&&!f.events.some(function(e){return evQ(e).indexOf(nq)>=0}))return false}
 if(state.age){
  if(f.hyogo&&!f.events.length&&!f.jidokan&&!f.hiroba&&!f.other)return false;
  var ok=!!f.jidokan||!!f.other||(f.hiroba&&hirobaAgeMatch(f,state.age))||(dareVisible(f)&&dareAgeMatch(f,state.age))||(enVisible(f)&&enAgeMatch(f,state.age))||
   f.events.some(function(e){return ageMatch(e,state.age)!==false});
  if(!ok)return false}
 return true}
// 主役候補：一覧の行事施設・お気に入り・選択中。一覧が施設だけの
// 大量表示（すべて／園など）のときは主役候補にせず、点と件数まとめに回す。
// 候補が文字ピン上限を超えたら、優先順位の上位だけ文字にし残りは点。
function isPrimary(f){
 if(isPurposeTab())return !!currentVis[f.id];
 if(state.facility===f.id||favs[f.id])return true;
 if(currentEventVis[f.id]||currentOpenVis[f.id])return true;
 // 施設モード・種類選択など一覧が小さいときだけ一覧施設を主役にする。
 // 曜日定例だけの施設は主役にしない（v26項目6）。
 var n=Object.keys(currentVis).length;
 return !!currentVis[f.id]&&n<=60&&state.when==="facility"}
function pinTier(f){
 if(state.facility===f.id)return 0;
 if(favs[f.id])return 1;
 if(currentLiveVis[f.id])return 2;
 if(currentEventVis[f.id])return 3;
 if(currentOpenVis[f.id])return 4;
 if(currentVis[f.id])return 5;
 return 6}
function pinCmp(center){
 return function(a,b){
  var ta=pinTier(a),tb=pinTier(b);if(ta!==tb)return ta-tb;
  var oa=currentRowOrder[a.id],ob=currentRowOrder[b.id];
  oa=(oa==null?1e9:oa);ob=(ob==null?1e9:ob);if(oa!==ob)return oa-ob;
  var da=center?distM(center,a):0,db=center?distM(center,b):0;
  if(da!==db)return da-db;
  return a.name<b.name?-1:a.name>b.name?1:0}}
function dotIcon(r,fill,opacity,stroke){
 var svg="<svg xmlns='http://www.w3.org/2000/svg' width='44' height='44'>"+
  "<circle cx='22' cy='22' r='"+r+"' fill='"+fill+"' fill-opacity='"+opacity+"'"+
  (stroke?" stroke='"+stroke+"' stroke-width='1.5'":"")+"/></svg>";
 return{url:"data:image/svg+xml;charset=UTF-8,"+encodeURIComponent(svg),
  scaledSize:new google.maps.Size(44,44),anchor:new google.maps.Point(22,22)}}
// mode: "text"=文字ピン / "dot"=点（主役候補の降格・その他の施設）
// v21: 行事ピンは全て同じ形・同じ大きさ（直径26pxの円＋園/館/施）。
// 小さい赤点への降格はしない。重なって出しきれない行事は地図に出さず一覧で見せる。
// 行事のない施設は拡大時（zoom14以上）だけ灰の小点。
function pinIcon(f,mode,zoom){
 var sel=state.facility===f.id;
 if(mode==="text"){
  var fill=sel?"#0a4fd6":currentLiveVis[f.id]?"#d93025":
   currentEventVis[f.id]?"#d93025":currentOpenVis[f.id]?"#1b7a43":"#3a3a3c";
  return{path:google.maps.SymbolPath.CIRCLE,scale:sel?16:13,
   fillColor:fill,fillOpacity:1,strokeColor:"#fff",strokeWeight:sel?3:2}}
 return dotIcon(3.5,"#9aa0a6",0.65,null)}
function clearClusters(){clusterMarkers.forEach(function(m){m.setMap(null)});clusterMarkers=[]}
function refreshMarkers(vis,eventVis,liveVis,rowOrder,openVis){
 if(vis)currentVis=vis;
 if(eventVis)currentEventVis=eventVis;
 if(liveVis)currentLiveVis=liveVis;
 if(openVis)currentOpenVis=openVis;
 if(rowOrder)currentRowOrder=rowOrder;
 if(!MAP)return;
 var bounds=MAP.getBounds&&MAP.getBounds();
 var zoom=MAP.getZoom?MAP.getZoom():13;
 var c=MAP.getCenter&&MAP.getCenter();
 var center=c?{lat:c.lat(),lng:c.lng()}:null;
 var cmp=pinCmp(center);
 function inB(f){return !bounds||bounds.contains({lat:f.lat,lng:f.lng})}
 clearClusters();
 // 1) 文字ピン：主役候補の上位（狭8・広12件）。zoom15以上は
 //    枠が余ればその他の施設にも字を出す（近い順）。
 var textSet={},textN=0,tmax=textPinMax();
 // 重なり回避: 優先順に、既に出した文字ピンから34px以上離れたものだけ出す
 // （選択中・お気に入りは常に出す）。出しきれない行事は一覧に全件ある。
 var placedPx=[];
 function pxOf(f){var sc=Math.pow(2,zoom);
  var x=(f.lng+180)/360*256*sc;
  var sin=Math.sin(f.lat*Math.PI/180);
  var y=(0.5-Math.log((1+sin)/(1-sin))/(4*Math.PI))*256*sc;
  return{x:x,y:y}}
 FAC.filter(function(f){return f.lat&&isPrimary(f)&&(inB(f)||state.facility===f.id)}).sort(cmp)
  .forEach(function(f){if(textN>=tmax)return;
   var p=pxOf(f),force=state.facility===f.id||favs[f.id];
   if(!force&&placedPx.some(function(q){var dx=q.x-p.x,dy=q.y-p.y;return dx*dx+dy*dy<34*34}))return;
   textSet[f.id]=1;textN++;placedPx.push(p)});
 // 2) 点・件数まとめ：残りの枠（合計40件まで）を優先順位で埋める。
 //    zoom12以下は格子72px、zoom13は半径40px相当（格子80px）で
 //    その他の施設を件数の丸に集約し、zoom14以上は個別の点にする。
 //    主役候補の降格分（行事・一覧の施設）は集約せず点で残す。
 var dotSet={},slots=PIN_TOTAL_MAX-textN;
 // 行事なし施設の灰小点は拡大時だけ。行事ピンの降格点は出さない。
 if(bounds&&slots>0&&zoom>=14){
  var cand=FAC.filter(function(f){return f.lat&&!isPrimary(f)&&!textSet[f.id]&&pinEligible(f)&&inB(f)});
  if(true){
   cand.sort(cmp).forEach(function(f){if(slots>0){dotSet[f.id]=1;slots--}});
  }else if(false){
   var scale=Math.pow(2,zoom),cell=zoom>=13?80:72,groups={};
   cand.forEach(function(f){
    var x=(f.lng+180)/360*256*scale;
    var sin=Math.sin(f.lat*Math.PI/180);
    var y=(0.5-Math.log((1+sin)/(1-sin))/(4*Math.PI))*256*scale;
    var k=Math.floor(x/cell)+":"+Math.floor(y/cell);
    (groups[k]=groups[k]||[]).push(f)});
   var singles=[],clusters=[];
   Object.keys(groups).forEach(function(k){
    var g=groups[k];
    if(g.length===1)singles.push(g[0]);else clusters.push(g)});
   // 件数の丸を先に（件数の多い順→中心に近い順）、単独の点は近い順
   clusters.sort(function(a,b){
    if(a.length!==b.length)return b.length-a.length;
    if(!center)return 0;
    function cen(g){return{lat:g.reduce(function(s,f){return s+f.lat},0)/g.length,
     lng:g.reduce(function(s,f){return s+f.lng},0)/g.length}}
    return distM(center,cen(a))-distM(center,cen(b))});
   clusters.forEach(function(g){
    if(slots<=0)return;slots--;
    var la=g.reduce(function(a,f){return a+f.lat},0)/g.length;
    var ln=g.reduce(function(a,f){return a+f.lng},0)/g.length;
    var cm=new google.maps.Marker({map:MAP,position:{lat:la,lng:ln},
     title:g.length+"施設（タップで拡大）",zIndex:3,
     label:{text:String(g.length),color:"#0a4fd6",fontSize:g.length>=100?"11px":"13px",fontWeight:"600"},
     icon:{path:google.maps.SymbolPath.CIRCLE,scale:g.length>=50?24:g.length>=20?20:16,
      fillColor:"#ffffff",fillOpacity:0.95,strokeColor:"#0a4fd6",strokeWeight:1.5}});
    cm.addListener("click",function(){
     MAP.panTo({lat:la,lng:ln});MAP.setZoom(Math.min(17,(MAP.getZoom()||12)+1))});
    clusterMarkers.push(cm)});
   singles.sort(cmp).forEach(function(f){if(slots>0){dotSet[f.id]=1;slots--}})}}
 // v24軽量化: 変わったピンだけ触る（全施設へのsetVisible/setIconをやめる）
 FAC.forEach(function(f){if(!f.lat)return;
  var mode=textSet[f.id]?"text":dotSet[f.id]?"dot":null;
  var sig=mode?(mode+"|"+(state.facility===f.id?"sel":currentLiveVis[f.id]?"live":currentEventVis[f.id]?"ev":currentOpenVis[f.id]?"open":"")+"|"+(mode==="text"?pinLabel(f):"")):null;
  if(pinState[f.id]===sig)return;
  pinState[f.id]=sig;
  var m=MK[f.id];
  if(!mode){if(m)m.setVisible(false);return}
  if(!m){m=new google.maps.Marker({map:MAP,position:{lat:f.dlat,lng:f.dlng},title:f.name,zIndex:4,visible:false});
   m.addListener("click",function(){highlightRow(f.id);openFacility(f)});MK[f.id]=m}
  m.setVisible(true);
  m.setIcon(pinIcon(f,mode,zoom));
  m.setLabel(mode==="text"?{text:pinLabel(f),color:"#fff",
   fontSize:"12px",fontWeight:"700"}:null);
  if(m.setZIndex)m.setZIndex(state.facility===f.id?30:
   mode==="text"?(currentLiveVis[f.id]?10:8):4)});
 // この地図の範囲に表示中の行事が無いとき、未収録と誤解されないよう明記する
 var lm2=document.getElementById("legendmain");
 if(lm2){var evFac=0,evShown=0;
  FAC.forEach(function(f){if(f.lat&&currentEventVis[f.id]&&inB(f)){evFac++;if(textSet[f.id])evShown++}});
  var facMode2=state.when==="facility"||state.kinds["誰でも通園"]||state.kinds["園"]||state.kinds["子育て施設"];
  lm2.textContent=facMode2?"灰＝施設（拡大で表示）":
   "赤＝行事有り"+(evFac>evShown?"・地図は一部、全件は一覧に":"");
  var lf2=document.getElementById("legendfac");
  if(lf2)lf2.style.display=facMode2?"none":"";
  var ld2=document.getElementById("legenddot");if(ld2)ld2.style.background=facMode2?"#9aa0a6":"#d93025"}
 var notice=document.getElementById("mapnotice");
 if(notice&&bounds){var liveIds=Object.keys(currentLiveVis);
  var inLive=FAC.some(function(f){return f.lat&&currentLiveVis[f.id]&&bounds.contains({lat:f.lat,lng:f.lng})});
  // 中心から一番近い行事が遠いときも案内する（端に1件だけ見える画面で「何もない」と誤解しないため）
  var ctr=MAP?MAP.getCenter():null,nearM=Infinity;
  if(ctr)FAC.forEach(function(f){if(f.lat&&currentLiveVis[f.id])
   nearM=Math.min(nearM,distM({lat:ctr.lat(),lng:ctr.lng()},f))});
  if(liveIds.length&&zoom>=12&&!FAC.some(function(f){return f.lat&&currentEventVis[f.id]&&bounds.contains({lat:f.lat,lng:f.lng})})){document.getElementById("mapnoticetxt").textContent=
   "この範囲の行事は載っていません。載っていない行事もあるので、施設のページもご覧ください。";
   notice.hidden=false}else notice.hidden=true}}
// 区別内訳（v19）: どの区の行事が何件載っているか、載っていない区は未収録と分かる形で出す
function wardBreakdown(rs){
 var wards=["東灘区","灘区","中央区","兵庫区","北区","長田区","須磨区","垂水区","西区"],c={},n=0;
 rs.forEach(function(r){if(r.e&&r.f.ward){c[r.f.ward]=(c[r.f.ward]||0)+1;n++}});
 if(!n)return "";
 var parts=wards.filter(function(w){return c[w]}).map(function(w){return w.replace("区","")+c[w]});
 var zero=wards.filter(function(w){return !c[w]});
 return "　"+parts.join("・")+(zero.length?"／"+zero.map(function(w){return w.replace("区","")}).join("・")+"は0件":"")}
function footHtml(){
 var wards=["東灘区","灘区","中央区","兵庫区","北区","長田区","須磨区","垂水区","西区"];
 return "<div class='foot' id='wards'><b>参加・申込みの前に、電話で確認をしてください。</b>天候・感染症などで当日中止になることがあります。"+
 "見出しの行事件数は、日付が確認できた行事だけです。「曜日定例」はその日に行われるか分からないため、時間順では一覧の下段に分け、近い順では距離順に表示し、"+REGULAR_UNTIL+"まで表示します。誰でも通園の空き状況は載せていません。預け先の制度は<a href='navi.html'>手続きナビ</a>で比べられます。<br>"+
 "行事は載っていないものもあります。参加前に各施設へご確認ください。<br>"+
 "市ごとの入口："+[["神戸市","kobe.html"],["西宮市","nishinomiya.html"],["芦屋市","ashiya.html"],["尼崎市","amagasaki.html"],["大阪市","osaka.html"]].map(function(c){
   return "<a href='"+c[1]+"'>"+c[0]+"</a>"}).join("　")+"　"+FACILITY_CITIES.map(function(c){return "<a href='index.html?city="+encodeURIComponent(c)+"'>"+c+"（施設一覧）</a>"}).join("　")+"　<a href='cities.html'>市ごとの入口</a><br>"+
 "児童館・ひろば・園庭開放・図書館などの行事は市を跨いで表示しています。幼稚園・保育の申込みとこども誰でも通園は、選んだ市の分を表示しています。明石市・姫路市・宝塚市・豊中市・東大阪市は、施設と、公式に日付が確認できた行事を載せています。行事が載っていない施設は「行事が無い」のではなく、このサイトで日付を確認できていない（未確認）場合があります。住所・開催場所が未確認の施設は、地図のピン位置が概略の場合があります。"+"神戸市のこども誰でも通園は市外在住の方も利用できます（<a href='daretsu.html?adm="+encodeURIComponent("神戸市")+"'>市外から使える神戸市の実施施設を見る</a>）。"+"市を越えた保育の申込み（広域入所）の入口は<a href='admission.html'>地域別申込状況</a>にあります。<br>"+
 "区から探す："+wards.map(function(w){return"<a href='index.html?ward="+encodeURIComponent(w)+"'>"+w+"</a>"}).join("。")+"<br>"+
 "出典：各市の公式ページと各施設の公式情報です。尼崎市・明石市の施設一覧は各市オープンデータ、大阪市の拠点一覧等は大阪市公式ページ（出典記載で利用可）をもとにしています。座標は国土地理院住所検索で住所から付けたものです。<br>"+
 ""+
 "登録した地点・生年月・お気に入りはこの端末の中だけに保存されます。住所検索の入力は、検索のためにGoogle／国土地理院へ送信されます。閲覧状況の把握にGoogle Analyticsを利用し、Cookie等で端末を識別します。登録地点・住所入力・生年月は解析に送信しません。距離は直線距離です。最寄駅の徒歩分は、駅から施設までの直線距離を分速80mで割った目安です。駅データは国土数値情報（鉄道データ、国土交通省）を加工して作成。<br>"+
 (function(){var seen=false;try{seen=localStorage.getItem("kosodate-homescreen-hint")==="1"}catch(e){}
   var standalone=window.matchMedia&&window.matchMedia("(display-mode: standalone)").matches;
   return seen||standalone?"":"よく使う場合はブラウザのメニューから「ホーム画面に追加」すると、地点・年齢を覚えたまま開けます。<button type='button' id='homescreen-close'>閉じる</button><br>"})()+
 "版 "+SITE_VERSION+"（2026-12-22更新）<br><a href='navi.html'>預け先の手続きナビ</a>　<a href='guide.html'>目的・年齢・相談の入口（公式ガイド）</a>　<a href='daretsu.html'>こども誰でも通園の一覧</a>　<a href='jidokan.html'>児童館の一覧（神戸市）</a>　<a href='about.html'>出典・更新・誤りについて</a>　<a href='../index.html'>園庭開放マップ（東灘・中央）</a></div>"}
function selectedDate(){
 if(state.when==="today")return BASE;
 if(state.when==="tomorrow")return addDays(BASE,1);
 if(/^date:/.test(state.when))return parseISO(state.when.slice(5));
 return null}
function openPlaceRows(){
 var d=selectedDate();if(!d)return{rows:[],unknown:[]};
 var ks=Object.keys(state.kinds).filter(function(k){return state.kinds[k]});
 if(ks.length&&!ks.some(function(k){return k==="児童館"||k==="子育てひろば"||k==="その他"}))
  return{rows:[],unknown:[]};
 var out=[],unknown=[];
 FAC.forEach(function(f){
  if(!f.hiroba&&!f.jidokan)return;
  if(state.city&&f.city!==state.city)return;
  if(state.ward&&f.ward!==state.ward)return;
  if(state.favOnly&&!favs[f.id])return;
  if(state.q&&normQ(f.name+f.address+f.ward+f.city).indexOf(normQ(state.q))<0)return;
  if(ks.length&&!ks.some(function(k){return f.kinds[k]}))return;
  if(state.age&&f.hiroba&&!hirobaAgeMatch(f,state.age))return;
  if(state.freeOnly){
   var bk=(f.hiroba&&f.hiroba.booking)||"";
   if(!f.jidokan&&!/予約不要|不要です|当日/.test(bk))return}
  var st=openStatus(f,d);
  var dist=home&&f.lat?distM(home,f):null;
  if(state.radius&&home&&(dist==null||dist>+state.radius))return;
  if(st==="open")out.push({f:f,date:d,e:null,kind:"開いている場所",dist:dist,open:true});
  else if(st==="unknown"&&f.jidokan&&f.city==="神戸市")unknown.push(f)});
 out.sort(function(a,b){
  if(state.sort==="dist"&&home)return (a.dist==null?1e12:a.dist)-(b.dist==null?1e12:b.dist);
  var ha=a.f.hiroba?0:1,hb=b.f.hiroba?0:1;if(ha!==hb)return ha-hb;
  return a.f.name<b.f.name?-1:1});
 return{rows:out,unknown:unknown}}
// v72 案6 / v73 日ごと判定: 市の公式ページ（サイト内で出典として使っている公式URL）
// 注記の市は絞り込み市 state.city から引く。申込み・誰でも通園の市 admCity とは別。
var CITY_OFFICIAL={"神戸市":"https://www.city.kobe.lg.jp/a64411/kosodate/chiiki/jidokan/jidoukan/",
 "西宮市":"https://www.nishi.or.jp/kosodate/kosodate/asobiba/kosodateshien.html",
 "芦屋市":"https://www.city.ashiya.lg.jp/kodomo/kosodatec/kosodatec.html",
 "尼崎市":"https://www.city.amagasaki.hyogo.jp/kosodate-kyoiku/service/1001892/047tsudoi_hiroba.html",
 "大阪市":"https://www.city.osaka.lg.jp/kodomo/page/0000002462.html",
 "姫路市":"https://www.city.himeji.lg.jp/kurashi/0000008233.html",
 "宝塚市":"https://www.city.takarazuka.hyogo.jp/1060680/1060698/1061552/1061560/1009372/1009339.html",
 "豊中市":"https://www.city.toyonaka.osaka.jp/kosodate/area_parenting_supp/hoppe/kosodateshien_cord.html",
 "東大阪市":"https://www.city.higashiosaka.lg.jp/kosodate/0000005999.html"};
function thinCityNoteHtml(dates,zero){
 var when=dates?dates.map(function(d){return lab(d)}).join("・"):"この期間";
 return "<div class='none'>"+when+"は、この一覧に載っている行事が"+(zero?"ありません。":"少なく、")+"載っていない行事もあります。" +
  "<a href='"+CITY_OFFICIAL[state.city]+"' target='_blank' rel='noopener'>"+esc(state.city)+"公式ページ</a>もご覧ください。</div>"}
// v73: 今週末は土日合算でなく日ごとに判定する（例: 尼崎12/19は行事あり・12/20は0件）。
// 件数は表示中の一覧（日付確認済み＋定例）の基準で、文言も「この一覧に載っている」と明示する。
function thinCityNotes(rs){
 if(!CITY_OFFICIAL[state.city]||state.when==="facility")return "";
 if(state.when==="week"){
  var total=rs.filter(function(r){return r.e&&!r.undated}).length;
  return total<=2?thinCityNoteHtml(null,total===0):""}
 var dates;
 if(state.when==="weekend"){
  var dow=BASE.getDay();
  dates=dow===0?[BASE]:[addDays(BASE,6-dow),addDays(BASE,7-dow)]}
 else{var sd=selectedDate();if(!sd)return "";dates=[sd]}
 var html="";
 dates.forEach(function(d){
  var n=rs.filter(function(r){return r.e&&!r.undated&&r.date&&iso(r.date)===iso(d)}).length;
  if(n===0)html+=thinCityNoteHtml([d],true);else if(n<=2)html+=thinCityNoteHtml([d],false)});
 return html}
// 行事が0件のときの案内（項目635）。件数は一覧と同じ rows() の条件で数える。
var NY_FROM="2026-12-28",NY_TO="2027-01-04";
var EVENT_KINDS={};FAC.forEach(function(f){f.events.forEach(function(e){EVENT_KINDS[e.kind]=1})});
function guideTarget(){
 var p=state.when==="events"?state.period:state.when,dow=BASE.getDay(),out=[],i,n;
 if(p==="today")return[BASE];
 if(p==="tomorrow")return[addDays(BASE,1)];
 if(p==="weekend")return dow===0?[BASE]:[addDays(BASE,6-dow),addDays(BASE,7-dow)];
 if(/^date:/.test(p))return[parseISO(p.slice(5))];
 n=p==="week"?6:(state.when==="events"&&p==="all")?60:-1;
 for(i=0;i<=n;i++)out.push(addDays(BASE,i));
 return out.length?out:null}
function rowsAs(when,period){
 var w=state.when,p=state.period;state.when=when;state.period=period;
 try{return rows()}finally{state.when=w;state.period=p}}
function nextEventDay(after){
 var days={},last=iso(after),d,keys,i,rr,k;
 FAC.forEach(function(f){f.events.forEach(function(e){(e.dates||[]).forEach(function(x){if(x>last)days[x]=1})})});
 for(d=addDays(after,1);iso(d)<=REGULAR_UNTIL;d=addDays(d,1))days[iso(d)]=1;
 keys=Object.keys(days).sort();
 for(i=0;i<keys.length;i++){k="date:"+keys[i];
  rr=(state.when==="events"?rowsAs("events",k):rowsAs(k,"all")).filter(function(r){return r.e&&!r.undated});
  if(rr.length)return{date:parseISO(keys[i]),n:rr.filter(function(r){return !r.regular}).length,m:rr.filter(function(r){return r.regular}).length}}
 return null}
function emptyGuideHtml(rs){
 var dates=guideTarget();if(!dates)return "";
 var allPeriod=state.when==="events"&&state.period==="all";
 if(rs.some(function(r){return r.e&&(allPeriod||!r.undated)}))return "";
 var ks=Object.keys(state.kinds).filter(function(k){return state.kinds[k]});
 if(ks.length&&!ks.some(function(k){return EVENT_KINDS[k]}))return "";
 var filtered=!!(ks.length||state.age||state.q||state.freeOnly||state.indoorOnly||state.favOnly||state.radius||(state.when==="events"&&eventFilter!=="all"));
 var ny=dates.length<=7&&dates.some(function(d){var k=iso(d);return k>=NY_FROM&&k<=NY_TO});
 var scope=[dates.length>1?"この期間":"この日"];
 if(state.ward)scope.push("この区");else if(state.city)scope.push("この市");
 if(filtered||(!state.city&&!state.ward))scope.push("この条件");
 var lines=[];
 if(ny)lines.push("年末年始はお休みの施設が多くなります。行く前に施設へご確認ください。");
 else if(dates.length===1&&HOL.has(iso(dates[0])))lines.push("この日は祝日のため休館が多くなります。行く前に施設へご確認ください。");
 lines.push(scope.join("・")+"で登録されている行事はありません。");
 var nx=nextEventDay(dates[dates.length-1]);
 var link=function(attr,label){return "<button type='button' "+attr+" style='display:block;background:none;border:0;padding:8px 0;font:inherit;color:inherit;text-decoration:underline;text-align:left;cursor:pointer'>"+label+"</button>"};
 var next;
 if(nx)next="次に登録されている行事がある日："+lab(nx.date)+(nx.n?"　行事"+nx.n+"件":"")+(nx.m?"　曜日定例"+nx.m+"件":"")+
  link("data-guide='date' data-date='"+iso(nx.date)+"'",lab(nx.date)+"を表示する");
 else next="収録しているデータの範囲では、この後に登録されている行事はありません。<br>";
 var a=function(href,label){return "<a href='"+href+"' style='display:block;padding:8px 0'>"+label+"</a>"};
 var go=rowsAs("daretsu","all").length?link("data-guide='daretsu'","こども誰でも通園の施設を見る"):a("daretsu.html","こども誰でも通園の一覧を見る");
 go+=rowsAs("jidokan","all").length?link("data-guide='jidokan'","児童館の一覧を見る"):
  rowsAs("facility","all").length?link("data-guide='facility'","施設の一覧を見る"):a("cities.html","市ごとの入口を見る");
 if(CITY_OFFICIAL[state.city])go+=a(CITY_OFFICIAL[state.city]+"' target='_blank' rel='noopener",esc(state.city)+"公式ページを見る");
 return "<div class='none' id='emptyguide'>"+lines.join("<br>")+"<br>"+next+go+"</div>"}
function bindEmptyGuide(list){
 Array.prototype.forEach.call(list.querySelectorAll("[data-guide]"),function(b){b.addEventListener("click",function(){
  var g=b.getAttribute("data-guide");
  if(g==="daretsu"||g==="jidokan"){var t=document.querySelector("#purpose a[href*='when="+g+"']");if(t)t.click();return}
  clearDetailSelection();setPeriod(g==="date"?"date:"+b.getAttribute("data-date"):"facility");syncPurposeTabs();
  var wd=document.getElementById("whendate");if(wd)wd.value=g==="date"?b.getAttribute("data-date"):"";
  syncDateLabel();ga("when_select",{when:g==="date"?"date":"facility"});render();resetListScroll();fitVisible()})})}
function render(){
 syncUrl();
 var filterEl=document.getElementById("eventfilter");filterEl.hidden=state.when!=="events";
 filterEl.querySelectorAll("button").forEach(function(b){b.setAttribute("aria-pressed",String(b.dataset.eventFilter===eventFilter))});
 var allBtn=document.getElementById("periodall");allBtn.hidden=!isPurposeTab();allBtn.setAttribute("aria-pressed",String(isPurposeTab()&&state.period==="all"));
 var rs=rows();
 var whenLabel=state.when==="today"?lab(BASE):state.when==="tomorrow"?lab(addDays(BASE,1)):
  state.when==="week"?"7日以内（"+lab(BASE)+"〜"+lab(addDays(BASE,6))+"）":state.when==="weekend"?(function(){var dow=BASE.getDay();return dow===0?"今週末 "+lab(BASE):"今週末 "+lab(addDays(BASE,6-dow))+"・"+lab(addDays(BASE,7-dow))})():
  state.when==="facility"?"施設を探す":state.when==="jidokan"?"児童館":state.when==="events"?"イベント（60日分すべて）":state.when==="daretsu"?"こども誰でも通園":state.when==="byouji"?"病児・病後児保育":
  lab(parseISO(state.when.slice(5)));
 if(isPurposeTab()&&state.period!=="all"){
  var period=state.period, periodLabel=period==="today"?"今日 "+lab(BASE):period==="tomorrow"?"明日 "+lab(addDays(BASE,1)):period==="weekend"?(function(){var dow=BASE.getDay();return dow===0?"今週末 "+lab(BASE):"今週末 "+lab(addDays(BASE,6-dow))+"・"+lab(addDays(BASE,7-dow))})():lab(parseISO(period.slice(5)));
  whenLabel=(state.when==="events"?"イベント":state.when==="jidokan"?"児童館":state.when==="daretsu"?"こども誰でも通園":"病児・病後児保育")+"："+periodLabel;
 }
 if(FACILITY_CITIES.indexOf(state.city)>=0&&!isPurposeTab())whenLabel=state.city+"の子育て施設";
 var ended=rs.filter(function(r){return r.ts==="ended"&&!r.regular}).length;
 // v26項目6: 見出しの行事件数・予約不要は日付確認済みだけ。曜日定例は別に数える
 var confRows=rs.filter(function(r){return r.e&&!r.regular&&!r.undated});
 var regRows=rs.filter(function(r){return r.e&&r.regular});
 var evN=confRows.length,facN=Object.keys(rs.reduce(function(a,r){a[r.f.id]=1;return a},{})).length;
 var freeN=confRows.filter(function(r){return bookingClass(r.e)==="free"&&r.ts!=="ended"}).length;
 var openInfo=openPlaceRows(),openRows=state.when==="events"?[]:openInfo.rows;
 var openExpanded=state.openExpanded!=null?state.openExpanded:(evN===0&&state.when!=="facility");
 document.getElementById("sheettitle").textContent=whenLabel+
  (state.city&&FACILITY_CITIES.indexOf(state.city)<0?"　"+state.city:"")+
  (home&&state.sort==="dist"?"　近い順":"");
 var hasRegular=regRows.length>0;
 var subParts=[];
 if(state.when==="facility"||state.when==="jidokan"||state.when==="daretsu"||state.when==="byouji")subParts.push("施設"+facN+"件");
 else if(state.when==="events"||evN)subParts.push("行事"+evN+"件・予約不要"+freeN+"件"+(regRows.length?"・曜日定例"+regRows.length+"件":""));
 else if(openRows.length)subParts.push("開いている場所"+openRows.length+"件");
 if(isPurposeTab()&&state.when!=="events"&&state.period!=="all")subParts.push("収録した行事がある施設のみ。開館・利用可能日や空き状況は施設に確認してください");
 if(ended)subParts.push("本日終了"+ended+"件");
 if(home)subParts.push("「"+(home.name||"自宅")+"」から"+(state.sort==="dist"?"近い順":"時間順")+"（距離は直線）");
 if(FACILITY_CITIES.indexOf(state.city)>=0)subParts.push("行事は公式に日付が確認できた分だけ載せています（載っていない＝行事が無い、ではありません）");
  if(hasRegular)subParts.push(state.sort==="dist"&&home?"曜日定例も距離順に表示します。その日に行われるかは施設にご確認ください":"曜日で繰り返す行事は下段です");
 if(openRows.length&&state.when!=="facility"){
  // v76: 他市は開館曜日・時間の未収録施設が多く、開館判定できる施設だけの数だと明記する
  // （「今日開いている所が3か所だけ」と読ませない）。神戸市選択時は従来どおり。
  if(state.city&&state.city!=="神戸市")subParts.push("開館中"+openRows.length+
   "か所（開館日を収録している施設のみ。"+state.city+"の多くは開館日が未収録です）");
  else if(!state.city)subParts.push("開館中"+openRows.length+"か所（開館日が分かる施設のみ）");
  else subParts.push("開館中"+openRows.length+"か所")}
  if(/^date:/.test(state.when)&&state.kinds["誰でも通園"])subParts.push("誰でも通園は実施施設を表示しています（その日の空きは施設へお問い合わせください）");
 if(/^date:/.test(state.when)&&state.kinds["園庭開放"])subParts.push("園庭開放は、その日に実施する園だけを表示しています");
 document.getElementById("sheetsub").textContent=subParts.join("。");
 var banner=document.getElementById("banner");
 banner.style.color=(eveningDefault&&state.when==="tomorrow")?"#515154":"";
 banner.textContent=iso(BASE)>REGULAR_UNTIL?"定例の日程は古くなっている場合があります。公式ページで最新をご確認ください。":
  mapFailed?"地図を読み込めませんでした。一覧から探せます。行をタップすると詳細が開きます。":
  eveningDefault&&state.when==="tomorrow"?"17時を過ぎたため、明日の予定を表示しています（「今日」で本日分に戻れます）。":"";
 var list=document.getElementById("list");
 var guide=emptyGuideHtml(rs);
 if(!rs.length&&!(openRows.length&&state.when!=="facility")){
  var extra="";
  var sd=selectedDate();if(!guide&&sd&&HOL.has(iso(sd)))extra+="<br>この日は祝日・年末年始のため休館が多くなります。行く前に施設へご確認ください。";
  if(state.ward)extra+="<br>"+esc(state.ward)+"の行事はまだ載せていないものもあります。園・誰でも通園・児童館・子育てひろばの施設は地図・一覧で探せます。";
   if(state.q&&state.when==="today")extra+="<br>「"+esc(state.q)+"」は今日の行事にはありません。「施設を探す」で施設名から探せる場合があります。";
  if(state.when!=="daretsu"&&FACILITY_CITIES.indexOf(state.city)>=0&&(state.freeOnly||state.indoorOnly||state.age))extra+="<br>"+esc(state.city)+"の施設は、予約不要・室内・年齢の条件では絞れません（公式一覧にその情報がないため）。条件を消すと表示されます。";
  // v74: 空結果でも日ごとの0件注記を出す。今週末は selectedDate() が null のため、
  // 汎用の0件文では土日どちらの日付も付かなかった。thinCityNotes(rs) に任せると
  // 両日0件でも土日それぞれの日付付き0件文と市公式導線が出る（単日・7日以内も同じ経路）。
  list.innerHTML=guide?guide+(extra?"<div class='none'>"+extra.replace(/^<br>/,"")+"</div>":"")+footHtml():"<div class='none'>条件に合うものがありません。日付を変えるか「施設を探す」に切り替えるか、絞り込みの「条件をすべて消す」を押してみてください。"+extra+"</div>"+dareNoAgeNote()+thinCityNotes(rs)+footHtml();
 }else{
  var endedShown=false,regularShown=false,openShown=false,farShown=false;
  // 表示順: 日付確認済み行事 → 開いている場所 → 曜日定例（施設行・日付未確定は末尾側の元の順）
  var items=[];
  if(state.sort==="dist"&&home){
   // 近い順では定例・開いている場所も分けず、距離順のまま出す
   var merged=rs.slice();
   if(state.when!=="facility")openRows.forEach(function(r){merged.push(r)});
   merged.sort(function(a,b){return (a.dist==null?1e12:a.dist)-(b.dist==null?1e12:b.dist)});
   merged.forEach(function(r){items.push({r:r})});
  }else{
  rs.forEach(function(r){if(!r.regular)items.push({r:r})});
  if(openRows.length&&state.when!=="facility"){
   var oi=items.length;
   // 開いている場所は、日付確認済み行事の直後・施設行や定例の前に入れる
   var insertAt=items.length;
   for(var ii=0;ii<items.length;ii++){if(!items[ii].r.e){insertAt=ii;break}}
   var openItems=[{head:"open"}];
   if(openExpanded)openRows.forEach(function(r){openItems.push({r:r})});
   items=items.slice(0,insertAt).concat(openItems).concat(items.slice(insertAt))}
  rs.forEach(function(r){if(r.regular)items.push({r:r})});
  }
  var _locHint=home?"":"<div class='lochint'><button type='button' id='listlocbtn'>住所を登録すると近い順になります</button></div>";
  var _thin=guide?"":thinCityNotes(rs);
  list.innerHTML=dareNoAgeNote()+guide+_thin+_locHint+items.slice(0,state.limit||60).map(function(it,i){
   if(it.head==="open"){
    var dlab=selectedDate()?lab(selectedDate()):"";
    return "<div class='sechead'><button type='button' id='opentoggle' aria-expanded='"+openExpanded+"'>"+
     dlab+"に開いている場所 "+openRows.length+"件（開館曜日から判定）"+(openExpanded?"　閉じる":"　開く")+"</button>"+
     (openInfo.unknown.length?"<div class='secnote'>"+openInfo.unknown.map(function(f){return esc(f.name)}).join("・")+
      "は開館日時が異なると公式案内にあるため、件数に入れていません（詳しくは分かりません）。</div>":"")+"</div>"}
   var r=it.r;
   var divider="";
   if(r.regular&&!regularShown&&!(state.sort==="dist"&&home)){regularShown=true;
    var rd=r.date?WD[r.date.getDay()]:"";
    divider="<div class='sechead'>毎週"+(rd?rd+"曜":"")+"の行事 "+regRows.length+"件"+
     "<div class='secnote'>曜日で繰り返す定例情報です。その日に行われるかは施設へご確認ください。</div></div>"}
   else if(r.ts==="ended"&&!r.regular&&!endedShown&&!(state.sort==="dist"&&home)){endedShown=true;divider="<div class='endedhead'>本日終了した行事</div>"}
   var tmHtml,timeMeta="",rawTime=false,closureLab="";
   if(r.e&&r.undated)tmHtml="<span class='tmdate'>日付未確定</span>";
   else if(r.e){
    var pt2=parseTime(r.e.time),rt2=resolveTime(r.e,r.date||BASE);
    var dateTxt=(r.date&&iso(r.date)!==iso(BASE))?lab(r.date):"";
    var dateHtml=dateTxt?"<span class='tmdate'>"+dateTxt+"</span>":"";
    if(pt2.complex&&r.e.time&&/\d{1,2}:\d{2}/.test(r.e.time)){
     // 曜日・年齢・対象などで分かれる複合表記は、判定行に原文を出して潰さない
     var _lab=String(r.e.time).replace(/\d{1,2}:\d{2}/g,"").replace(/[\s　–\-〜~～／\/・、,]/g,"");
     if(_lab.length>=2)rawTime=true;
    }
    if(rt2.closure&&!/閉館|閉室|休み/.test(r.e.time||""))
     closureLab=fmtMin(rt2.closure.start)+"–"+fmtMin(rt2.closure.end)+"閉館";
    if(rt2.known&&rt2.sessions&&rt2.sessions.length){
     // 対象日に解決した回を表示（平日/土日祝・閉館で分かれた回も含む）
     if(rt2.sessions.length>1){
      tmHtml=dateHtml+rt2.sessions.map(function(s,i){
       return "<span class='tmsess"+(i?" next":"")+"'>"+(s.start==null?"〜"+fmtMin(s.end):fmtMin(s.start))+"</span>"+
        (s.start!=null&&s.end!=null&&!s.startOnly?"<span class='tmend'>〜"+fmtMin(s.end)+"</span>":"")}).join("");
     }else{
      var s2=rt2.sessions[0];
      tmHtml=dateHtml+(s2.start==null?"<span class='tmstart'>〜"+fmtMin(s2.end)+"</span>"
       :"<span class='tmstart'>"+fmtMin(s2.start)+"</span>"+
        (s2.end!=null&&!s2.startOnly?"<span class='tmend'>〜"+fmtMin(s2.end)+"</span>":""));
     }
     timeMeta=(dateTxt?dateTxt+" ":"")+sessionsLabel(rt2);
    }else{
     // 判定できない複合時刻は開始時刻を断定表示せず、原文を判定行に出す
     tmHtml=dateHtml+"<span class='tmstart'>"+(/\d{1,2}:\d{2}/.test(r.e.time||"")?"—":esc(r.e.time||""))+"</span>";
     if(r.e.time&&/\d{1,2}:\d{2}/.test(r.e.time))rawTime=true;
     timeMeta=(dateTxt?dateTxt+" ":"")+(rawTime?r.e.time:"");
    }
   }else tmHtml="<span class='tmdate'>"+esc(r.kind)+"</span>";
   var title=r.e?(r.e.title===r.kind?esc(r.f.name):esc(r.e.title)):esc(r.f.name);
   var far=!!(home&&state.sort==="dist"&&r.dist!=null&&r.dist>2000);
   if(far&&!farShown&&!r.regular&&r.ts!=="ended"){farShown=true;
    divider+="<div class='farhead'>少し遠い（2kmより先）</div>"}
   var leftHtml,judgeHtml=judgeLine(r);
   if(closureLab)judgeHtml="<span class='j evtime raw'>"+esc(closureLab)+"</span>"+
    (judgeHtml?"<span class='jsep'>・</span>"+judgeHtml:"");
   if(home&&r.dist!=null){
    var dt=distText(r.dist),dnum=dt.replace(/(m|km)$/,""),dunit=dt.slice(dnum.length);
    leftHtml="<span class='tm distcol'><span class='distnum'>"+dnum+"<small>"+dunit+"</small></span>"+
     "<span class='distwalk'>直線</span></span>";
    if(timeMeta)judgeHtml="<span class='j evtime"+(rawTime?" raw":"")+"'>"+esc(timeMeta)+"</span>"+
     (judgeHtml?"<span class='jsep'>・</span>"+judgeHtml:"");
   }else{leftHtml="<span class='tm'>"+tmHtml+"</span>";
    if(rawTime)judgeHtml="<span class='j evtime raw'>"+esc(r.e.time)+"</span>"+
     (judgeHtml?"<span class='jsep'>・</span>"+judgeHtml:"")}
   return divider+"<div class='evrow"+(r.ts==="ended"?" ended":"")+(far?" far":"")+(state.facility===r.f.id?" selected":"")+"' role='button' tabindex='0' data-i='"+i+"' data-fid='"+esc(r.f.id)+"'>"+
    leftHtml+"<div class='evmain'><span class='evtitle'>"+title+"</span>"+
    "<span class='judge'>"+judgeHtml+"</span>"+
    (stationLabel(r.f)?"<span class='station'>"+esc(stationLabel(r.f))+"</span>"
     :r.f.address?"<span class='station'>"+esc(r.f.address)+"</span>":"")+"</div></div>"}).join("")+
   (items.length>(state.limit||60)?"<div class='none'><button class='chip' id='morebtn'>もっと見る（残り"+(items.length-(state.limit||60))+"件）</button></div>":"")+footHtml()}
 Array.prototype.forEach.call(list.querySelectorAll(".evrow"),function(el){
  function go(){var it=items[+el.dataset.i];if(!it||!it.r)return;var r=it.r;openFacility(r.f,r.e?r:null)}
  el.addEventListener("click",go);
  el.addEventListener("keydown",function(ev){if(ev.key==="Enter"||ev.key===" "){ev.preventDefault();go()}})});
  bindFav(list);
  var _llb=document.getElementById("listlocbtn");
  if(_llb)_llb.addEventListener("click",function(){openHomebar();
   var hb=document.getElementById("homebar");if(hb)hb.scrollIntoView({block:"start",behavior:"smooth"});
   var a=document.getElementById("addr");if(a)setTimeout(function(){a.focus()},350)});
  var _hsb=document.getElementById("homescreen-close");
  if(_hsb)_hsb.addEventListener("click",function(){
   try{localStorage.setItem("kosodate-homescreen-hint","1")}catch(e){}render()});
 bindEmptyGuide(list);
 var ot=document.getElementById("opentoggle");
 if(ot)ot.addEventListener("click",function(){state.openExpanded=!openExpanded;render()});
 var mb=document.getElementById("morebtn");if(mb)mb.addEventListener("click",function(){state.limit=(state.limit||60)+150;render()});
 var vis={},eventVis={},liveVis={},openVis={},rowOrder={};rs.forEach(function(r,i){vis[r.f.id]=1;
  if(rowOrder[r.f.id]==null)rowOrder[r.f.id]=i;
  if(r.e&&!r.regular&&!r.undated){eventVis[r.f.id]=1;if(r.ts!=="ended")liveVis[r.f.id]=1}});
 openRows.forEach(function(r){openVis[r.f.id]=1;vis[r.f.id]=1});
 refreshMarkers(vis,eventVis,liveVis,rowOrder,openVis);
 var fsum=document.querySelector("#filterbox>summary");
 if(fsum){var fc=Object.keys(state.kinds).filter(function(k){return state.kinds[k]}).length+(state.freeOnly?1:0)+(state.indoorOnly?1:0)+(state.favOnly?1:0)+(state.ward?1:0)+(state.city?1:0)+(state.age?1:0)+(state.q?1:0);
  fsum.textContent="絞り込み"+(fc?"（"+fc+"）":"")}
 document.getElementById("sortbtn").textContent="並び："+(state.sort==="dist"?"近い順":"時間順");
 document.getElementById("homebtn").textContent=home?((home.name||"自宅")+"から近い順"):"近い順にする";
 document.getElementById("freeonly").setAttribute("aria-pressed",state.freeOnly);
 document.getElementById("indooronly").setAttribute("aria-pressed",state.indoorOnly);
 document.getElementById("favonly").setAttribute("aria-pressed",state.favOnly);
 Array.prototype.forEach.call(document.querySelectorAll("#whenchips .chip[data-v]"),function(x){
  x.setAttribute("aria-pressed",x.id==="periodall"?isPurposeTab()&&state.period==="all":x.dataset.v===selectedPeriod())});
 Array.prototype.forEach.call(document.querySelectorAll("#kindchips .chip[data-v]"),function(x){
  x.setAttribute("aria-pressed",!!state.kinds[x.dataset.v])});
 renderLocline();renderPlaces();renderWeek();renderSeason();syncDateLabel();
}
// 週ストリップ（14日）
function renderWeek(){
 var el=document.getElementById("weekstrip");if(!el)return;
 var h="<span class='wlab'>日付</span>";
 for(var i=0;i<14;i++){var d=addDays(BASE,i),k="date:"+iso(d);
  h+="<button class='chip daychip"+(d.getDay()===0?" sun":d.getDay()===6?" sat":"")+"' data-v='"+k+"' aria-pressed='"+(selectedPeriod()===k||(i===0&&selectedPeriod()==="today")||(i===1&&selectedPeriod()==="tomorrow"))+"'>"+
   lab(d)+"</button>"}
 el.innerHTML=h;
 Array.prototype.forEach.call(el.querySelectorAll(".daychip"),function(b){
  b.addEventListener("click",function(){clearDetailSelection();setPeriod(b.dataset.v);ga("when_select",{when:"date"});render();resetListScroll();fitVisible()})})}
function renderSeason(){
 var el=document.getElementById("admission-season");if(!el)return;
 var k=iso(BASE),city=admCity(),msg="";
 // 2027年4月入園 2次の期限（各市公式、2026-12-19収録の cities-admission.json で確認）。
 // 神戸 2次2026-12-01〜2027-02-10／西宮 第2次〜2027-01-29 17時／
 // 芦屋 二次募集締切2027-01-08／尼崎 2次2026-11-16〜2027-02-03必着（郵送のみ）／
 // 大阪 2次調整 受付2027-01-08〜02-05。期間を過ぎたら自動で引く。
 var SEASON={
  "神戸市":{from:"2026-12-01",to:"2027-02-10",msg:"神戸市 2027年4月入園2次は2月10日まで ›"},
  "西宮市":{from:"2026-12-01",to:"2027-01-29",msg:"西宮市 2027年4月入園第2次は1月29日17時まで ›"},
  "芦屋市":{from:"2026-12-01",to:"2027-01-08",msg:"芦屋市 2027年4月入所二次募集は1月8日まで ›"},
  "尼崎市":{from:"2026-11-16",to:"2027-02-03",msg:"尼崎市 2027年4月入所2次は2月3日必着・郵送のみ ›"},
  "大阪市":{from:"2026-12-01",to:"2027-02-05",msg:"大阪市 2027年4月入所2次調整は1月8日〜2月5日 ›"}};
 var sd=SEASON[city];
 if(sd&&k>=sd.from&&k<=sd.to)msg=sd.msg;
 if(!msg){el.hidden=true;el.innerHTML="";return}
 el.hidden=false;
 el.innerHTML="<a href='admission.html?adm="+encodeURIComponent(city)+"'>"+msg+"</a>"}
function renderLocline(){
 var el=document.getElementById("locline");if(!el)return;
 var placeCity=cityOfPlace(home);
 var admSel="<label class='admsel'>申込み・誰でも通園 <select id='admcity' aria-label='申込み・こども誰でも通園を表示する市'>"+
  ADM_CITIES.map(function(c){return "<option value='"+c+"'"+(c===admCity()?" selected":"")+">"+c+"</option>"}).join("")+
  "</select></label>"+
  (placeCity&&placeCity!==admCity()?" <button type='button' id='admreset'>登録した地点の市（"+esc(placeCity)+"）に戻す</button>":"");
 if(home)el.innerHTML="登録した地点　<b>"+esc(home.name||"自宅")+"</b>　<button type='button' id='locchange'>変更</button>"+
  (state.sort==="dist"?"<span class='locnote'>直線の目安</span>":"<span class='locnote'>時間順です</span>")+"　"+admSel;
 else el.innerHTML=admSel;
 var b=document.getElementById("locchange");
 if(b)b.addEventListener("click",function(){openHomebar();
  var hb=document.getElementById("homebar");if(hb)hb.scrollIntoView({block:"start",behavior:"smooth"});
  var a=document.getElementById("addr");if(a)setTimeout(function(){a.focus()},350)});
 var s=document.getElementById("admcity");
 if(s)s.addEventListener("change",function(){setAdmCity(s.value);render()});
 var rs=document.getElementById("admreset");
 if(rs)rs.addEventListener("click",function(){setAdmCity("");render()});
 var admLink=document.getElementById("admtablink");
 if(admLink)admLink.href="admission.html?adm="+encodeURIComponent(admCity());
}
function renderPlaces(){
 var el=document.getElementById("places");if(!el)return;
 el.innerHTML=places.map(function(p,i){
  return "<span class='placewrap'><button class='chip' data-place='"+i+"' aria-pressed='"+(home===p)+"'>"+esc(p.name||"自宅")+"</button>"+
  "<button class='placedel' data-placedel='"+i+"' aria-label='"+esc(p.name||"自宅")+"を消す'>×</button></span>"}).join("");
 Array.prototype.forEach.call(el.querySelectorAll("[data-placedel]"),function(b){
  b.addEventListener("click",function(){var gone=places.splice(+b.dataset.placedel,1)[0];
   if(home===gone)home=places[0]||null;setAdmCity("");savePlaces();if(!home)state.sort="time";
   drawHome();render();msg("「"+(gone.name||"自宅")+"」を消しました。")})});
 Array.prototype.forEach.call(el.querySelectorAll("[data-place]"),function(b){
  b.addEventListener("click",function(){home=places[+b.dataset.place];state.sort="dist";setAdmCity("");savePlaces();drawHome();render();
   if(MAP)MAP.panTo({lat:home.lat,lng:home.lng})})})}

// ---- 操作 ----
function bindChips(id,fn){Array.prototype.forEach.call(document.querySelectorAll("#"+id+" .chip[data-v]"),function(b){
 b.addEventListener("click",function(){fn(b)})})}
function syncDateLabel(){var wd=document.getElementById("whendate"),lb=document.getElementById("whendatelabel");if(!wd||!lb)return;var sel=/^date:/.test(selectedPeriod())?selectedPeriod().slice(5):"";var d=sel?parseISO(sel):null;if(d&&isNaN(d.getTime())){sel="";d=null}if(wd.value!==sel)wd.value=sel;lb.textContent=d?(d.getMonth()+1)+"/"+d.getDate()+"（"+WD[d.getDay()]+"）":"日付";var chip=wd.closest(".datechip");if(chip)chip.classList.toggle("on",!!sel)}
function syncTopBottom(){var top=document.getElementById("top");if(!top)return;document.documentElement.style.setProperty("--topbottom",Math.ceil(top.getBoundingClientRect().bottom)+"px")}
(function(){syncTopBottom();window.addEventListener("resize",syncTopBottom);window.addEventListener("orientationchange",syncTopBottom);if(window.ResizeObserver){var top=document.getElementById("top");if(top)new ResizeObserver(syncTopBottom).observe(top)}})();
function clearDetailSelection(){state.facility="";state.shareDate="";state.shareEvent="";var p=document.getElementById("detailpanel");if(p)p.hidden=true;document.getElementById("sheet").classList.remove("hasdetail")}
function resetListScroll(){var l=document.getElementById("list");if(l)l.scrollTop=0}

function syncPurposeTabs(){Array.prototype.forEach.call(document.querySelectorAll("#purpose a[href*='when=']"),function(a){var m=/[?&]when=([^&]+)/.exec(a.getAttribute("href")||"");var on=!!(m&&m[1]===state.when);a.classList.toggle("on",on);if(on)a.setAttribute("aria-current","page");else a.removeAttribute("aria-current")})}
(function(){Array.prototype.forEach.call(document.querySelectorAll("#purpose a[href*='when=']"),function(a){a.addEventListener("click",function(ev){var m=/[?&]when=([^&]+)/.exec(a.getAttribute("href")||"");if(!m)return;ev.preventDefault();clearDetailSelection();state.when=m[1];state.period="all";state.limit=60;var wd=document.getElementById("whendate");if(wd)wd.value="";syncDateLabel();syncPurposeTabs();ga("when_select",{when:state.when});render();resetListScroll();fitVisible()})});syncPurposeTabs()})();
document.getElementById("eventfilter").addEventListener("click",function(e){var b=e.target.closest("button[data-event-filter]");if(!b)return;clearDetailSelection();eventFilter=b.dataset.eventFilter;state.limit=60;render();resetListScroll();fitVisible()});
bindChips("whenchips",function(b){clearDetailSelection();setPeriod(b.dataset.v);syncPurposeTabs();var wd=document.getElementById("whendate");if(wd)wd.value="";syncDateLabel();ga("when_select",{when:state.when});render();resetListScroll();fitVisible()});
(function(){var wd=document.getElementById("whendate");if(!wd)return;wd.min=iso(BASE);
 if(/^date:/.test(selectedPeriod()))wd.value=selectedPeriod().slice(5);syncDateLabel();
 var chip=wd.closest(".datechip");if(chip)chip.addEventListener("click",function(ev){ev.preventDefault();if(wd.showPicker)try{wd.showPicker();return}catch(e){}wd.focus();wd.click()});
 wd.addEventListener("change",function(){if(!wd.value)return;clearDetailSelection();setPeriod("date:"+wd.value);
  Array.prototype.forEach.call(document.querySelectorAll("#whenchips .chip[data-v]"),function(x){x.setAttribute("aria-pressed","false")});
  syncDateLabel();ga("when_select",{when:"date"});render();resetListScroll();fitVisible()})})();
bindChips("kindchips",function(b){var k=b.dataset.v;state.kinds[k]=!state.kinds[k];render()});
var wardSel=document.getElementById("f-ward"),ageSel=document.getElementById("f-age"),qIn=document.getElementById("q"),radSel=document.getElementById("radius"),citySel=document.getElementById("f-city");
// v75: 区の選択肢は市に連動する（神戸9区・大阪24区。他市は区なし）
var WARDS={"神戸市":["東灘区","灘区","中央区","兵庫区","北区","長田区","須磨区","垂水区","西区"],
 "大阪市":["北区","都島区","福島区","此花区","中央区","西区","港区","大正区","天王寺区","浪速区","西淀川区","淀川区","東淀川区","東成区","生野区","旭区","城東区","鶴見区","阿倍野区","住之江区","住吉区","東住吉区","平野区","西成区"]};
function syncWardOptions(){
 var city=WARDS[state.city]?state.city:(!state.city&&state.ward?"神戸市":"");
 var list=WARDS[city]||[];
 var lab=document.getElementById("f-ward-label");
 if(lab)lab.textContent=city?("区（"+city+"）"):"区";
 wardSel.innerHTML="<option value=''>すべての区</option>"+list.map(function(w){
  return "<option value='"+w+"'>"+w+"</option>"}).join("");
 wardSel.disabled=!list.length;
 if(state.ward&&list.indexOf(state.ward)<0)state.ward="";
 wardSel.value=state.ward}
syncWardOptions();
ageSel.value=state.age;qIn.value=state.q;if(radSel)radSel.value=state.radius;if(citySel)citySel.value=state.city;
if(citySel)citySel.addEventListener("change",function(e){state.city=e.target.value;state.cityTouched=true;
 // 絞り込み市を変えたら申込み・誰でも通園の市も連動させる（園が理由なく消えないように）
 if(ADM_CITIES.indexOf(state.city)>=0)setAdmCity(state.city);
 if(!WARDS[state.city])state.ward="";
 syncWardOptions();
 if(FACILITY_CITIES.indexOf(state.city)>=0&&!isPurposeTab())state.when="facility";
 render();fitVisible()});
wardSel.addEventListener("change",function(e){state.ward=e.target.value;
 if(state.ward&&!state.city){state.city="神戸市";if(citySel)citySel.value="神戸市"}
 if(state.ward&&ADM_CITIES.indexOf(state.city)>=0)setAdmCity(state.city);
 render();fitVisible()});
ageSel.addEventListener("change",function(e){state.age=e.target.value;render()});
// 検索で地名・施設名を入れたら、その場所へ地図を寄せる（2026-12-18 本人指示）
function zoomToSearch(){
 if(!MAP)return;
 if(!state.q){fitVisible();return}
 var nq=normQ(state.q),hits=FAC.filter(function(f){if(!f.lat)return false;
  // 区名が完全に入力されたときは区で絞る（「灘区」で東灘区が当たらないように）
  if(/区$/.test(state.q)&&FAC.some(function(x){return x.ward===state.q}))
   return f.ward===state.q&&(!state.city||f.city===state.city);
  return normQ(f.name+f.address+f.ward+f.city).indexOf(nq)>=0});
 // 「北区」「中央区」等は神戸・大阪の両方にある。市未指定なら申込み・誰でも通園の市に寄せる
 if(/区$/.test(state.q)&&hits.length&&!state.city){
  var _pref=hits.filter(function(f){return f.city===admCity()});
  if(_pref.length)hits=_pref}
 document.body.dataset.searchHits=hits.length;
 if(!hits.length)return; // 該当なしは地図を動かさない（一覧に無い旨が出る）
 var wide=window.innerWidth>=900,topH=(document.getElementById("top")||{}).offsetHeight||132;
 var pad=wide?{top:topH+20,bottom:40,left:30,right:440}:{top:topH+16,bottom:140,left:24,right:24};
 if(hits.length===1){MAP.panTo({lat:hits[0].lat,lng:hits[0].lng});MAP.setZoom(16);return}
 // 該当が遠く離れた複数地域にまたがる場合（例：「元町」「北区」）は、
 // 全部を収める広域表示にせず、該当件数が最も多い地域に寄せる。
 // 寄せ先の市は、絞り込み市→申込み・誰でも通園の市の順で優先する
 // （神戸固定の優先はしない）。一覧表示は全該当のまま変えない。
 var R=3000,focus=hits;
 function distM(a,c){var dy=(a.lat-c.lat)*111320,dx=(a.lng-c.lng)*111320*Math.cos(a.lat*Math.PI/180);return Math.sqrt(dx*dx+dy*dy)}
 var best=null,la0=99,la1=-99,ln0=999,ln1=-999;
 hits.forEach(function(a){la0=Math.min(la0,a.lat);la1=Math.max(la1,a.lat);ln0=Math.min(ln0,a.lng);ln1=Math.max(ln1,a.lng)});
 var span=distM({lat:la0,lng:ln0},{lat:la1,lng:ln1});
 var prefCity=state.city||admCity();
 var pool=hits.some(function(f){return f.city===prefCity})?hits.filter(function(f){return f.city===prefCity}):hits;
 if(span>8000)pool.forEach(function(seed){
  var grp=pool.filter(function(f){return distM(seed,f)<=R});
  var pref=grp.filter(function(f){return f.city===prefCity}).length;
  if(!best||grp.length>best.grp.length||(grp.length===best.grp.length&&pref>best.pref))best={grp:grp,pref:pref}});
 if(best&&best.grp.length<hits.length)focus=best.grp;
 document.body.dataset.searchFocus=focus.length;
 document.body.dataset.searchCenter=(focus.reduce(function(s,f){return s+f.lat},0)/focus.length).toFixed(5)+","+(focus.reduce(function(s,f){return s+f.lng},0)/focus.length).toFixed(5);
 if(focus.length===1){MAP.panTo({lat:focus[0].lat,lng:focus[0].lng});MAP.setZoom(16);return}
 var b=new google.maps.LatLngBounds();focus.forEach(function(f){b.extend({lat:f.lat,lng:f.lng})});
 MAP.fitBounds(b,pad);
 setTimeout(function(){if(MAP&&MAP.getZoom()>15)MAP.setZoom(15)},350)}
var qTimer=null;qIn.addEventListener("input",function(e){state.q=e.target.value.trim();clearTimeout(qTimer);qTimer=setTimeout(function(){render();zoomToSearch()},250)});
if(radSel)radSel.addEventListener("change",function(e){state.radius=e.target.value;drawHome();render()});
document.getElementById("freeonly").addEventListener("click",function(){state.freeOnly=!state.freeOnly;render()});
document.getElementById("indooronly").addEventListener("click",function(){state.indoorOnly=!state.indoorOnly;render()});
(function(){var fb=document.getElementById("fontbtn");function applyFont(on){document.body.classList.toggle("largefont",on);fb.setAttribute("aria-pressed",on);fb.textContent=on?"文字を戻す":"文字を大きく"}var saved=false;try{saved=localStorage.getItem("kosodate-largefont")==="1"}catch(e){}applyFont(saved);fb.addEventListener("click",function(){var on=!document.body.classList.contains("largefont");applyFont(on);try{localStorage.setItem("kosodate-largefont",on?"1":"0")}catch(e){}})})();
document.getElementById("favonly").addEventListener("click",function(){state.favOnly=!state.favOnly;render()});
document.getElementById("filterdone").addEventListener("click",function(){
 var fb=document.getElementById("filterbox");if(fb)fb.open=false;
 if(window.innerWidth<900)setSheet("mid");else document.getElementById("sheet").scrollIntoView({block:"nearest"})});
document.getElementById("clearbtn").addEventListener("click",function(){
 state.kinds={};state.freeOnly=false;state.indoorOnly=false;state.favOnly=false;
 state.ward="";state.city="";state.age="";state.q="";state.radius="";
 ageSel.value="";qIn.value="";if(radSel)radSel.value="";if(citySel)citySel.value="";syncWardOptions();
 render()});
document.getElementById("sharebtn").addEventListener("click",function(){
 var p=new URLSearchParams();if(state.when!=="today")p.set("when",state.when);if(isPurposeTab()&&state.period!=="all")p.set("period",state.period);if(state.when==="events"&&eventFilter!=="all")p.set("eventType",eventFilter);
 if(state.city)p.set("city",state.city);if(state.ward)p.set("ward",state.ward);
 if(state.age)p.set("age",state.age);if(state.q)p.set("q",state.q);
 var _ks=Object.keys(state.kinds).filter(function(k){return state.kinds[k]});
 if(_ks.length)p.set("kind",_ks.join(","));
 if(state.freeOnly)p.set("free","1");if(state.indoorOnly)p.set("indoor","1");
 if(state.favOnly)p.set("fav","1");if(state.radius)p.set("radius",state.radius);
 p.set("adm",admCity());
 var url=location.origin+location.pathname+(p.toString()?"?"+p:"");
 if(navigator.share)navigator.share({title:document.title,url:url}).catch(function(){});
 else if(navigator.clipboard)navigator.clipboard.writeText(url).then(function(){msg("リンクをコピーしました。LINEなどで送れます。")});
 ga("share",{kind:"list"})});
// v15 スマホ優先シート3段階（ピーク128px／ハーフ46%／フル88%）。
// 初期はピークで地図を約7割見せ、一覧は引き上げたときだけ出す。
function sheetMode(){var s=document.getElementById("sheet");
 return s.classList.contains("expanded")?"full":s.classList.contains("mid")?"mid":"peek"}
function setSheet(mode){var s=document.getElementById("sheet"),b=document.getElementById("sheetexpand");
 s.style.height="";s.classList.toggle("mid",mode==="mid");s.classList.toggle("expanded",mode==="full");
 if(b){b.setAttribute("aria-pressed",mode!=="peek");
  b.textContent=mode==="full"?"地図 ›":mode==="mid"?"もっと ›":"一覧 ›"}}
var _si=document.getElementById("sheetinfo");
if(_si)_si.addEventListener("click",function(){
 var sh=document.getElementById("sheet"),on=sh.classList.toggle("showsub");
 _si.setAttribute("aria-expanded",on)});
document.getElementById("sheetexpand").addEventListener("click",function(){
 var m=sheetMode();setSheet(m==="peek"?"mid":m==="mid"?"full":"peek")});
(function(){var head=document.getElementById("sheethead"),sheet=document.getElementById("sheet");
 if(!head||!sheet||!window.PointerEvent)return;
 var startY=0,startH=0,lastY=0,lastT=0,vel=0,dragging=false;
 head.addEventListener("pointerdown",function(e){
  if(window.innerWidth>=900||e.target.closest("button"))return;
  dragging=true;startY=lastY=e.clientY;startH=sheet.getBoundingClientRect().height;
  lastT=performance.now();vel=0;sheet.classList.add("dragging");
  try{head.setPointerCapture(e.pointerId)}catch(err){}});
 head.addEventListener("pointermove",function(e){
  if(!dragging)return;var now=performance.now();
  if(now>lastT)vel=(e.clientY-lastY)/(now-lastT);
  lastY=e.clientY;lastT=now;
  var h=Math.max(96,Math.min(window.innerHeight*0.88,startH+(startY-e.clientY)));
  if(!head._raf)head._raf=requestAnimationFrame(function(){head._raf=0;sheet.style.height=h+"px"});
  e.preventDefault()});
 function end(e){if(!dragging)return;dragging=false;sheet.classList.remove("dragging");
  if(Math.abs(e.clientY-startY)<6){var m=sheetMode();
   setSheet(m==="peek"?"mid":m==="mid"?"full":"peek");return}
  var H=window.innerHeight,pts=[["peek",132],["mid",H*0.46],["full",H*0.88]];
  var h=sheet.getBoundingClientRect().height;
  if(vel<-0.5)h+=H*0.18;else if(vel>0.5)h-=H*0.18;
  pts.sort(function(a,b){return Math.abs(a[1]-h)-Math.abs(b[1]-h)});
  setSheet(pts[0][0])}
 head.addEventListener("pointerup",end);head.addEventListener("pointercancel",end)})();
qIn.addEventListener("focus",function(){if(window.innerWidth<900)setSheet("peek")});
(function(){var fb=document.getElementById("filterbox");
 if(fb)fb.addEventListener("toggle",function(){if(fb.open&&window.innerWidth<900)setSheet("peek")})})();
document.getElementById("sortbtn").addEventListener("click",function(){
 if(!home){openHomebar();msg("住所や現在地を登録すると、近い順に並び替えます。");return}
 state.sort=state.sort==="dist"?"time":"dist";render()});
// 生年月→年齢フィルタ（年4桁で自動的に月へ。202412と続けて打てる）
var birthY=document.getElementById("birthyear"),birthM=document.getElementById("birthmonth");
function birthDigits(s){return String(s||"").replace(/[０-９]/g,function(c){
 return String.fromCharCode(c.charCodeAt(0)-0xFEE0)}).replace(/[^0-9]/g,"")}
function birthValue(){var y=birthY.value,m=birthM.value;
 if(y.length!==4||!m)return "";
 var mi=parseInt(m,10);if(mi<1||mi>12)return "";
 return y+"-"+(mi<10?"0":"")+mi}
try{var _saved=(localStorage.getItem("kosodate-birthym")||"").split("-");
 if(_saved.length===2){birthY.value=_saved[0];birthM.value=String(parseInt(_saved[1],10))}}catch(e){}
function applyBirth(){var v=birthValue(),msgEl=document.getElementById("birthmsg");
 if(!v){if(birthY.value.length===4&&birthM.value)msgEl.textContent="生年月を確認してください。";
  else msgEl.textContent="";return}
 var p=v.split("-"),months=(BASE.getFullYear()- +p[0])*12+(BASE.getMonth()+1- +p[1]);
 if(months<0){msgEl.textContent="未来の生年月です。";return}
 var years=Math.floor(months/12);
 state.ageBoost=years>=6?"elem":years>=3?"3":String(years);
 msgEl.textContent="いま"+years+"歳"+(months%12)+"か月向けの行事・施設を先に表示しています（絞り込みで年齢を選ぶと対象だけにできます）。";
 try{localStorage.setItem("kosodate-birthym",v)}catch(e){}render()}
birthY.addEventListener("input",function(){
 var d=birthDigits(birthY.value);
 if(d.length>4){birthM.value=d.slice(4,6);d=d.slice(0,4)}
 birthY.value=d;
 if(d.length===4){birthM.focus();birthM.select();if(birthM.value)applyBirth()}});
birthM.addEventListener("input",function(){
 var d=birthDigits(birthM.value).slice(0,2);birthM.value=d;
 if(d.length===2||(d.length===1&&+d>1))applyBirth()});
birthM.addEventListener("keydown",function(e){
 if(e.key==="Backspace"&&!birthM.value){e.preventDefault();birthY.focus();
  birthY.setSelectionRange(birthY.value.length,birthY.value.length)}
 if(e.key==="Enter")applyBirth()});
birthY.addEventListener("change",applyBirth);
birthM.addEventListener("change",applyBirth);
document.getElementById("birthclear").addEventListener("click",function(){
 birthY.value="";birthM.value="";try{localStorage.removeItem("kosodate-birthym")}catch(e){}
 document.getElementById("birthmsg").textContent="";state.ageBoost="";render()});

// ---- 地点登録（最大3地点） ----
var homebar=document.getElementById("homebar");
function openHomebar(){homebar.classList.add("open")}
function msg(t){document.getElementById("msg").textContent=t||""}
document.getElementById("homebtn").addEventListener("click",function(){homebar.classList.toggle("open");msg("")});
function setHome(lat,lng,name,city){
 var p={lat:lat,lng:lng,name:name||"自宅"};
 p.city=(ADM_CITIES.indexOf(city)>=0?city:cityOfPlace(p))||"";
 setAdmCity(""); // 地点を登録したら申込み・誰でも通園はその市の判定に戻す
 var ix=places.findIndex(function(x){return x.name===p.name});
 if(ix>=0)places.splice(ix,1);
 places.unshift(p);places=places.slice(0,3);
 home=p;savePlaces();state.sort="dist";pickMode=false;msg("「"+p.name+"」を登録しました。近い順に並び替えています。");
 drawHome();render();if(MAP)MAP.panTo({lat:lat,lng:lng})}
function drawHome(){
 if(!MAP)return;
 if(homeMarker)homeMarker.setMap(null);if(homeCircle)homeCircle.setMap(null);
 homeRings.forEach(function(c){c.setMap(null)});homeRings=[];
 if(!home)return;
 homeMarker=new google.maps.Marker({map:MAP,position:home,title:home.name||"自宅",zIndex:20,
  label:{text:"家",color:"#fff",fontSize:"12px",fontWeight:"700"},
  icon:{path:google.maps.SymbolPath.CIRCLE,scale:15,fillColor:"#ff2d78",fillOpacity:1,strokeColor:"#fff",strokeWeight:3}});
 [500,1000].forEach(function(rad){homeRings.push(new google.maps.Circle({map:MAP,center:home,radius:rad,
  strokeColor:"#86868b",strokeOpacity:.45,strokeWeight:1,fillOpacity:0,clickable:false}))});
 if(state.radius)homeCircle=new google.maps.Circle({map:MAP,center:home,radius:+state.radius,
  strokeColor:"#0a4fd6",strokeOpacity:.6,strokeWeight:1.5,fillColor:"#0a4fd6",fillOpacity:.07,clickable:false})}
document.getElementById("geo").addEventListener("click",function(){
 if(!navigator.geolocation){msg("この端末では現在地が使えません。住所入力か地図タップで登録してください。");return}
 msg("現在地を取得しています…");
 navigator.geolocation.getCurrentPosition(function(p){
  setHome(p.coords.latitude,p.coords.longitude,document.getElementById("homename").value.trim()||"現在地");
  if(p.coords.accuracy)msg("現在地を登録しました（誤差約"+Math.round(p.coords.accuracy)+"m）。");
 },function(){msg("現在地を取得できませんでした。住所入力か地図タップで登録してください。")},{timeout:10000})});
document.getElementById("pick").addEventListener("click",function(){
 pickMode=!pickMode;
 msg(pickMode?"地図の登録したい場所をタップしてください。（もう一度押すと取り消し）":"");
 this.textContent=pickMode?"タップ待ち…（取り消し）":"地図をタップして登録"});
function inKobe(lat,lng){return lat>34.45&&lat<34.95&&lng>134.8&&lng<135.75}
var ADDR_CITIES=["神戸市","西宮市","芦屋市","尼崎市","大阪市","明石市","姫路市","宝塚市","豊中市","東大阪市"];
function addrCity(a){for(var i=0;i<ADDR_CITIES.length;i++)if(a.indexOf(ADDR_CITIES[i])>=0)return ADDR_CITIES[i];return ""}
function addrQueries(a){var qs=[a],c=addrCity(a);
 if(c==="大阪市")qs.push("大阪府"+a);
 else if(c==="豊中市"||c==="東大阪市")qs.push("大阪府"+a);
  else if(c)qs.push("兵庫県"+a);
 else{qs.push("神戸市"+a);qs.push("兵庫県神戸市"+a)}
 return qs}
function gsiSearch(a,done){
 var qs=addrQueries(a),i=0;
 function next(){if(i>=qs.length){done(null);return}
  fetch("https://msearch.gsi.go.jp/address-search/AddressSearch?q="+encodeURIComponent(qs[i++]))
  .then(function(r){return r.json()}).then(function(list){
   var core=a.replace(/^(兵庫県|大阪府)?(神戸市|西宮市|芦屋市|尼崎市|大阪市|明石市|姫路市|宝塚市|豊中市|東大阪市)/,"").replace(/^[^区]+区/,"").replace(/[0-9０-９]+(丁目|番地?|号).*$/,"");
   var wantCity=addrCity(a);
   var best=null,bestScore=-1;
   (list||[]).forEach(function(it){var c=it.geometry&&it.geometry.coordinates;if(!c)return;
    var lng=c[0],lat=c[1];if(!inKobe(lat,lng))return;
    var t=(it.properties&&it.properties.title)||"",s=0;
     if(wantCity&&t.indexOf(wantCity)>=0)s+=3;
     else if(!wantCity&&ADDR_CITIES.some(function(x){return t.indexOf(x)>=0}))s+=3;
     if(core&&t.indexOf(core)>=0)s+=4;if(t.indexOf(a)>=0)s+=2;
     if(s>bestScore){bestScore=s;best={lat:lat,lng:lng,city:addrCity(t)}}});
   if(best&&bestScore>=7)done(best);else next()}).catch(function(){next()})}
 next()}
function localSearch(a){
 var core=a.replace(/^(兵庫県|大阪府)?(神戸市|西宮市|芦屋市|尼崎市|大阪市|明石市|姫路市|宝塚市|豊中市|東大阪市)?[^区]{0,4}区?/,"");
 var hit=null;FAC.forEach(function(f){if(hit||!f.lat)return;
  if(f.name===a||f.address.indexOf(a)>=0||(core.length>=2&&f.address.indexOf(core)>=0))hit=f});
 return hit?{lat:hit.lat,lng:hit.lng,city:hit.city}:null}
document.getElementById("addrbtn").addEventListener("click",function(){
 var a=document.getElementById("addr").value.trim();
 if(!a){msg("住所や駅名を入れてください。");return}
 var name=document.getElementById("homename").value.trim()||a;
 msg("住所を探しています…");
 function fallback(){gsiSearch(a,function(p){
  if(p){setHome(p.lat,p.lng,name,p.city);return}
  var l=localSearch(a);if(l){setHome(l.lat,l.lng,name,l.city);return}
  msg("住所が見つかりませんでした。区・町名まで入れるか、地図をタップして登録してください。")})}
 if(window.google&&google.maps.Geocoder){
  new google.maps.Geocoder().geocode({address:addrQueries(a)[addrQueries(a).length-1],region:"JP",componentRestrictions:{country:"JP"}},
  function(res,st){if(st==="OK"&&res[0]){var l=res[0].geometry.location;
    if(inKobe(l.lat(),l.lng())){setHome(l.lat(),l.lng(),name,addrCity(res[0].formatted_address||"")||addrCity(a));return}}fallback()});
 }else fallback()});
document.getElementById("homeclear").addEventListener("click",function(){
 places=[];home=null;setAdmCity("");savePlaces();
 try{localStorage.removeItem("kosodate-home");localStorage.removeItem("kosodate-place-selected")}catch(e){}
 state.sort="time";drawHome();render();msg("登録地点を消しました。")});

function highlightRow(fid){
 var list=document.getElementById("list");if(!list)return;
 Array.prototype.forEach.call(list.querySelectorAll(".evrow"),function(el){
  var on=el.dataset.fid===fid;el.classList.toggle("selected",on);
  if(on)el.scrollIntoView({block:"nearest"})})}
// 初期表示（市・区の指定なし）は、神戸市内のピン全部に合わせない。
// 神戸市は北区・西区まで広く、ピン全部にfitBoundsすると横長画面では
// 大阪・明石・三田まで入って神戸が小さくなる（v43公開確認で判明。
// 神戸市内だけに絞っても同じだった）。中心とズームを固定の神戸市街
// 範囲に寄せ、右パネル・上部バー・下シートで隠れる分を差し引く。
// 市を選んだ場合・区を選んだ場合・検索の寄せは従来どおりfitVisible側。
function fitKobeInitial(){
 if(!MAP)return;
 var wide=window.innerWidth>=900;
 var mapEl=document.getElementById("map");
 var mw=(mapEl&&mapEl.clientWidth)||window.innerWidth;
 var mh=(mapEl&&mapEl.clientHeight)||window.innerHeight;
 var topH=(document.getElementById("top")||{}).offsetHeight||84;
 var visW=wide?mw-400:mw; // 広い画面は右400pxが一覧パネル
 if(visW<240)visW=mw;
 var span=wide?0.18:0.16; // 見える範囲の経度幅（神戸市街が画面いっぱい）
 var zoom=Math.log(360*visW/(256*span))/Math.LN2;
 zoom=Math.max(11,Math.min(13.5,zoom));
 var fullSpan=360*mw/(256*Math.pow(2,zoom));
 var centerLng=(wide?135.215:135.215)+(wide?(200/mw)*fullSpan:0);
 var latSpan=360*mh/(256*Math.pow(2,zoom))*0.823; // cos(34.7度)
 var centerLat=(wide?34.695:34.695)+((wide?topH/2:(topH-132)/2)/mh)*latSpan;
 MAP.setCenter({lat:centerLat,lng:centerLng});
 MAP.setZoom(zoom);
 document.body.dataset.mapFit="kobe-initial";
 document.body.dataset.mapZoom=zoom.toFixed(2);
 document.body.dataset.mapCenter=centerLat.toFixed(5)+","+centerLng.toFixed(5);
 document.body.dataset.mapBounds=(centerLat-latSpan/2).toFixed(5)+","+(centerLng-fullSpan/2).toFixed(5)+","+(centerLat+latSpan/2).toFixed(5)+","+(centerLng+fullSpan/2).toFixed(5)}
function fitVisible(){
 if(!MAP)return;
 // 市・区の指定がない初期表示と、神戸市を選んだ場合は神戸市街に寄せる。
 // 市の選択欄を操作して「すべての市」に戻した場合は従来どおり全市に合わせる。
 if(!state.ward&&!state.q&&!state.city&&!state.cityTouched&&admCity()!=="神戸市"){
  var _ac=admCity(),_b=new google.maps.LatLngBounds(),_n=0;
  FAC.forEach(function(f){if(f.lat&&f.city===_ac&&(f.events.length||f.jidokan||f.hiroba)){_b.extend({lat:f.lat,lng:f.lng});_n++}});
  if(_n){var _wide=window.innerWidth>=900,_topH=(document.getElementById("top")||{}).offsetHeight||132;
   MAP.fitBounds(_b,_wide?{top:_topH+20,bottom:40,left:30,right:440}:{top:_topH+16,bottom:140,left:24,right:24});
   document.body.dataset.mapFit="adm-city-initial";
   document.body.dataset.mapFitCity=_ac;return}}
 if(!state.ward&&!state.q&&(state.city==="神戸市"||(!state.city&&!state.cityTouched))){fitKobeInitial();return}
 var b=new google.maps.LatLngBounds(),n=0;
 // 初期表示は「表示中の行事」が見える範囲に合わせる（全施設に合わせると
 // 神戸全域まで引いて、行事ピンが埋もれる。2026-12-17 本人報告）
 var liveIds=Object.keys(currentLiveVis);
 // 初期表示（市・区の指定なし）は神戸市内だけに寄せる。他市の施設まで
 // 収めると大阪・明石・三田まで見えて神戸のピンが小さくなるため
 // （2026-12-18 本人指摘）。市を選んだ場合と検索の寄せは従来どおり。
 var kobeOnly=state.city==="神戸市"||(!state.city&&!state.cityTouched);
 if((state.when==="facility"||state.kinds["誰でも通園"]||state.kinds["園"]||state.kinds["子育て施設"]||state.kinds["子育てひろば"])&&Object.keys(currentVis).length){
  FAC.forEach(function(f){if(f.lat&&currentVis[f.id]&&(!kobeOnly||f.city==="神戸市")){b.extend({lat:f.lat,lng:f.lng});n++}})}
 else if(liveIds.length&&!state.ward&&!state.city){
  FAC.forEach(function(f){if(f.lat&&f.city==="神戸市"&&currentLiveVis[f.id]){b.extend({lat:f.lat,lng:f.lng});n++}})}
 if(!n){FAC.forEach(function(f){if(!f.lat)return;
  if(state.city){if(f.city!==state.city)return}
  else if(state.ward){if(f.city!=="神戸市"||f.ward!==state.ward)return}
  else if(f.city!=="神戸市"||f.daretsu||(f.en&&!f.events.length)||(f.jidokan&&!f.events.length))return;
  b.extend({lat:f.lat,lng:f.lng});n++})}
 if(!n)return;
 var wide=window.innerWidth>=900;
 var topH=(document.getElementById("top")||{}).offsetHeight||132;
 MAP.fitBounds(b,wide?{top:topH+20,bottom:40,left:30,right:440}
  :{top:topH+16,bottom:140,left:24,right:24});
 setTimeout(function(){if(MAP&&MAP.getZoom()>14)MAP.setZoom(14)},350)}
window.gm_authFailure=function(){mapFailed=true;render()};
// 自前ズームボタン（v16）: Google既定は右パネル・シートに隠れて見えないことがある
document.getElementById("zoomin").addEventListener("click",function(){if(MAP)MAP.setZoom(Math.min(19,(MAP.getZoom()||13)+1))});
document.getElementById("zoomout").addEventListener("click",function(){if(MAP)MAP.setZoom(Math.max(10,(MAP.getZoom()||13)-1))});
document.getElementById("mapnoticebtn").addEventListener("click",function(){
 if(!MAP)return;var b=new google.maps.LatLngBounds(),n=0;
 FAC.forEach(function(f){if(f.lat&&currentLiveVis[f.id]){b.extend({lat:f.lat,lng:f.lng});n++}});
 if(n){var th=(document.getElementById("top")||{}).offsetHeight||132;MAP.fitBounds(b,window.innerWidth>=900?{top:th+20,bottom:40,left:30,right:440}:{top:th+16,bottom:140,left:24,right:24})}});
// 版照合（v16）: GitHub PagesのHTMLキャッシュで古い画面のままにならないよう、
// version.jsonをno-storeで読み、新しい版があれば再読み込みを案内する
try{fetch("version.json",{cache:"no-store"}).then(function(r){return r.json()}).then(function(v){
 if(v&&v.version&&v.version!==SITE_VERSION)document.getElementById("updatebar").hidden=false}).catch(function(){})}catch(e){}
document.getElementById("updatebtn").addEventListener("click",function(){location.reload()});
window.initMap=function(){mapFailed=false;
 MAP=new google.maps.Map(document.getElementById("map"),{
  center:home||{lat:34.7188,lng:135.2694},zoom:home?14:13,
  mapTypeControl:false,streetViewControl:false,fullscreenControl:false,zoomControl:false,clickableIcons:false,gestureHandling:"greedy",
  styles:[
   {elementType:"geometry",stylers:[{saturation:-25},{lightness:8}]},
   {featureType:"poi",elementType:"labels",stylers:[{visibility:"off"}]},
   {featureType:"poi",elementType:"geometry",stylers:[{visibility:"off"}]},
   {featureType:"poi.park",elementType:"geometry",stylers:[{visibility:"on"}]},
   {featureType:"poi.business",stylers:[{visibility:"off"}]},
   {featureType:"poi.attraction",elementType:"labels",stylers:[{visibility:"off"}]},
   {featureType:"transit",elementType:"labels.icon",stylers:[{visibility:"off"}]},
   {featureType:"road",elementType:"labels.icon",stylers:[{visibility:"off"}]},
   {featureType:"administrative.land_parcel",elementType:"labels",stylers:[{visibility:"off"}]}
  ]});
 IW=new google.maps.InfoWindow({maxWidth:360});
 // v24軽量化: ピンは表示する分だけ作る（全施設分のMarkerを最初に作らない）
 MAP.addListener("click",function(ev){
  if(pickMode){document.getElementById("pick").textContent="地図をタップして登録";
   setHome(ev.latLng.lat(),ev.latLng.lng(),document.getElementById("homename").value.trim()||"自宅")}});
 // 地図を移動・拡大縮小したら、その範囲の施設ピンを出し直す
 MAP.addListener("idle",function(){refreshMarkers()});
 MAP.addListener("dragstart",function(){
  if(window.innerWidth<900&&document.getElementById("detailpanel").hidden)setSheet("peek")});
 drawHome();render();
 // v76 初期地図の優先順位: 検索 ＞ 絞り込み市・区 ＞ 申込み市（他市なら登録地点があってもその市）
 // ＞ 登録地点中心（申込み市が神戸市のとき）＞ 神戸市街。
 if(state.q)zoomToSearch();
 else if(state.city||state.ward||(!state.cityTouched&&admCity()!=="神戸市"))fitVisible();
 else if(home){document.body.dataset.mapFit="home-initial";
  document.body.dataset.mapFitCity=cityOfPlace(home)||"神戸市"}
 else fitVisible()};
setTimeout(function(){if(!MAP){mapFailed=true;render()}},8000);
// 検索は初期画面から収納し、ヘッダーの「検索」で開く
(function(){var t=document.getElementById("searchtoggle"),row=document.getElementById("searchrow");
 if(!t||!row)return;
 t.addEventListener("click",function(){var open=row.classList.toggle("open");
  t.setAttribute("aria-expanded",open);
  if(open){if(window.innerWidth<900)setSheet("peek");document.getElementById("q").focus()}})})();

if(window.innerWidth<900&&!state.facility)setSheet("mid");
render();
ga("entry",{page:"top",when:state.when,city:state.city||"all"});
if(birthValue())applyBirth();
if(state.facility){var _df=FAC.filter(function(f){return f.id===state.facility||(f.en&&f.en.id===state.facility)})[0];if(_df)setTimeout(function(){openFacility(_df);if(qs.get("adm")==="1"||qs.get("prof")==="1")setTimeout(function(){var d=document.querySelector(".iwmore");if(d)d.open=true;var s=document.querySelector(qs.get("prof")==="1"?".profsec":".admsec");if(s)s.scrollIntoView({block:"start"})},700)},600)}
setInterval(function(){var n=new Date();
 if(iso(n)!==iso(BASE)&&!/[?&]today=/.test(ksSaved())){location.reload();return}
 NOW=n;render()},300000);
})();
