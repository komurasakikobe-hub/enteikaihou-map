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
