(function(){
'use strict';
if(window.__YMKF_ARCAEA_LOCAL_20261214__)return;
window.__YMKF_ARCAEA_LOCAL_20261214__=true;
const pinsPromise=fetch('../data/rhythm/arc-cover-pins.json?v=20261214',{cache:'no-cache'})
  .then(r=>{if(!r.ok)throw new Error('Local cover index '+r.status);return r.json()})
  .then(d=>d.covers||{}).catch(e=>{console.warn('[Arcaea local covers]',e);return {}});
function escapeHtml(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function lists(d){return ['scores','best50','best30','best10','recent'].flatMap(k=>Array.isArray(d?.[k])?d[k]:[])}
function isLocal(s){return typeof s==='string'&&s.startsWith('../assets/arcaea_jackets/')}
function apply(d,pins){
  let changed=false;
  for(const x of lists(d)){
    if(!x)continue;
    const p=Object.prototype.hasOwnProperty.call(pins,x.songId)?pins[x.songId]:null;
    if(!p)continue;
    const old=x.jacketUrl||'',byd=x.difficultyName==='BYD';
    const local=(byd&&p.bydLocal)|| (isLocal(old)?old:p.local);
    const remote=(byd&&p.bydRemote)||p.remote||(!isLocal(old)?old:'');
    const fallback=(byd&&p.bydRemote)?(p.local||p.remote):'';
    const u=local||old||remote;
    if(u!==old)changed=true;
    x.jacketUrl=u;
    x.__ymkfCoverFallback=[remote,fallback,p.remote].filter((v,i,a)=>v&&v!==u&&a.indexOf(v)===i);
  }
  return changed;
}
window.ymkfArcLocalCoverError=function(img){
  let links=[];
  try{links=JSON.parse(img.dataset.arcFallback||'[]')}catch(_){}
  const next=links.shift();
  if(next){img.dataset.arcFallback=JSON.stringify(links);img.src=next;return}
  // Only after both local art and verified fallbacks fail, use the existing page's recovery handler.
  if(typeof window.ymkfArcJacketError==='function'&&img.dataset.ymkfRepairing!=='1'){
    window.ymkfArcJacketError(img);return;
  }
  img.onerror=null;const div=document.createElement('div');div.className=img.className+' jacket-placeholder';div.textContent='♫';div.title='曲绘暂时不可用';img.replaceWith(div);
};
function install(){
  if(typeof jacketHtml!=='function')return;
  jacketHtml=function(x,extra=''){
    const u=x?.jacketUrl||'',sid=x?.songId||'',title=x?.title||sid;
    if(!u)return '<div class="song-jacket jacket-placeholder '+escapeHtml(extra)+'" data-arc-songid="'+escapeHtml(sid)+'" data-arc-title="'+escapeHtml(title)+'">♫</div>';
    return '<img class="song-jacket '+escapeHtml(extra)+'" src="'+escapeHtml(u)+'" alt="'+escapeHtml(title)+'" data-arc-songid="'+escapeHtml(sid)+'" data-arc-title="'+escapeHtml(title)+'" data-arc-fallback="'+escapeHtml(JSON.stringify(x.__ymkfCoverFallback||[]))+'" loading="lazy" referrerpolicy="no-referrer" onerror="ymkfArcLocalCoverError(this)">';
  };
}
function renderCovers(){for(const f of ['renderHero','renderScores','renderRecent']){try{if(f==='renderHero'&&typeof renderHero==='function')renderHero();if(f==='renderScores'&&typeof renderScores==='function')renderScores();if(f==='renderRecent'&&typeof renderRecent==='function')renderRecent()}catch(_){}}}
async function start(){
  install();
  // Install before any async cover recovery finishes: existing fallback routines never replace valid local art.
  if(typeof hydrateArcaeaCovers==='function'){
    const prior=hydrateArcaeaCovers;
    hydrateArcaeaCovers=async function(d){
      const pins=await pinsPromise;
      let changed=apply(d,pins);
      try{changed=!!(await prior(d))||changed}catch(_){}
      return apply(d,pins)||changed;
    };
  }
  const pins=await pinsPromise;
  for(let i=0;i<600;i++){
    if(typeof DATA!=='undefined'&&DATA){apply(DATA,pins);install();renderCovers();return}
    await new Promise(resolve=>setTimeout(resolve,100));
  }
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();
