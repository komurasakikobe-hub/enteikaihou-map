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

/* share-daretsu 2026-12-24 */
(function(){
try{
var CITIES=[['kobe','神戸市'],['nishinomiya','西宮市'],['ashiya','芦屋市'],['amagasaki','尼崎市'],['osaka','大阪市'],['himeji','姫路市'],['takarazuka','宝塚市'],['akashi','明石市'],['toyonaka','豊中市'],['higashiosaka','東大阪市']];
var file=(location.pathname.split('/').pop()||'index.html');
function cityOf(slug){for(var i=0;i<CITIES.length;i++)if(CITIES[i][0]===slug)return CITIES[i][1];return null;}
function shareUrl(){return location.origin+location.pathname+(location.search||'');}
function makeShare(){
var d=document.createElement('div');
d.className='ks-share';
d.style.cssText='display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:10px 0;';
var a=document.createElement('a');
a.textContent='LINEで送る';
a.href='https://social-plugins.line.me/lineit/share?url='+encodeURIComponent(shareUrl());
a.target='_blank';a.rel='noopener';
a.style.cssText='display:inline-block;background:#06C755;color:#fff;font-weight:700;text-decoration:none;padding:8px 16px;border-radius:999px;font-size:14px;';
var b=document.createElement('button');
b.type='button';b.textContent='URLをコピー';
b.style.cssText='background:#fff;color:#14532d;border:1px solid #14532d;font-weight:700;padding:8px 16px;border-radius:999px;font-size:14px;cursor:pointer;';
b.addEventListener('click',function(){
var u=shareUrl();
function done(){b.textContent='コピーしました';setTimeout(function(){b.textContent='URLをコピー';},2000);}
if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(u).then(done,function(){window.prompt('URLをコピーしてください',u);});}
else{window.prompt('URLをコピーしてください',u);}
});
d.appendChild(a);d.appendChild(b);
return d;
}
function insertAfter(el,node){if(el&&el.parentNode)el.parentNode.insertBefore(node,el.nextSibling);}
function init(){
try{document.querySelectorAll('img:not([loading])').forEach(function(img,i){if(i>2){img.loading='lazy';img.decoding='async';}});}catch(e){}
var h1=document.querySelector('h1');
var m=file.match(/^daretsu-([a-z]+)\.html$/);
if(m&&cityOf(m[1])&&h1&&!document.querySelector('.ks-daretsu-head')){
var name=cityOf(m[1]);
var sec=document.createElement('section');
sec.className='ks-daretsu-head';
var nav='';
CITIES.forEach(function(c){if(c[0]!==m[1])nav+='<a href="daretsu-'+c[0]+'.html" style="margin-right:10px;">'+c[1]+'のこども誰でも通園</a>';});
sec.innerHTML='<h2>'+name+' こども誰でも通園の対象年齢・利用方式・施設一覧</h2>'
+'<p>'+name+'でこども誰でも通園を実施する施設を、対象年齢（0歳・1歳・2歳）ごとにまとめています。各施設の利用方式（定期利用・柔軟利用）や受入月齢は施設一覧で確認できます。申込み方法や空き状況は各施設・市の公式案内をご確認ください。</p>'
+'<nav aria-label="他市のこども誰でも通園" style="line-height:2;">'+nav+'</nav>';
insertAfter(h1,sec);
sec.appendChild(makeShare());
}else if(file==='daretsu.html'&&h1){
insertAfter(h1,makeShare());
}else{
var slug=file.replace(/\.html$/,'');
var cname=cityOf(slug);
if(cname&&h1&&!document.querySelector('.ks-share')){
var p=document.createElement('p');
p.innerHTML='<a href="daretsu-'+slug+'.html" style="font-weight:700;">'+cname+'のこども誰でも通園（対象年齢・利用方式・施設一覧）を見る</a>';
insertAfter(h1,p);
insertAfter(p,makeShare());
}else if((file==='cities.html'||file==='next-cities.html')&&h1&&!document.querySelector('.ks-share')){
insertAfter(h1,makeShare());
}
}
function addDetailShare(){
document.querySelectorAll('button').forEach(function(btn){
if(btn.textContent.trim()==='共有'&&!btn.dataset.ksShare){
btn.dataset.ksShare='1';
var s=makeShare();s.style.display='inline-flex';s.style.margin='4px 0 4px 8px';
insertAfter(btn,s);
}
});
}
addDetailShare();
if(window.MutationObserver&&document.body){
var mo=new MutationObserver(function(){addDetailShare();});
mo.observe(document.body,{childList:true,subtree:true});
}
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);
else init();
}catch(e){}
})();
