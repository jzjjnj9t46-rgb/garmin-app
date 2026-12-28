// Ersatz für die Dashboard-Laufzeit von Claude: dash.calc, dash.data, dash.draw, dash.onData
(()=>{
const D={},calcs={},draws={},cache={},onDataFns=[];let loaded=false;
const get=id=>{
  if(!loaded)return{status:"loading",data:calcs[id]?null:[]};
  if(D[id]!==undefined)return{status:"ok",data:D[id]};
  if(calcs[id]){if(!(id in cache)){try{cache[id]=calcs[id].fn(...calcs[id].inputs.map(i=>get(i).data))}catch(e){console.error("calc",id,e);cache[id]=[]}}return{status:"ok",data:cache[id]}}
  return{status:"missing",data:[]}};
const runEl=el=>{const f=draws[el.dataset.draw];if(!f||el.closest("[hidden]"))return;
  try{if(typeof f==="object"){if(!el.__m)el.__m=f.mount?f.mount(el):{};f.update&&f.update(el,el.__m)}else f(el)}catch(e){console.error("draw",el.dataset.draw,e)}};
const runAll=root=>(root||document).querySelectorAll("[data-draw]").forEach(runEl);
const widths=new WeakMap();
const ro=new ResizeObserver(es=>{es.forEach(en=>{const el=en.target,w=Math.round(en.contentRect.width);if(widths.get(el)===w)return;const first=!widths.has(el);widths.set(el,w);if(!first&&loaded)runEl(el)})});
window.dash={colors:["#ff7a33","#38d3f5","#3ee08f","#9d8cff","#ff4f88","#ffc247"],
  calc:(id,o)=>{calcs[id]=o},loader(){},data:get,
  draw:(n,fn)=>{if(fn===undefined){if(loaded)document.querySelectorAll(`[data-draw="${n}"]`).forEach(runEl);return}draws[n]=fn},
  onData:fn=>{onDataFns.push(fn);try{fn()}catch(e){console.error(e)}},
  params:()=>({}),setParams(){},resetParams(){},setLink(){},refresh(){}};
// Frische Daten ohne Neuladen: Rechnungen neu, dann alles neu zeichnen
window.__gmNeu=data=>{Object.assign(D,data);Object.keys(cache).forEach(k=>delete cache[k]);onDataFns.forEach(f=>{try{f()}catch(e){console.error(e)}});runAll()};
window.__gmStart=data=>{
  Object.assign(D,data);loaded=true;
  onDataFns.forEach(f=>{try{f()}catch(e){console.error(e)}});
  runAll();
  document.querySelectorAll("[data-draw]").forEach(el=>ro.observe(el));
  new MutationObserver(ms=>ms.forEach(m=>{if(m.attributeName==="hidden"&&!m.target.hidden)requestAnimationFrame(()=>runAll(m.target))})).observe(document.body,{attributes:true,subtree:true,attributeFilter:["hidden"]});
  let t=0;window.addEventListener("resize",()=>{clearTimeout(t);t=setTimeout(()=>runAll(),150)});
};
})();
