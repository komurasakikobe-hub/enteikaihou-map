// 神戸市子育て地域サイト 地図中心トップ
(function(){
"use strict";
var WD=["日","月","火","水","木","金","土"];
var HOL=new Set(["2026-12-29","2026-12-30","2026-12-31","2027-01-01","2027-01-02","2027-01-03","2027-01-11","2027-02-11","2027-02-23","2027-03-22"]);
function pad(n){return (n<10?"0":"")+n}
function iso(d){return d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate())}
function parseISO(s){var p=s.split("-");return new Date(+p[0],+p[1]-1,+p[2])}
function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
function today(){var m=/[?&]today=(\d{4}-\d{2}-\d{2})/.exec(location.search);var d=m?parseISO(m[1]):new Date();d.setHours(0,0,0,0);return d}
var BASE=today();
function addDays(d,n){return new Date(d.getFullYear(),d.getMonth(),d.getDate()+n)}
function lab(d){return (d.getMonth()+1)+"/"+d.getDate()+"（"+WD[d.getDay()]+"）"}

var TOP=JSON.parse(document.getElementById("top-data").textContent);
var DARE=JSON.parse(document.getElementById("daretsu-data").textContent);

// 施設を統一形へ。kind: 園庭開放/親子活動/児童館/誰でも通園
var FAC=[];
(TOP.facilities||[]).forEach(function(f){FAC.push({id:"t"+f.id,name:f.name,ward:f.ward,address:f.address,phone:f.phone,lat:f.lat,lng:f.lng,events:f.events||[],daretsu:null})});
(DARE.facilities||[]).forEach(function(f){FAC.push({id:f.id,name:f.name,ward:f.ward,address:f.address,phone:f.phone,lat:f.lat,lng:f.lng,events:[],daretsu:f})});

function eventsOn(f,d){
var k=iso(d);
return f.events.filter(function(e){
if(e.valid_until&&parseISO(e.valid_until)<d)return false;
if(e.undated)return false;
if((e.dates||[]).indexOf(k)>=0)return true;
// 曜日定例（days: 1=月..5=金,0=日,6=土）。祝日・年末年始は除く
if(e.days&&e.days.length&&e.days.indexOf(d.getDay())>=0&&!HOL.has(k))return true;
return false;
});
}
function nextEvent(f){
for(var i=0;i<=60;i++){var d=addDays(BASE,i);var evs=eventsOn(f,d);if(evs.length)return{date:d,events:evs}}
return null;
}
FAC.forEach(function(f){
f.today=eventsOn(f,BASE); f.tomorrow=eventsOn(f,addDays(BASE,1)); f.next=nextEvent(f);
f.kinds={}; f.events.forEach(function(e){f.kinds[e.kind]=1}); if(f.daretsu)f.kinds["誰でも通園"]=1;
});

var state={when:"today",kinds:{},age:"",ward:"",q:"",freeOnly:false,sort:"time"};
var home=null; try{home=JSON.parse(localStorage.getItem("kosodate-home")||"null")}catch(e){}
if(home)state.sort="dist";

function distM(a,b){var R=6371000,p=Math.PI/180;var x=(b.lng-a.lng)*p*Math.cos((a.lat+b.lat)/2*p),y=(b.lat-a.lat)*p;return Math.sqrt(x*x+y*y)*R}
function distLabel(m){if(m==null)return"";var d=m<1000?Math.round(m/10)*10+"m":(m/1000).toFixed(1)+"km";var min=Math.max(1,Math.round(m/80));return d+"<small>徒歩約"+min+"分</small>"}

function periodEvents(f){
if(state.when==="today")return f.today.map(function(e){return{date:BASE,e:e}});
if(state.when==="tomorrow")return f.tomorrow.map(function(e){return{date:addDays(BASE,1),e:e}});
var out=[],end=state.when==="week"?7:60;
for(var i=0;i<=end;i++){var d=addDays(BASE,i);eventsOn(f,d).forEach(function(e){out.push({date:d,e:e})})}
return out;
}
function kindOn(k){var any=Object.keys(state.kinds).some(function(x){return state.kinds[x]});return!any||state.kinds[k]}
function rows(){
var out=[];
FAC.forEach(function(f){
if(state.ward&&f.ward!==state.ward)return;
if(state.q&&f.name.indexOf(state.q)<0&&f.address.indexOf(state.q)<0)return;
var d=home&&f.lat?distM(home,f):null;
if(f.daretsu&&kindOn("誰でも通園")&&(state.when==="all"||state.kinds["誰でも通園"])){
if(!state.age||f.daretsu.accepted_ages.indexOf(+state.age)>=0)
out.push({f:f,date:null,e:null,kind:"誰でも通園",dist:d});
}
periodEvents(f).forEach(function(x){
if(!kindOn(x.e.kind))return;
if(state.age!==""&&state.age!=="none"&&(x.e.ages||[]).indexOf(state.age)<0)return;
if(state.age==="none"&&(x.e.ages||[]).length)return;
if(state.freeOnly&&!/予約不要|申込不要|直接来園/.test(x.e.booking||""))return;
out.push({f:f,date:x.date,e:x.e,kind:x.e.kind,dist:d});
});
});
out.sort(function(a,b){
if(state.sort==="dist"&&home)return (a.dist==null?1e12:a.dist)-(b.dist==null?1e12:b.dist);
var da=a.date?a.date.getTime():8.64e15,db=b.date?b.date.getTime():8.64e15;
return da-db||String(a.e?a.e.time:"").localeCompare(String(b.e?b.e.time:""));
});
return out;
}
function colorOf(f){
if(f.today.length)return"#e53935";
if(f.tomorrow.length)return"#f9a825";
if(f.next)return"#2e7d32";
return"#37474f";
}

var MAP=null,MK={},IW=null,homeMarker=null,homeCircle=null,pickMode=false;
function detailHtml(f){
var h="<div class='iw'><h3>"+esc(f.name)+"</h3>";
if(home&&f.lat)h+="<div>登録地点から "+distLabel(distM(home,f)).replace("<small>","（").replace("</small>","）")+"</div>";
if(f.daretsu){var d=f.daretsu;
h+="<div>こども誰でも通園<br>受入年齢："+d.accepted_ages.map(function(a){return a+"歳児"}).join("・")+
"<br>利用方式："+esc(d.usage_types.join("・"))+"<br>給食"+(d.meal_provided?"あり":"なし")+"・おやつ"+(d.snack_provided?"あり":"なし")+
"<br>空き状況は載せていません。園へお問い合わせください。</div>";
}
var shown=0;
for(var i=0;i<=60&&shown<4;i++){var dt=addDays(BASE,i);var evs=eventsOn(f,dt);
evs.forEach(function(e){if(shown>=4)return;shown++;
h+="<div style='margin-top:6px'><b>"+lab(dt)+""+esc(e.title)+"</b><br>"+
esc(e.time||"")+"　"+esc(e.booking||"")+
(e.note?"<br><small>"+esc(e.note)+"</small>":"")+
(e.source?"<br><a href='"+esc(e.source)+"' target='_blank' rel='noopener'>出典・公式ページ</a>":"")+"</div>";
});
}
if(!f.daretsu&&!shown)h+="<div>確認済みの今後の日程はありません。公式ページでご確認ください。</div>";
h+="<div style='margin-top:6px'>"+esc(f.address)+"</div><div class='acts'>";
if(f.phone)h+="<a href='tel:"+esc(f.phone)+"'>電話 "+esc(f.phone)+"</a>";
if(f.lat)h+="<a class='ghost' target='_blank' rel='noopener' href='https://www.google.com/maps/dir/?api=1&destination="+f.lat+","+f.lng+"'>道順</a>";
if(f.daretsu&&f.daretsu.website)h+="<a class='ghost' target='_blank' rel='noopener' href='"+esc(f.daretsu.website)+"'>園HP</a>";
h+="</div></div>";
return h;
}
function openFacility(f){
if(!MAP||!f.lat)return;
MAP.panTo({lat:f.lat,lng:f.lng}); if(MAP.getZoom()<15)MAP.setZoom(15);
IW.setContent(detailHtml(f)); IW.open({map:MAP,anchor:MK[f.id]});
}
function refreshMarkers(visibleIds){
FAC.forEach(function(f){var m=MK[f.id];if(m)m.setVisible(!visibleIds||!!visibleIds[f.id])});
}
function render(){
var rs=rows();
var whenLabel={today:"今日 "+lab(BASE),tomorrow:"明日 "+lab(addDays(BASE,1)),week:"今週（今日〜7日後）",all:"今後60日・全施設"}[state.when];
document.getElementById("sheettitle").textContent=whenLabel+"　"+rs.length+"件";
document.getElementById("sheetsub").textContent=
(home?("登録地点「"+(home.name||"自宅")+"」から"+(state.sort==="dist"?"近い順":"時間順")):"地点を登録すると近い順に並びます")+
"／日程があるのは東灘区の園庭開放32園と児童館2館です。他の区は準備中です。";
var list=document.getElementById("list");
if(!rs.length){list.innerHTML="<div class='none'>条件に合うものがありません。期間を「今週」や「すべて」に広げるか、絞り込みを外してみてください。</div>"+footHtml();}
else list.innerHTML=rs.slice(0,300).map(function(r,i){
var tm=r.e?(r.date&&iso(r.date)!==iso(BASE)?lab(r.date)+" ":"")+esc(r.e.time||""):"誰でも通園";
var title=r.e?esc(r.f.name)+"「"+esc(r.e.title)+"」":esc(r.f.name);
var meta=r.e?esc(r.kind)+"　"+esc(r.e.booking||"")+"　"+esc(r.f.ward)
:"受入 "+r.f.daretsu.accepted_ages.map(function(a){return a+"歳"}).join("・")+"　"+esc(r.f.ward);
return "<div class='evrow' data-i='"+i+"'><span class='dot' style='background:"+colorOf(r.f)+";margin-top:4px'></span>"+
"<span class='tm'>"+tm+"</span><div>"+title+"<small>"+meta+"</small></div>"+
(r.dist!=null?"<span class='dist'>"+distLabel(r.dist)+"</span>":"")+"</div>";
}).join("")+(rs.length>300?"<div class='none'>先頭300件を表示しています。区や年齢で絞り込んでください。</div>":"")+footHtml();
Array.prototype.forEach.call(list.querySelectorAll(".evrow"),function(el){
el.addEventListener("click",function(){openFacility(rs[+el.dataset.i].f)});
});
var vis={};rs.forEach(function(r){vis[r.f.id]=1});
// 地図のピンは期間に関係なく、種別・区・検索に合う施設を出す（場所の見当のため）
refreshMarkers(vis);
document.getElementById("sortbtn").textContent=state.sort==="dist"?"近い順":"時間順";
document.getElementById("homebtn").textContent=home?("地点："+(home.name||"自宅")):"地点を登録";
}
function footHtml(){
return "<div class='foot'><b>参加・申込みの前に、電話で確認をしてください。</b>天候・感染症などで当日中止になることがあります。"+
"「定例」の曜日開催は各日の実施が未確認です。誰でも通園の空き状況は載せていません。<br>"+
"出典：神戸市公式ページおよび各園・児童館の公式情報（各行事の出典リンク）／最終確認：2026-12-13（東灘32園）・2026-12-17（児童館・誰でも通園・児童館一覧）<br>"+
"登録した地点はこの端末の中だけに保存されます。住所検索の入力は、検索のためにGoogle／国土地理院へ送信されます。アクセス解析（Google Analytics）を利用しています。個人を特定する情報は収集しません。距離は直線距離、徒歩時間は分速80mの目安です。<br>"+
"<a href='daretsu.html'>こども誰でも通園の一覧</a>　<a href='jidokan.html'>児童館の一覧</a>　<a href='index.html#wards' id='wardlink'>区から探す</a></div>";
}

// ---- 操作 ----
function bindChips(id,fn){Array.prototype.forEach.call(document.querySelectorAll("#"+id+".chip"),function(b){
b.addEventListener("click",function(){fn(b)})})}
bindChips("whenchips",function(b){
state.when=b.dataset.v;
Array.prototype.forEach.call(document.querySelectorAll("#whenchips.chip"),function(x){x.setAttribute("aria-pressed",x===b)});
render();
});
bindChips("kindchips",function(b){
var k=b.dataset.v; state.kinds[k]=!state.kinds[k];
b.setAttribute("aria-pressed",!!state.kinds[k]); render();
});
document.getElementById("f-ward").addEventListener("change",function(e){state.ward=e.target.value;render();fitVisible()});
document.getElementById("f-age").addEventListener("change",function(e){state.age=e.target.value;render()});
document.getElementById("q").addEventListener("input",function(e){state.q=e.target.value.trim();render()});
document.getElementById("freeonly").addEventListener("click",function(e){
state.freeOnly=!state.freeOnly;e.target.setAttribute("aria-pressed",state.freeOnly);render()});
document.getElementById("sortbtn").addEventListener("click",function(){
if(!home){openHomebar();msg("先に地点を登録してください。近い順に並び替えます。");return}
state.sort=state.sort==="dist"?"time":"dist";render()});

// ---- 地点登録 ----
var homebar=document.getElementById("homebar");
function openHomebar(){homebar.classList.add("open")}
function msg(t){document.getElementById("msg").textContent=t||""}
document.getElementById("homebtn").addEventListener("click",function(){homebar.classList.toggle("open");msg("")});
function setHome(lat,lng,name){
home={lat:lat,lng:lng,name:name||"自宅"};
try{localStorage.setItem("kosodate-home",JSON.stringify(home))}catch(e){}
state.sort="dist"; pickMode=false; msg("");
drawHome(); render();
if(MAP)MAP.panTo({lat:lat,lng:lng});
}
function drawHome(){
if(!MAP)return;
if(homeMarker)homeMarker.setMap(null);
if(homeCircle)homeCircle.setMap(null);
if(!home)return;
homeMarker=new google.maps.Marker({map:MAP,position:home,title:home.name||"自宅",zIndex:20,
label:{text:"家",color:"#fff",fontSize:"12px",fontWeight:"700"},
icon:{path:google.maps.SymbolPath.CIRCLE,scale:15,fillColor:"#8e24aa",fillOpacity:1,strokeColor:"#fff",strokeWeight:3}});
homeCircle=new google.maps.Circle({map:MAP,center:home,radius:1000,
strokeColor:"#8e24aa",strokeOpacity:.6,strokeWeight:1.5,fillColor:"#8e24aa",fillOpacity:.07,clickable:false});
}
document.getElementById("geo").addEventListener("click",function(){
if(!navigator.geolocation){msg("この端末では現在地が使えません。住所入力か地図タップで登録してください。");return}
msg("現在地を取得しています…");
navigator.geolocation.getCurrentPosition(function(p){
setHome(p.coords.latitude,p.coords.longitude,document.getElementById("homename").value.trim()||"現在地");
},function(){msg("現在地を取得できませんでした。住所入力か地図タップで登録してください。")},{timeout:10000});
});
document.getElementById("pick").addEventListener("click",function(){
pickMode=true;msg("地図の登録したい場所をタップしてください。");
});
// 住所検索：Google Geocoder（APIキー側でGeocoding APIが有効な場合のみ成功する）→
// 国土地理院 住所検索API → 掲載施設の住所・名前との照合、の順に試す。
function inKobe(lat,lng){return lat>34.55&&lat<34.95&&lng>134.85&&lng<135.35}
function addrQueries(a){
var qs=[a];
if(a.indexOf("神戸")<0)qs.push("神戸市"+a);
if(a.indexOf("兵庫")<0)qs.push("兵庫県"+(a.indexOf("神戸")<0?"神戸市":"")+a);
return qs;
}
function gsiSearch(a,done){
var qs=addrQueries(a),i=0;
function next(){
if(i>=qs.length){done(null);return}
var q=qs[i++];
fetch("https://msearch.gsi.go.jp/address-search/AddressSearch?q="+encodeURIComponent(q))
.then(function(r){return r.json()})
.then(function(list){
var core=a.replace(/^(兵庫県)?神戸市/,"").replace(/[0-9０-９]+(丁目|番地?|号).*$/,"");
var best=null,bestScore=-1;
(list||[]).forEach(function(it){
var c=it.geometry&&it.geometry.coordinates;if(!c)return;
var lng=c[0],lat=c[1];if(!inKobe(lat,lng))return;
var t=(it.properties&&it.properties.title)||"";
var s=0;
if(t.indexOf("神戸市")>=0)s+=3;
if(core&&t.indexOf(core)>=0)s+=4;
if(t.indexOf(a)>=0)s+=2;
if(s>bestScore){bestScore=s;best={lat:lat,lng:lng}}
});
if(best&&bestScore>=3)done(best);else next();
}).catch(function(){next()});
}
next();
}
function localSearch(a){
var core=a.replace(/^(兵庫県)?神戸市(東灘区|灘区|中央区|兵庫区|北区|長田区|須磨区|垂水区|西区)?/,"");
var hit=null;
FAC.forEach(function(f){
if(hit||!f.lat)return;
if(f.name===a||f.address.indexOf(a)>=0||(core.length>=2&&f.address.indexOf(core)>=0))hit=f;
});
return hit?{lat:hit.lat,lng:hit.lng}:null;
}
document.getElementById("addrbtn").addEventListener("click",function(){
var a=document.getElementById("addr").value.trim();
if(!a){msg("住所や駅名を入れてください。");return}
var name=document.getElementById("homename").value.trim()||a;
msg("住所を探しています…");
function fallback(){
gsiSearch(a,function(p){
if(p){setHome(p.lat,p.lng,name);return}
var l=localSearch(a);
if(l){setHome(l.lat,l.lng,name);return}
msg("住所が見つかりませんでした。区・町名まで入れるか、地図をタップして登録してください。");
});
}
if(window.google&&google.maps.Geocoder){
new google.maps.Geocoder().geocode(
{address:addrQueries(a)[addrQueries(a).length-1],region:"JP",componentRestrictions:{country:"JP"}},
function(res,st){
if(st==="OK"&&res[0]){var l=res[0].geometry.location;
if(inKobe(l.lat(),l.lng())){setHome(l.lat(),l.lng(),name);return}}
fallback();
});
}else fallback();
});
document.getElementById("homeclear").addEventListener("click",function(){
home=null;try{localStorage.removeItem("kosodate-home")}catch(e){}
state.sort="time";drawHome();render();msg("登録地点を消しました。");
});

function fitVisible(){
if(!MAP)return;
var b=new google.maps.LatLngBounds(),n=0;
// 区未選択の初期表示は、日程がある東灘区の園・児童館が収まる範囲にする。
// 誰でも通園138施設（全市）まで含めると明石・三木方面までの広域表示になり、
// 東灘区のピンが画面外に出るため、初期表示では含めない。
FAC.forEach(function(f){
if(!f.lat)return;
if(state.ward){if(f.ward!==state.ward)return}
else if(f.daretsu)return;
b.extend({lat:f.lat,lng:f.lng});n++;
});
if(!n)return;
var wide=window.innerWidth>=900;
MAP.fitBounds(b,wide?{top:170,bottom:40,left:30,right:460}
:{top:170,bottom:Math.round(window.innerHeight*0.46),left:24,right:24});
}
window.initMap=function(){
MAP=new google.maps.Map(document.getElementById("map"),{
center:home||{lat:34.7188,lng:135.2694},zoom:home?14:13,
mapTypeControl:false,streetViewControl:false,fullscreenControl:false,clickableIcons:false,gestureHandling:"greedy"});
IW=new google.maps.InfoWindow();
FAC.forEach(function(f){
if(!f.lat)return;
var m=new google.maps.Marker({map:MAP,position:{lat:f.lat,lng:f.lng},title:f.name,
zIndex:f.today.length?5:f.tomorrow.length?4:2,
label:{text:f.daretsu?"誰":(f.kinds["児童館"]?"館":"園"),color:"#fff",fontSize:"11px",fontWeight:"700"},
icon:{path:google.maps.SymbolPath.CIRCLE,scale:f.today.length?14:12,fillColor:colorOf(f),fillOpacity:1,strokeColor:"#fff",strokeWeight:2}});
m.addListener("click",function(){IW.setContent(detailHtml(f));IW.open({map:MAP,anchor:m})});
MK[f.id]=m;
});
MAP.addListener("click",function(ev){
if(pickMode)setHome(ev.latLng.lat(),ev.latLng.lng(),document.getElementById("homename").value.trim()||"自宅");
});
drawHome(); render(); if(!home)fitVisible();
};
render();
})();
