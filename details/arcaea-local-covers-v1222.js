(function(){
'use strict';
if(window.__YMKF_ARCAEA_VERIFIED_20261214__)return;
window.__YMKF_ARCAEA_VERIFIED_20261214__=true;
const owns=(o,k)=>!!o&&Object.prototype.hasOwnProperty.call(o,k);
let covers=Object.create(null), ready=false;
const indexPromise=fetch('../data/rhythm/arc-cover-verified.json?v=20261214-verified',{cache:'no-cache'})
  .then(r=>{if(!r.ok)throw new Error('Arcaea cover index '+r.status);return r.json()})
  .then(d=>{if(d.schema!==1||!d.covers||typeof d.covers!=='object')throw new Error('Invalid cover index');covers=d.covers;ready=true;return covers})
  .catch(e=>{console.warn('[Arcaea verified covers]',e);ready=true;return covers});
const h=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const classes={PST:0,PRS:1,FTR:2,BYD:3,ETR:4};
function difficulty(x){
  const symbol=String(x?.difficultyName||'').toUpperCase(), n=String(x?.difficulty??'');
  if(/^[0-4]$/.test(n))return n;
  return owns(classes,symbol)?String(classes[symbol]):'';
}
function pick(x){
  const id=String(x?.songId||'');
  if(!owns(covers,id))return null;
  const p=covers[id], d=difficulty(x);
  if(!d)return null;
  // A known chart override is explicit, including null (unavailable).
  const a=owns(p.charts,d)?p.charts[d]:p.base;
  if(!a)return null;
  const local=typeof a.local==='string'&&/^\.\.\/assets\/arcaea_jackets\/verified\/[a-z0-9]+(?:-d[0-4])?\.webp$/.test(a.local)?a.local:'';
  const remote=typeof a.remote==='string'&&a.remote.startsWith('https://cdn.wikiwiki.jp/to/w/arcaea/')?a.remote:'';
  return local||remote?{local,remote}:null;
}
function placeholder(title,extra=''){
  return '<div class="song-jacket jacket-placeholder '+h(extra)+'" title="'+h(ready?'曲绘暂不可用：'+title:'正在加载曲绘')+'">♫</div>';
}
function renderJacket(x,extra=''){
  const a=pick(x),title=x?.title||x?.songId||'';
  if(!a)return placeholder(title,extra);
  return '<img class="song-jacket '+h(extra)+'" src="'+h(a.local||a.remote)+'" alt="'+h(title)+'" data-arc-songid="'+h(x?.songId||'')+'" data-arc-remote="'+h(a.local?a.remote:'')+'" loading="lazy" referrerpolicy="no-referrer" onerror="ymkfArcVerifiedCoverError(this)">';
}
window.ymkfArcVerifiedCoverError=function(img){
  if(!img)return;
  const u=img.dataset.arcRemote||'';
  if(u&&u.startsWith('https://cdn.wikiwiki.jp/to/w/arcaea/')&&img.getAttribute('src')!==u){
    img.dataset.arcRemote='';img.src=u;return;
  }
  // Never launch Fandom pageimages, search, or other legacy fallback.
  img.onerror=null;
  const div=document.createElement('div');div.className=img.className+' jacket-placeholder';div.textContent='♫';div.title='曲绘暂不可用：'+(img.alt||'');img.replaceWith(div);
};
window.ymkfArcJacketError=window.ymkfArcVerifiedCoverError;
function apply(d){
  let changed=false;
  for(const k of ['scores','best50','best30','best10','recent']){
    for(const x of (Array.isArray(d?.[k])?d[k]:[])){
      if(!x)continue;
      const a=pick(x),u=a?(a.local||a.remote):'';
      if(x.jacketUrl!==u){x.jacketUrl=u;changed=true}
    }
  }
  return changed;
}
function install(){
  if(typeof jacketHtml==='function')jacketHtml=renderJacket;
  if(typeof hydrateArcaeaCovers==='function'){
    // Do not call any previous hydrate implementation, even when an image is missing.
    hydrateArcaeaCovers=async function(d){await indexPromise;apply(d);return true};
  }
  window.ymkfArcJacketError=window.ymkfArcVerifiedCoverError;
}
install(); // suppress previously stored, unverified paths even before the index arrives
function finish(){
  install(); // supersede inline compatibility wrappers registered later in the document
  indexPromise.then(()=>{
    if(typeof DATA==='undefined'||!DATA)return;
    apply(DATA);
    for(const f of [typeof renderHero==='function'?renderHero:null,typeof renderScores==='function'?renderScores:null,typeof renderRecent==='function'?renderRecent:null]){
      try{if(f)f()}catch(e){console.warn('[Arcaea verified covers render]',e)}
    }
  });
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',finish,{once:true});else finish();
})();
