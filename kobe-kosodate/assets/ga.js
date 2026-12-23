/* 解析（GA4）の共通処理。全ページが、解析タグ(gtag.js)より先にこのファイルを読む。
   解析タグはアドレス欄のURLをそのまま送る（ページ側の page_location 指定は効かないことを2026-12-22に実測）。
   そのためアドレス欄には下の名前の項目だけを残し、検索欄の文字(q)・年齢(age)・距離(radius)・お気に入り(fav)などは
   window.ksQuery と history.state に持って画面の復元に使う。URLを書き換えるときは必ず ksReplace を使う。 */
window.dataLayer=window.dataLayer||[];
function gtag(){dataLayer.push(arguments)}
(function(){
 var KEEP=/^(utm_(source|medium|campaign|term|content|id)|when|period|eventType|adm|city|ward|facility|kind|free|indoor)$/;
 function clean(q){
  var p=new URLSearchParams();
  new URLSearchParams(q).forEach(function(v,k){if(KEEP.test(k)&&v.length<=100)p.append(k,v)});
  var s=p.toString();return s?"?"+s:"";
 }
 window.ksReplace=function(q){
  q=String(q||"").replace(/^\?/,"");q=q?"?"+q:"";
  window.ksQuery=q;
  try{history.replaceState({ksq:q},"",location.pathname+clean(q)+location.hash)}catch(e){}
 };
 var saved=history.state&&typeof history.state.ksq==="string"?history.state.ksq:null;
 window.ksReplace(saved!==null?saved:location.search);
 gtag("js",new Date());
 gtag("config","G-F4VJ1LXXWG");
})();

/* 共通の小整備（2026-12-24）: favicon指定と、市別ページ「近い日程」の過ぎた日付を隠す。
   生成側で同じ処理が入ったら、この塊は削除してよい。 */
(function(){
  if(!document.querySelector('link[rel="icon"]')){
    var l=document.createElement('link');
    l.rel='icon';l.type='image/svg+xml';l.href='favicon.svg';
    (document.head||document.documentElement).appendChild(l);
  }
  function hidePast(){
    var now=new Date();
    var today=new Date(now.getFullYear(),now.getMonth(),now.getDate());
    document.querySelectorAll('.city-events').forEach(function(ul){
      var visible=0;
      ul.querySelectorAll('li').forEach(function(li){
        var el=li.querySelector('.city-date');
        var m=el&&el.textContent.match(/(\d{1,2})\/(\d{1,2})/);
        if(!m){visible++;return;}
        var d=new Date(today.getFullYear(),Number(m[1])-1,Number(m[2]));
        var diff=(d-today)/86400000;
        if(diff<-182)d.setFullYear(d.getFullYear()+1);
        else if(diff>182)d.setFullYear(d.getFullYear()-1);
        if(d<today)li.remove();else visible++;
      });
      if(!visible&&!ul.dataset.ksEmpty){
        ul.dataset.ksEmpty='1';
        var li=document.createElement('li');
        li.textContent='近い日程の行事は現在ありません。';
        ul.appendChild(li);
      }
    });
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',hidePast);
  else hidePast();
})();

/* h1が無いページ（トップ等）に、見た目を変えずh1を補う。生成側でh1が入ったら不要。 */
(function(){
  function addH1(){
    if(document.querySelector('h1')||!document.body)return;
    var h=document.createElement('h1');
    h.textContent=(document.title||'関西子育てマップ').split('｜')[0];
    h.style.cssText='position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap';
    document.body.insertBefore(h,document.body.firstChild);
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',addH1);
  else addH1();
})();

/* manifest参照を正しい実ファイル名 manifest.webmanifest にそろえる。
   参照が無いページ（トップ等）には補い、manifest.json を指していたら直す。
   生成側で静的に入ったら不要。 */
(function(){
  var m=document.querySelector('link[rel="manifest"]');
  if(m){if(/manifest\.json($|\?)/.test(m.getAttribute('href')||''))m.href='manifest.webmanifest';return;}
  var l=document.createElement('link');
  l.rel='manifest';l.href='manifest.webmanifest';
  (document.head||document.documentElement).appendChild(l);
})();
