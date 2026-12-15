/* Uređivanje izravno na stranici. Učitava se samo uz ?uredi u adresi. */
(function(){
const REPO='programeripol/studio54',BR='main',API='https://api.github.com/repos/'+REPO+'/contents/studio-a/';
const FILES={services:'data/services.json',staff:'data/staff.json',testimonials:'data/testimonials.json',gallery:'data/gallery.json',info:'data/info.json',categories:'data/categories.json',hours:'data/hours.json'};
let TOKEN='';try{TOKEN=localStorage.getItem('s54tok')||''}catch(e){}
const CAM='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8h3l1.5-2h7L17 8h3v11H4z"/><circle cx="12" cy="13" r="3.5"/></svg>',BIN='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/></svg>';
const MOVE='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v18M3 12h18M12 3l-3 3M12 3l3 3M12 21l-3-3M12 21l3-3M3 12l3-3M3 12l3 3M21 12l-3-3M21 12l-3 3"/></svg>';
const E={};let saving=false;
const hdr=()=>({Authorization:'Bearer '+TOKEN,Accept:'application/vnd.github+json'});
const b64u=s=>btoa(unescape(encodeURIComponent(s)));
const u8=b=>new TextDecoder().decode(Uint8Array.from(atob(b.replace(/\n/g,'')),c=>c.charCodeAt(0)));
const slug=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'slika';
async function load(k){
  const r=await fetch(API+FILES[k]+'?ref='+BR+'&t='+Date.now(),{headers:hdr(),cache:'no-store'});
  if(!r.ok)throw new Error(r.status);
  const j=await r.json(),data=JSON.parse(u8(j.content));
  E[k]={data,sha:j.sha,orig:JSON.stringify(data)};
}
let WHO='';try{WHO=localStorage.getItem('s54name')||''}catch(e){}
async function put(path,content,sha,msg){
  const body={message:msg+(WHO?' ['+WHO+']':''),content,branch:BR};if(sha)body.sha=sha;
  if(WHO)body.author={name:WHO,email:'uredjivanje@kuzis.invalid'};
  const r=await fetch(API+path,{method:'PUT',headers:{...hdr(),'Content-Type':'application/json'},body:JSON.stringify(body)});
  if(!r.ok)throw new Error(r.status);return (await r.json()).content.sha;
}
function resize(file){return new Promise((res,rej)=>{const fr=new FileReader();fr.onerror=rej;fr.onload=()=>{const im=new Image();im.onerror=rej;im.onload=()=>{
  const m=1600,s=Math.min(1,m/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.round(im.width*s);c.height=Math.round(im.height*s);
  c.getContext('2d').drawImage(im,0,0,c.width,c.height);res(c.toDataURL('image/webp',.85))};im.src=fr.result};fr.readAsDataURL(file)})}
const css=document.createElement('style');
css.textContent=`
[data-e]{outline:1.5px dashed rgba(155,111,118,.9);outline-offset:3px;cursor:text;min-width:24px;-webkit-user-select:text;user-select:text}
[data-e]:focus{outline:2px solid #9B6F76;background:rgba(155,111,118,.14)}
.kz-top,.mcta{display:none!important}
.ed-b{font:500 15px Jost,system-ui,sans-serif;min-height:44px;padding:0 14px;border:1px solid #2B2A2E;background:#2B2A2E;color:#FAF6EF;border-radius:2px;cursor:pointer;line-height:1}
.ed-b,.ed-b.alt,.ed-b.x{background:#2B2A2E!important;color:#fff!important;border:1px solid #2B2A2E!important;border-radius:8px!important;font-weight:500;letter-spacing:.01em;box-shadow:0 2px 6px rgba(43,42,46,.22);opacity:1;transition:background .2s}
.ed-b:hover,.ed-b.alt:hover,.ed-b.x:hover{background:#9B6F76!important;border-color:#9B6F76!important}
.ed-b[disabled]{background:#8A868C!important;border-color:#8A868C!important;box-shadow:none;cursor:default}
.ed-bar .ed-b.sv{background:#9B6F76!important;border-color:#9B6F76!important}.ed-bar .ed-b.sv[disabled]{background:#C9BEC3!important;border-color:#C9BEC3!important}
.ed-ov{position:absolute;inset:0;display:flex;gap:10px;align-items:center;justify-content:center;z-index:5;pointer-events:none!important}.ed-ov .ed-b{pointer-events:auto!important}.ed-ov .ed-b{flex:0 0 44px;width:44px;padding:0;display:grid;place-items:center;border-radius:8px;box-shadow:0 2px 10px rgba(43,42,46,.25)}.ed-ov svg{width:20px;height:20px}
.gal a,.mem-img{position:relative}.pr h4[data-e]{margin-bottom:8px}.pr small[data-e]{display:inline-block;padding:2px 4px}
.ed-add{display:flex;margin:14px auto 0;width:min(92%,420px);align-items:center;justify-content:center;gap:8px;min-width:200px;width:auto;padding:0 22px}
.ed-bar{position:fixed;left:0;right:0;bottom:0;z-index:99999;background:#FAF6EF;border-top:1px solid #E6DCD8;padding:10px 14px calc(10px + env(safe-area-inset-bottom));display:flex;flex-wrap:wrap;gap:8px;align-items:center;font:400 15px Jost,system-ui,sans-serif;color:#2B2A2E}
.ed-bar .m{flex:1 1 calc(100% - 60px);line-height:1.25}.ed-bar .ed-b{flex:1}.ed-bar .m.ok{color:#2f6b3f}.ed-bar .m.bad{color:#a33a2c}
.ed-login{position:fixed;inset:0;z-index:100000;background:rgba(43,42,46,.55);display:flex;align-items:center;justify-content:center;padding:20px}
.ed-login div{background:#FAF6EF;max-width:380px;width:100%;padding:22px;border-radius:4px;font:400 16px Jost,system-ui,sans-serif;color:#2B2A2E}
.ed-login input{width:100%;min-height:48px;font:400 16px Jost;padding:0 12px;border:1px solid #E6DCD8;background:#fff;margin:10px 0;border-radius:2px}
body{padding-bottom:130px}
body.ed-on .hero{min-height:calc(100svh - 150px)}
body.ed-on .hero-bg img{animation:none!important;transform:none!important}
body.ed-on .hero-act>.btn{display:none!important}
.ed-ask,.ed-ask>div{opacity:1!important}
.ed-ask{position:fixed;inset:0;z-index:100001;background:rgba(43,42,46,.5);display:flex;align-items:center;justify-content:center;padding:20px}
.ed-ask>div{background:#FAF6EF;max-width:380px;width:100%;padding:22px;border-radius:12px;font:400 16px Jost,system-ui,sans-serif;color:#2B2A2E;box-shadow:0 20px 60px rgba(0,0,0,.35)}
.ed-ask b{display:block;font-weight:500;font-size:19px;line-height:1.3}.ed-ask p{margin:10px 0 18px;font-size:14.5px;color:#6E4A52;line-height:1.45}
.ed-ask .r{display:flex;gap:10px}.ed-ask .ed-b{flex:1}.ed-ask .ed-danger{background:#a33a2c!important;border-color:#a33a2c!important}.ed-ask .ed-danger:hover{background:#7f2a1f!important;border-color:#7f2a1f!important}
.ed-del{display:inline-grid;place-items:center;width:30px;height:30px;padding:0;margin-left:10px;vertical-align:middle;border:1px solid #2B2A2E;border-radius:8px;background:#2B2A2E;color:#fff;cursor:pointer}
.ed-del{opacity:1!important}
.ed-del:hover{background:#9B6F76;border-color:#9B6F76}.ed-del svg{width:16px;height:16px}
.ed-del.lb{display:flex;align-items:center;justify-content:center;gap:8px;width:auto;height:44px;padding:0 22px;margin:14px auto 0;font:500 15px Jost,system-ui,sans-serif}.ed-del.lb svg{width:18px;height:18px}
body.ed-on #ptabs .tab{display:inline-flex;align-items:center;gap:10px;padding-right:12px}
body.ed-on #ptabs .tab .ed-del{width:24px;height:24px;margin:0;border-radius:6px}body.ed-on #ptabs .tab .ed-del svg{width:13px;height:13px}
body.ed-on #ptabs .ed-add{align-self:center}
.tg-w{position:relative;display:inline-flex}
.tg-x{position:absolute;top:-9px;right:-9px;width:20px;height:20px;padding:0;border:0;border-radius:50%;background:#9B6F76;color:#fff;font:600 15px/1 Jost,system-ui,sans-serif;display:grid;place-items:center;cursor:pointer;z-index:2;box-shadow:0 1px 4px rgba(0,0,0,.4)}
.tg-x:hover{background:#a33a2c}
body.ed-on .tst-track{display:block!important;transform:none!important}
body.ed-on .tst-main{grid-template-columns:minmax(0,1fr)!important}
body.ed-on .tst-main>div{overflow:visible!important}
body.ed-on .tst-arrow,body.ed-on .tst-count{display:none!important}
body.ed-on .tst-i{min-width:0!important;border:1px solid #E6DCD8;border-radius:12px;padding:20px 20px 8px;margin-bottom:16px;background:rgba(255,255,255,.5)}
body.ed-on .tst-i blockquote{font-size:clamp(19px,2.2vw,28px);max-width:none}
body.ed-on .tst-i cite{margin-top:14px}
body.ed-on .team{align-items:stretch}
.mem>.ed-del.lb{margin:14px 0 0}
body.ed-on .mem{display:flex;flex-direction:column}
body.ed-on .mem-img{overflow:visible;display:flex;flex-direction:column;flex:1 1 auto;background:transparent;cursor:default}
body.ed-on .mem-img img{margin:0!important;border-radius:12px 12px 0 0;flex:0 0 auto}
body.ed-on .mem:hover .mem-img img{transform:none}
body.ed-on .mem-ov{flex:1 1 auto;position:static!important;opacity:1!important;background:#1F1E22;padding:16px!important;min-height:250px;box-sizing:border-box;justify-content:flex-start!important;border-radius:0 0 12px 12px;display:flex;flex-direction:column;gap:12px}
body.ed-on .mem-ov .tags{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:0}
body.ed-on .mem-ov .tags span[data-tag]{min-width:30px;cursor:text}
body.ed-on .mem-ov .ed-tagadd{background:#9B6F76!important;border-color:#9B6F76!important;color:#fff!important}
body.ed-on .mem-ov .tags span[data-tag]:focus{outline:none;border:1px solid #9B6F76;background:rgba(155,111,118,.2)}
.ed-tagadd{min-height:34px!important;padding:0 14px!important;font-size:13px!important}
body.ed-on .cat-h[data-c],body.ed-on div.cat-h{cursor:pointer}
.ed-mvo{position:absolute;z-index:4;cursor:grab;touch-action:none;outline:3px dashed #fff;outline-offset:-6px;background:rgba(155,111,118,.12);display:flex;align-items:flex-start;justify-content:center;pointer-events:auto!important}
.ed-mvo span{margin-top:90px;background:#2B2A2E;color:#fff;font:500 14px Jost,system-ui,sans-serif;padding:8px 12px;border-radius:8px;pointer-events:none}
.ed-mvo:active{cursor:grabbing}
.mem-img>.ed-ov{bottom:auto;aspect-ratio:4/5;z-index:6}
body.ed-on .mem-ov{position:static;opacity:1;background:#1F1E22;padding:16px;min-height:230px;box-sizing:border-box;justify-content:flex-start}
body.ed-on .mem-img{overflow:visible;cursor:default}
body.ed-on .mem-img img{margin:0}
body.ed-on:not(.ed-nodim) img[data-eimg]{filter:brightness(.62)}
.ed-hr,.ed-hr *{opacity:1!important}
.ed-hr{position:fixed;inset:0;z-index:99990;background:rgba(43,42,46,.55);display:flex;align-items:flex-start;justify-content:center;overflow-y:auto;padding:16px 10px 90px;font:400 15px Jost,system-ui,sans-serif;color:#2B2A2E}
.ed-hr>div{background:#FAF6EF;border-radius:12px;width:min(760px,100%);padding:18px 16px;box-sizing:border-box}
.ed-hr h3{margin:0 0 4px;font:500 22px Jost,system-ui,sans-serif}.ed-hr h4{margin:22px 0 8px;font:500 17px Jost,system-ui,sans-serif;border-top:1px solid #E6DCD8;padding-top:16px}
.ed-hr p{margin:0 0 8px;color:#57545A;font-size:14px}
.ed-hr .row{display:grid;grid-template-columns:44px 1fr 1fr;gap:6px;align-items:center;margin-bottom:6px}
.ed-hr .row b,.ed-hr .row2 b{font-weight:500}.ed-hr .row2{display:grid;grid-template-columns:44px 1fr;gap:6px;align-items:center;margin-bottom:6px}
.ed-hr input,.ed-hr select{font:inherit;padding:9px 10px;border:1px solid #CDBFAB;border-radius:8px;background:#fff;min-width:0;box-sizing:border-box;width:100%}
.ed-hr input.bad{border-color:#A33A2C;background:#fbeeea}
.ed-hr .off{display:grid;grid-template-columns:1fr 1fr;gap:6px;border:1px solid #E6DCD8;border-radius:10px;padding:10px;margin-bottom:8px;background:#fff}
.ed-hr .off .full{grid-column:1/-1}
.ed-hr .chk{display:flex;gap:8px;align-items:center;margin:6px 0 10px}.ed-hr .chk input{width:auto}
.ed-hr .top{display:flex;gap:8px;justify-content:space-between;align-items:center;margin-bottom:8px}
.ed-hr .top .ed-b{flex:0 0 auto}

.ed-fmt{position:fixed;left:0;right:0;z-index:99998;background:#FAF6EF;border-top:1px solid #E6DCD8;box-shadow:0 -6px 18px rgba(43,42,46,.12);padding:10px 14px;display:none;flex-wrap:wrap;gap:8px;align-items:center;font:400 15px Jost,system-ui,sans-serif;color:#2B2A2E}
.ed-fmt .t{flex:1 1 100%;font-weight:500}.ed-fmt .ed-b{flex:0 0 auto;min-width:44px}
.ed-fmt .sz{min-width:64px;text-align:center}
.ed-sw{width:44px;height:44px;border:2px solid #E6DCD8;border-radius:2px;cursor:pointer;padding:0}
.ed-sw.on{border-color:#2B2A2E}
.ed-hist{position:fixed;inset:0;z-index:100001;background:rgba(43,42,46,.55);overflow-y:auto;overflow-x:hidden;display:flex;padding:16px}
.ed-hist>div{margin:auto;background:#FAF6EF;max-width:520px;width:100%;padding:18px;border-radius:4px;font:400 16px Jost,system-ui,sans-serif;color:#2B2A2E;pointer-events:auto}
.ed-hist h3{margin:0 0 4px;font:500 22px Jost,system-ui,sans-serif}.ed-hist p{margin:0 0 12px;color:#57545A;line-height:1.4}
.ed-hi{border-top:1px solid #E6DCD8;padding:12px 0;display:flex;gap:10px;align-items:center}
.ed-hi .w{flex:1;line-height:1.35;min-width:0}.ed-hi .w b{display:block;font-weight:500}.ed-hi .w small{color:#57545A;font-size:14px}
.ed-hi .tag{display:inline-block;font-size:13px;color:#2f6b3f;border:1px solid #2f6b3f;padding:1px 6px;margin-top:3px}
.ed-hist input{width:100%;min-height:48px;font:400 16px Jost;padding:0 12px;border:1px solid #E6DCD8;background:#fff;margin:10px 0;border-radius:2px;box-sizing:border-box}body.ed-on *,body.ed-on *::before,body.ed-on *::after{transition-duration:.01ms!important;transition-delay:0s!important;animation-duration:.01ms!important;animation-delay:0s!important;animation-iteration-count:1!important}
body.ed-on .rv{opacity:1!important;transform:none!important}
body.ed-on *{pointer-events:none}
body.ed-on .cat-h,body.ed-on .cat-h *,body.ed-on .tg-x,body.ed-on .ed-del,body.ed-on .ed-ask,body.ed-on .ed-ask *,body.ed-on [data-e],body.ed-on [data-eimg],body.ed-on .ed-b,body.ed-on .ed-bar,body.ed-on .ed-bar *,body.ed-on .ed-login,body.ed-on .ed-login *,body.ed-on .ed-ov,body.ed-on .ed-ov *,body.ed-on .ed-add,body.ed-on #ptabs,body.ed-on #ptabs *,body.ed-on .ed-fmt,body.ed-on .ed-fmt *,body.ed-on .ed-hist,body.ed-on .ed-hist *,body.ed-on .ed-hr,body.ed-on .ed-hr *{pointer-events:auto}
body:not(.ed-nodim) .ed-dim{opacity:.6}
body.ed-on .hero-bg img{opacity:.95!important}body.ed-on .hero::after,body.ed-on .hero::before{opacity:.3}
.ed-lb{opacity:0;transition:opacity .15s ease;position:absolute;z-index:9990;pointer-events:none;background:#FAF6EF;color:#6E4A52;border:1px solid #D9C7A6;font:500 10.5px/1.2 Jost,system-ui,sans-serif!important;padding:2px 5px;border-radius:2px;white-space:nowrap;letter-spacing:.02em;max-width:calc(100vw - 8px);overflow:hidden;text-overflow:ellipsis}
.ed-tg span[data-tag]{color:#FAF6EF!important;opacity:1!important;outline:1.5px dashed rgba(155,111,118,.9);outline-offset:2px;cursor:text;min-width:28px;display:inline-block}
body.ed-on:not(.ed-nodim):has([data-e],[data-eimg])>*:not(:has([data-e],[data-eimg])):not([data-e]):not([data-eimg]):not(.ed-b):not(.ed-bar):not(.ed-login):not(.ed-ov):not(.ed-add):not(.ed-fmt):not(.ed-hist):not(.ed-lb):not(#ptabs):not(script):not(style):not(input),
body.ed-on:not(.ed-nodim) :has([data-e],[data-eimg])>*:not(:has([data-e],[data-eimg])):not([data-e]):not([data-eimg]):not(.ed-b):not(.ed-bar):not(.ed-login):not(.ed-ov):not(.ed-add):not(.ed-fmt):not(.ed-hist):not(.ed-lb):not(#ptabs):not(script):not(style):not(input){opacity:.6}`;
document.head.appendChild(css);
let bar,msgEl,saveBtn,undoBtn,fileIn,pick=null;
const UND=[];
function pushU(fn){UND.push(fn);if(undoBtn)undoBtn.disabled=false}
function undo(){const fn=UND.pop();if(fn)fn();undoBtn.disabled=!UND.length;touch()}
const dirty=()=>Object.keys(E).some(k=>JSON.stringify(E[k].data)!==E[k].orig);
function status(t,c){msgEl.textContent=t;msgEl.className='m '+(c||'')}
function touch(){saveBtn.disabled=!dirty()||saving;if(dirty()&&!saving)status('Imate nespremljene promjene.')}
const num=t=>parseInt(String(t).replace(/\D/g,''),10)||0;
function refit(el,obj,key){const sz=obj[key+'_size'];el.style.fontSize=sz?sz+'px':'';if(window.s54fit)s54fit(el,sz?+sz:0)}
function applyText(el,obj,f,t){
  el.textContent=t;obj[f]='num' in el.dataset?num(t):t.trim();
  document.querySelectorAll('[data-e]').forEach(o=>{if(o.dataset.e!==el.dataset.e||o===el)return;o.textContent=t;
    if('tel' in o.dataset)o.href='tel:'+t.replace(/[^+\d]/g,'');if('mail' in o.dataset)o.href='mailto:'+t.trim()});
  if('tel' in el.dataset)el.href='tel:'+t.replace(/[^+\d]/g,'');if('mail' in el.dataset)el.href='mailto:'+t.trim();
  if('fmt' in el.dataset)refit(el,obj,f);
}
function bind(el,k,obj,f){
  el.contentEditable=(function(){el.contentEditable='plaintext-only';return el.contentEditable==='plaintext-only'?'plaintext-only':'true'})();
  el.spellcheck=false;let start='';
  el.addEventListener('focus',()=>{start=el.textContent});
  el.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();el.blur()}});
  el.addEventListener('input',()=>{const mx=+el.dataset.max||0;
    if(mx&&el.textContent.length>mx){el.textContent=el.textContent.slice(0,mx);const r=document.createRange();r.selectNodeContents(el);r.collapse(false);const sl=getSelection();sl.removeAllRanges();sl.addRange(r)}
    applyText2(el,obj,f);touch()});
  function applyText2(el,obj,f){const t=el.textContent;obj[f]='num' in el.dataset?num(t):t.trim();
    document.querySelectorAll('[data-e]').forEach(o=>{if(o.dataset.e!==el.dataset.e||o===el)return;o.textContent=t;
      if('tel' in o.dataset)o.href='tel:'+t.replace(/[^+\d]/g,'');if('mail' in o.dataset)o.href='mailto:'+t.trim()});
    if('fmt' in el.dataset)refit(el,obj,f)}
  if('num' in el.dataset)el.addEventListener('blur',()=>{const n=num(el.textContent);obj[f]=n;const tx=f==='price'?(n===0?'Besplatno':n+' €'):n+' min';el.textContent=tx;document.querySelectorAll('[data-e]').forEach(o=>{if(o!==el&&o.dataset.e===el.dataset.e)o.textContent=tx})});
  el.addEventListener('blur',()=>{const was=start,now=el.textContent;if(was===now)return;start=now;
    pushU(()=>{applyText(el,obj,f,was)})});
}
function bindAll(root){
  root.querySelectorAll('[data-e]').forEach(el=>{
    if(el._b)return;el._b=1;const [k,i,f]=el.dataset.e.split('.');const obj=E[k]&&E[k].data.items[+i];if(obj)bind(el,k,obj,f)});
  root.querySelectorAll('[data-eimg]').forEach(img=>{
    if(img._b)return;img._b=1;const [k,i,f0]=img.dataset.eimg.split('.');const f=f0||'img';const obj=E[k]&&E[k].data.items[+i];if(!obj)return;
    const host=img.parentElement,ov=document.createElement('div');ov.className='ed-ov';
    const ch=document.createElement('button');ch.className='ed-b alt';ch.innerHTML=CAM;ch.title=ch.ariaLabel='Zamijeni fotografiju';ch.type='button';
    ch.onclick=ev=>{ev.preventDefault();ev.stopPropagation();pick={img,obj,f};fileIn.click()};ov.appendChild(ch);
    const mv=document.createElement('button');mv.className='ed-b alt';mv.type='button';mv.innerHTML=MOVE;mv.title=mv.ariaLabel='Namjesti položaj fotografije';
    mv.onclick=ev=>{ev.preventDefault();ev.stopPropagation();moveMode(img,obj,f+'_pos',mv)};if(k!=='gallery')ov.insertBefore(mv,ch);
    if(k==='gallery'){const rm=document.createElement('button');rm.className='ed-b x';rm.innerHTML=BIN;rm.title=rm.ariaLabel='Ukloni fotografiju';rm.type='button';
      rm.onclick=ev=>{ev.preventDefault();ev.stopPropagation();ask('Ukloniti ovu fotografiju?',()=>{
        const a=E.gallery.data.items,ix=a.indexOf(obj),nx=host.nextSibling,par=host.parentNode;a.splice(ix,1);host.remove();touch();pushU(()=>{a.splice(ix,0,obj);par.insertBefore(host,nx)})},'Ukloni')};ov.appendChild(rm)}
    if(img.closest('.hero-bg')){const act=document.querySelector('.hero-act')||document.querySelector('.hero');ov.style.cssText='position:static;inset:auto;z-index:7;padding:0;min-height:52px';act.appendChild(ov)}
    else host.appendChild(ov)});
}
let mvOn=null;
function moveMode(img,obj,key,btn){
  if(mvOn){const was=mvOn.img;mvOn.stop();if(was===img)return}
  const hero=!!img.closest('.hero-bg'),host=hero?document.querySelector('.hero'):img.parentElement;
  const o=document.createElement('div');o.className='ed-mvo';
  if(hero)o.style.cssText='inset:0';else o.style.cssText='left:'+img.offsetLeft+'px;top:'+img.offsetTop+'px;width:'+img.offsetWidth+'px;height:'+img.offsetHeight+'px';
  o.innerHTML='<span>Povucite sliku. Dodirnite ikonu da završite.</span>';host.appendChild(o);btn.style.background='#9B6F76';btn.style.color='#fff';
  const parse=()=>{const m=(img.style.objectPosition||getComputedStyle(img).objectPosition).match(/([\d.]+)%\s+([\d.]+)%/);return m?[+m[1],+m[2]]:[50,50]};
  let st=null;const old=obj[key];
  o.addEventListener('pointerdown',e=>{o.setPointerCapture(e.pointerId);st={x:e.clientX,y:e.clientY,p:parse()};e.preventDefault()});
  o.addEventListener('pointermove',e=>{if(!st)return;const r=img.getBoundingClientRect(),cw=hero?img.parentElement.clientWidth:img.clientWidth,ch=hero?img.parentElement.clientHeight:img.clientHeight,
      nw=img.naturalWidth||cw,nh=img.naturalHeight||ch,sc=Math.max(cw/nw,ch/nh),ox=nw*sc-cw,oy=nh*sc-ch,cl=v=>Math.max(0,Math.min(100,v));
    const x=ox>1?cl(st.p[0]-(e.clientX-st.x)/ox*100):st.p[0],y=oy>1?cl(st.p[1]-(e.clientY-st.y)/oy*100):st.p[1];
    img.style.objectPosition=x.toFixed(1)+'% '+y.toFixed(1)+'%'});
  const end=()=>{if(!st)return;st=null;const v=img.style.objectPosition;if(v&&v!==old){const prev=old;obj[key]=v;pushU(()=>{if(prev){obj[key]=prev;img.style.objectPosition=prev}else{delete obj[key];img.style.objectPosition=''}});touch()}};
  o.addEventListener('pointerup',end);o.addEventListener('pointercancel',end);
  mvOn={img,stop(){o.remove();btn.style.background='';btn.style.color='';mvOn=null}};
}
function ask(msg,fn,ok){
  const o=document.createElement('div');o.className='ed-ask';
  o.innerHTML='<div role="alertdialog" aria-modal="true"><b></b><p>Promjena se sprema tek kad kliknete Spremi. Do tada je možete vratiti gumbom Natrag.</p><div class="r"></div></div>';
  o.querySelector('b').textContent=msg;const r=o.querySelector('.r'),close=()=>o.remove();
  const no=document.createElement('button');no.type='button';no.className='ed-b';no.textContent='Odustani';no.onclick=close;
  const yes=document.createElement('button');yes.type='button';yes.className='ed-b ed-danger';yes.textContent=ok||'Obriši';yes.onclick=()=>{close();fn()};
  r.append(no,yes);o.addEventListener('click',e=>{if(e.target===o)close()});document.body.appendChild(o);no.focus()}
function delb(label,fn,lb,msg){const b=document.createElement('button');b.type='button';b.className='ed-del'+(lb?' lb':'');b.innerHTML=lb?BIN+'<span>'+label+'</span>':BIN;b.title=b.ariaLabel=label;b.onclick=ev=>{ev.preventDefault();ev.stopPropagation();ask(msg||'Obrisati?',fn)};return b}
function xbtn(label,fn){const b=document.createElement('button');b.type='button';b.className='ed-b x';b.textContent=label;b.style.marginTop='8px';b.onclick=ev=>{ev.preventDefault();ev.stopPropagation();fn()};return b}
const STAFF_PH="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 500'%3E%3Crect width='400' height='500' fill='%23E7DACA'/%3E%3Ccircle cx='200' cy='190' r='72' fill='%23CBB89F'/%3E%3Cpath d='M60 500c0-92 62-150 140-150s140 58 140 150z' fill='%23CBB89F'/%3E%3C/svg%3E";
function staffUi(){
  const team=document.querySelector('.team');if(!team||!E.staff)return;
  const SA=()=>E.staff.data.items,so=document.getElementById('staffOpts');let uidN=0;
  const sync=()=>{if(!so)return;[...so.children].slice(1).forEach(x=>x.remove());
    SA().forEach(s=>{const b=document.createElement('button');b.type='button';b.className='opt';b.dataset.id=s.id||slug(s.name);b.setAttribute('aria-pressed','false');
      b.innerHTML='<span class="lbl"><span class="t"></span><span class="m"></span></span>';b.querySelector('.t').textContent=s.name||'';b.querySelector('.m').textContent=s.role||'';so.appendChild(b)})};
  let st=0;const soon=()=>{clearTimeout(st);st=setTimeout(sync,150)};
  document.addEventListener('input',e=>{if(e.target.closest&&e.target.closest('[data-e^="staff."]'))soon()});
  const del=(obj,card)=>ask('Ukloniti frizerku "'+(obj.name||'')+'" iz tima i rezervacije?',()=>{
    const a=SA(),ix=a.indexOf(obj);if(ix<0)return;const par=card.parentNode,nx=card.nextSibling;
    a.splice(ix,1);card.remove();sync();touch();
    pushU(()=>{a.splice(ix,0,obj);par.insertBefore(card,nx&&nx.parentNode===par?nx:null);sync()})},'Ukloni');
  const addDel=(card,obj)=>{const b=delb('Ukloni frizerku',()=>{},true);b.onclick=ev=>{ev.preventDefault();ev.stopPropagation();del(obj,card)};card.appendChild(b)};
  team.querySelectorAll('.mem').forEach(card=>{const h=card.querySelector('h3[data-e]');if(!h)return;const obj=SA()[+h.dataset.e.split('.')[1]];if(obj)addDel(card,obj)});
  const add=document.createElement('button');add.type='button';add.className='ed-b alt ed-add';add.textContent='+ Dodaj frizerku';
  add.onclick=()=>{
    const obj={name:'Nova frizerka',role:'Frizerka',img:'',bio:'Kratki opis frizerke.',tags:[]},key='n'+Date.now().toString(36)+(uidN++);SA().push(obj);const idx=SA().length-1;
    const card=document.createElement('article');card.className='mem';
    card.innerHTML='<div class="mem-img" data-ini=""><img data-eimg="staff.'+idx+'.img" alt="Frizerka" loading="lazy"><div class="mem-ov"><p></p><div class="tags"></div></div></div><h3></h3><div class="role"></div>';
    card.querySelector('img').src=STAFF_PH;
    const f=[['p','bio'],['h3','name'],['.role','role']];
    f.forEach(([sel,fk])=>{const el=card.querySelector(sel);el.textContent=obj[fk];el.dataset.e='staff.'+key+'.'+fk;bind(el,'staff',obj,fk);el._b=1});
    team.appendChild(card);bindAll(card);tagsCard(card,obj);addDel(card,obj);sync();touch();
    pushU(()=>{const a=SA();a.splice(a.indexOf(obj),1);card.remove();sync()});
    card.scrollIntoView({block:'center',behavior:'smooth'})};
  team.insertAdjacentElement('afterend',add);
}
function faqUi(){
  document.querySelectorAll('.faq-i').forEach(d=>{d.open=true;const sm=d.querySelector('summary');
    sm.addEventListener('click',e=>{if(e.target.closest('[data-e]'))e.preventDefault()});
    sm.addEventListener('keydown',e=>{if(e.target.closest&&e.target.closest('[data-e]'))e.stopPropagation()},true)});
}
function listsUi(){
  const tabs=document.getElementById('ptabs'),panels=document.getElementById('ppanels'),root=document.getElementById('svcOpts');
  if(!tabs||!panels||!E.categories||!E.services)return;
  const SA=()=>E.services.data.items,CA=()=>E.categories.data.items;
  const V={svc:new Map(),cat:new Map()};let UID=0;const uid=()=>'n'+Date.now().toString(36)+(UID++);
  const plistOf=id=>panels.querySelector('.plist[data-cat="'+id+'"]'),bookCat=id=>root&&root.querySelector('.cat[data-c="'+id+'"]');
  const CHEV=root&&root.querySelector('.cat-h svg')?root.querySelector('.cat-h svg').outerHTML:'';
  const asDiv=b=>{const d=document.createElement('div');[...b.attributes].forEach(x=>d.setAttribute(x.name,x.value));d.setAttribute('role','button');d.tabIndex=0;while(b.firstChild)d.appendChild(b.firstChild);b.replaceWith(d);return d};
  const bd=(el,k,obj,f,key)=>{el.dataset.e=k+'.'+key+'.'+f;bind(el,k,obj,f);el._b=1};
  const addBtn=(txt,fn)=>{const b=document.createElement('button');b.type='button';b.className='ed-b alt ed-add';b.textContent=txt;b.onclick=ev=>{ev.preventDefault();ev.stopPropagation();fn()};return b};
  const ins=(el,par,before)=>par.insertBefore(el,before&&before.parentNode===par?before:null);
  /* ---- usluge ---- */
  const mkRow=(obj,key)=>{const d=document.createElement('div');d.className='pr';
    d.innerHTML='<div><h4></h4><small data-num></small></div><b data-num></b>';
    const h=d.querySelector('h4'),sm=d.querySelector('small'),b=d.querySelector('b');
    h.textContent=obj.name;sm.textContent=obj.dur+' min';b.textContent=obj.price?obj.price+' €':'Besplatno';
    bd(h,'services',obj,'name',key);bd(sm,'services',obj,'dur',key);bd(b,'services',obj,'price',key);
    sm.insertAdjacentElement('afterend',delb('Obriši uslugu',()=>delSvc(obj),false,'Obrisati ovu uslugu?'));return d};
  const mkOpt=(obj,key)=>{const o=document.createElement('div');o.className='opt opt-multi';o.dataset.id=obj.id||slug(obj.name);o.setAttribute('role','button');o.tabIndex=0;o.setAttribute('aria-pressed','false');
    o.innerHTML='<span class="tick"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6"><path d="M20 6L9 17l-5-5"/></svg></span><span class="lbl"><span class="t"></span><span class="m" data-num></span></span><span class="p" data-num></span>';
    const t=o.querySelector('.t'),m=o.querySelector('.m'),p=o.querySelector('.p');
    t.textContent=obj.name;m.textContent=obj.dur+' min';p.textContent=obj.price?obj.price+' €':'Besplatno';
    bd(t,'services',obj,'name',key);bd(m,'services',obj,'dur',key);bd(p,'services',obj,'price',key);
    o.appendChild(delb('Obriši uslugu',()=>delSvc(obj),false,'Obrisati ovu uslugu?'));return o};
  const delSvc=obj=>{const a=SA(),ix=a.indexOf(obj);if(ix<0)return;const v=V.svc.get(obj)||{};
    const pos=[v.row,v.opt].map(el=>el?{el,par:el.parentNode,nx:el.nextSibling}:null);
    a.splice(ix,1);[v.row,v.opt].forEach(x=>x&&x.remove());touch();
    pushU(()=>{a.splice(ix,0,obj);pos.forEach(p=>p&&ins(p.el,p.par,p.nx))})};
  const addSvc=catId=>{const obj={name:'Nova usluga',price:0,dur:30,cat:catId},key=uid(),v={};SA().push(obj);
    const pl=plistOf(catId),bc=bookCat(catId);
    if(pl){v.row=mkRow(obj,key);ins(v.row,pl,pl.querySelector('.ed-add'))}
    if(bc){const body=bc.querySelector('.cat-b');v.opt=mkOpt(obj,key);ins(v.opt,body,body.querySelector('.ed-add'))}
    V.svc.set(obj,v);touch();pushU(()=>{const a=SA();a.splice(a.indexOf(obj),1);[v.row,v.opt].forEach(x=>x&&x.remove())})};
  /* ---- kategorije ---- */
  const mkTab=(obj,key,old)=>{const t=document.createElement('div');t.className='tab';t.setAttribute('role','tab');t.dataset.cat=obj.id;
    t.setAttribute('aria-selected',old?old.getAttribute('aria-selected'):'false');
    const sp=document.createElement('span');sp.textContent=obj.label;t.appendChild(sp);bd(sp,'categories',obj,'label',key);
    t.appendChild(delb('Obriši kategoriju',()=>delCat(obj),false));
    t.querySelector('.ed-del').onclick=ev=>{ev.preventDefault();ev.stopPropagation();delCat(obj)};return t};
  const mkBookCat=(obj,key)=>{const c=document.createElement('div');c.className='cat';c.dataset.c=obj.id;
    c.innerHTML='<div class="cat-h" role="button" tabindex="0" aria-expanded="false"><span></span><span class="cn"></span>'+CHEV+'</div><div class="cat-b"></div>';
    const h=c.querySelector('.cat-h'),sp=h.firstElementChild;sp.textContent=obj.label;bd(sp,'categories',obj,'label',key);
    h.insertBefore(delb('Obriši kategoriju',()=>{},false),h.querySelector('svg'));
    h.querySelector('.ed-del').onclick=ev=>{ev.preventDefault();ev.stopPropagation();delCat(obj)};
    c.querySelector('.cat-b').appendChild(addBtn('+ Dodaj uslugu',()=>addSvc(obj.id)));return c};
  const delCat=obj=>{
    if(CA().length<2){alert('Mora ostati barem jedna kategorija.');return}
    const n=SA().filter(s=>s.cat===obj.id).length;
    ask('Obrisati kategoriju "'+obj.label+'"'+(n?' i njezine usluge ('+n+')':'')+'?',()=>{
      const v=V.cat.get(obj)||{},cs=CA().slice(),ss=SA().slice();
      const dom=[v.tab,v.panel,v.book].map(el=>el?{el,par:el.parentNode,nx:el.nextSibling}:null);
      const wasSel=v.tab&&v.tab.getAttribute('aria-selected')==='true';
      CA().splice(CA().indexOf(obj),1);SA().splice(0,SA().length,...ss.filter(x=>x.cat!==obj.id));
      dom.forEach(d=>d&&d.el.remove());touch();
      if(wasSel){const f=tabs.querySelector('.tab');if(f)f.click()}
      pushU(()=>{CA().splice(0,CA().length,...cs);SA().splice(0,SA().length,...ss);dom.forEach(d=>d&&ins(d.el,d.par,d.nx))})})};
  const addCat=()=>{const obj={id:'kat-'+Date.now().toString(36),label:'Nova kategorija'},key=uid(),v={};CA().push(obj);
    v.tab=mkTab(obj,key);ins(v.tab,tabs,addCatT);
    v.panel=document.createElement('div');v.panel.className='plist';v.panel.dataset.cat=obj.id;v.panel.style.display='none';
    v.panel.appendChild(addBtn('+ Dodaj uslugu',()=>addSvc(obj.id)));panels.appendChild(v.panel);
    if(root){v.book=mkBookCat(obj,key);ins(v.book,root,addCatB)}
    V.cat.set(obj,v);v.tab.click();touch();
    pushU(()=>{const a=CA();a.splice(a.indexOf(obj),1);SA().splice(0,SA().length,...SA().filter(x=>x.cat!==obj.id));[v.tab,v.panel,v.book].forEach(x=>x&&x.remove());const f=tabs.querySelector('.tab');if(f)f.click()})};
  const addCatT=addBtn('+ Dodaj kategoriju',addCat),addCatB=addBtn('+ Dodaj kategoriju',addCat);
  /* ---- postojeće ---- */
  CA().forEach((obj,ci)=>{const v={},key=String(ci);
    const tb=tabs.querySelector('.tab[data-cat="'+obj.id+'"]');if(tb){v.tab=mkTab(obj,key,tb);tb.replaceWith(v.tab)}
    v.panel=plistOf(obj.id);if(v.panel)v.panel.appendChild(addBtn('+ Dodaj uslugu',()=>addSvc(obj.id)));
    const bc=bookCat(obj.id);
    if(bc){v.book=bc;let h=bc.querySelector('.cat-h');h=asDiv(h);const sp=h.firstElementChild;bd(sp,'categories',obj,'label',key);
      h.insertBefore(delb('Obriši kategoriju',()=>{},false),h.querySelector('svg'));h.querySelector('.ed-del').onclick=ev=>{ev.preventDefault();ev.stopPropagation();delCat(obj)};
      bc.querySelector('.cat-b').appendChild(addBtn('+ Dodaj uslugu',()=>addSvc(obj.id)))}
    V.cat.set(obj,v)});
  tabs.appendChild(addCatT);if(root)root.appendChild(addCatB);
  panels.querySelectorAll('.pr').forEach(row=>{const h=row.querySelector('[data-e]');if(!h)return;const i=+h.dataset.e.split('.')[1],obj=SA()[i];if(!obj)return;
    const v=V.svc.get(obj)||{};v.row=row;V.svc.set(obj,v);
    row.firstElementChild.lastElementChild.insertAdjacentElement('afterend',delb('Obriši uslugu',()=>delSvc(obj),false,'Obrisati ovu uslugu?'))});
  if(root)root.querySelectorAll('.opt').forEach(o0=>{const si=SA().findIndex(x=>(x.id||slug(x.name))===o0.dataset.id);if(si<0)return;const obj=SA()[si],o=asDiv(o0),key=String(si);
    bd(o.querySelector('.t'),'services',obj,'name',key);const m=o.querySelector('.m'),p=o.querySelector('.p');m.dataset.num='';p.dataset.num='';
    bd(m,'services',obj,'dur',key);bd(p,'services',obj,'price',key);
    o.appendChild(delb('Obriši uslugu',()=>delSvc(obj),false,'Obrisati ovu uslugu?'));
    const v=V.svc.get(obj)||{};v.opt=o;V.svc.set(obj,v)});
  if(root){root.addEventListener('click',e=>{if(e.target.closest('[data-e]'))e.stopImmediatePropagation()},true);
    root.addEventListener('keydown',e=>{if(e.target.closest&&e.target.closest('[data-e]'))e.stopPropagation()},true)}
}
function decorate(){
  listsUi();
  faqUi();
  staffUi();
  /* recenzije */
  const track=document.getElementById('tstTrack');
  const hookT=(slide,obj)=>slide.appendChild(delb('Obriši recenziju',()=>{
    const a=E.testimonials.data.items,ix=a.indexOf(obj),nx=slide.nextSibling,par=slide.parentNode;a.splice(ix,1);slide.remove();touch();pushU(()=>{a.splice(ix,0,obj);par.insertBefore(slide,nx)})},true,'Obrisati ovu recenziju?'));
  track.querySelectorAll('.tst-i').forEach(s=>{const h=s.querySelector('[data-e]');if(!h)return;const [k,i]=h.dataset.e.split('.');hookT(s,E.testimonials.data.items[+i])});
  const addT=document.createElement('button');addT.type='button';addT.className='ed-b alt ed-add';addT.textContent='+ Dodaj recenziju';
  addT.onclick=()=>{const obj={q:'Upišite tekst recenzije',a:'Recenzija klijenta'};E.testimonials.data.items.push(obj);const idx=E.testimonials.data.items.length-1;
    const s=document.createElement('div');s.className='tst-i';s.innerHTML=`<blockquote>“<span data-e="testimonials.${idx}.q"></span>”</blockquote><cite data-e="testimonials.${idx}.a"></cite>`;
    s.querySelector('span').textContent=obj.q;s.querySelector('cite').textContent=obj.a;track.appendChild(s);bindAll(s);hookT(s,obj);touch();pushU(()=>{const a=E.testimonials.data.items;a.splice(a.indexOf(obj),1);s.remove()});
    const n=track.children.length;track.style.transform=`translateX(-${(n-1)*100}%)`};
  track.closest('.tst').insertAdjacentElement('afterend',addT);
  /* galerija */
  const gal=document.querySelector('.gal');
  const addG=document.createElement('button');addG.type='button';addG.className='ed-b alt ed-add';addG.textContent='+ Dodaj fotografiju';
  addG.onclick=()=>{pick={gallery:true};fileIn.click()};gal.insertAdjacentElement('afterend',addG);
}
async function onFile(){
  const f=fileIn.files[0];fileIn.value='';if(!f||!pick)return;
  try{const d=await resize(f);
    if(pick.gallery){const obj={img:d,name:'rad'};E.gallery.data.items.push(obj);const idx=E.gallery.data.items.length-1;
      const a=document.createElement('a');a.href='#';a.innerHTML=`<img data-eimg="gallery.${idx}.img" alt="Rad iz salona">`;a.querySelector('img').src=d;document.querySelector('.gal').appendChild(a);bindAll(a);pushU(()=>{const arr=E.gallery.data.items;arr.splice(arr.indexOf(obj),1);a.remove()})}
    else{const o=pick.obj,f=pick.f,im=pick.img,oldv=o[f],olds=im.src;o[f]=d;im.src=d;pushU(()=>{o[f]=oldv;im.src=olds})}
    touch()}catch(e){status('Slika se nije mogla učitati.','bad')}pick=null;
}
async function save(){
  if(saving)return;saving=true;saveBtn.disabled=true;status('Spremam...');
  try{
    for(const k of Object.keys(E)){
      if(JSON.stringify(E[k].data)===E[k].orig)continue;
      for(const it of E[k].data.items){
        for(const fk of Object.keys(it)){const v=it[fk];
        if(typeof v==='string'&&v.startsWith('data:')){const path='img/'+slug(it.name||fk)+'-'+Date.now().toString(36)+'.webp';
          await put(path,v.split(',')[1],null,'Uređivanje na stranici: nova slika');it[fk]=path}}}
      E[k].sha=await put(FILES[k],b64u(JSON.stringify(E[k].data,null,2)+'\n'),E[k].sha,'Uređivanje na stranici: '+k);
      E[k].orig=JSON.stringify(E[k].data);
    }
    saving=false;touch();status('Spremljeno. Svi posjetitelji vide promjenu za oko minutu i pol.','ok');
  }catch(e){saving=false;touch();status('Spremanje nije uspjelo ('+e.message+'). Pokušajte ponovno.','bad')}
}
function killHover(){
  const walk=(rules,parent)=>{for(let i=rules.length-1;i>=0;i--){const x=rules[i];
    if(x.cssRules&&!x.selectorText){walk(x.cssRules,x);continue}
    if(x.selectorText&&x.selectorText.indexOf(':hover')>-1){try{(parent||x.parentStyleSheet).deleteRule(i)}catch(e){}}}};
  Array.from(document.styleSheets).forEach(s=>{try{walk(s.cssRules,s)}catch(e){}});
}
function ui(){
  document.body.classList.add('ed-on');killHover();
  fileIn=document.createElement('input');fileIn.type='file';fileIn.accept='image/*';fileIn.style.display='none';fileIn.onchange=onFile;document.body.appendChild(fileIn);
  bar=document.createElement('div');bar.className='ed-bar';
  bar.innerHTML='<div class="m">Način uređivanja: dodirnite tekst ili fotografiju.</div>';
  msgEl=bar.firstChild;
  saveBtn=document.createElement('button');saveBtn.className='ed-b sv';saveBtn.textContent='Spremi';saveBtn.disabled=true;saveBtn.onclick=save;
  const ex=document.createElement('button');ex.className='ed-b alt';ex.textContent='Izađi';
  ex.onclick=()=>{if(dirty()&&!confirm('Imate nespremljene promjene. Ipak izaći?'))return;window.onbeforeunload=null;location.href=location.pathname};
  undoBtn=document.createElement('button');undoBtn.className='ed-b alt';undoBtn.textContent='Natrag';undoBtn.disabled=true;undoBtn.onclick=undo;
  const hb=document.createElement('button');hb.className='ed-b alt';hb.textContent='Povijest';hb.onclick=history;
  const hrb=document.createElement('button');hrb.className='ed-b alt';hrb.textContent='Radno vrijeme';hrb.onclick=hoursUi;
  bar.appendChild(undoBtn);bar.appendChild(hrb);bar.appendChild(hb);bar.appendChild(saveBtn);bar.appendChild(ex);document.body.appendChild(bar);
  fmtUi();if(!WHO)askName();
  document.addEventListener('click',e=>{if(e.target.closest('.gal a')||(e.target.closest('[data-e]')&&e.target.closest('a')))e.preventDefault()},true);
  window.onbeforeunload=e=>{if(dirty()){e.preventDefault();e.returnValue=''}};
}
const PAL=[['Zlatna','#9B6F76'],['Tamna','#2B2A2E'],['Siva','#57545A'],['Crvena','#A33A2C'],['Zelena','#2F6B3F']];
let fmt,fmtEl=null,szL;
function fobj(el){const [k,i,f]=el.dataset.e.split('.');return{obj:E[k].data.items[+i],f}}
function fmtShow(el){fmtEl=el;const {obj,f}=fobj(el);fmt.style.bottom=bar.offsetHeight+'px';fmt.style.display='flex';
  fmt.querySelector('.t').textContent='Tekst u okviru: veličina i boja';szL.textContent=Math.round(parseFloat(getComputedStyle(el).fontSize))+' px';
  const c=(obj[f+'_color']||'').toUpperCase();fmt.querySelectorAll('.ed-sw').forEach(b=>b.classList.toggle('on',b.dataset.c===c))}
function setFmt(prop,val){const el=fmtEl;if(!el)return;const {obj,f}=fobj(el),kk=f+'_'+prop,old=obj[kk];
  const apply=v=>{if(v==null||v===''){delete obj[kk];if(prop==='size')refit(el,obj,f);else el.style.color=''}
    else{obj[kk]=v;if(prop==='size'){el.style.fontSize=v+'px';if(window.s54fit)s54fit(el);obj[kk]=Math.round(parseFloat(el.style.fontSize))}else el.style.color=v}};
  apply(val);pushU(()=>{apply(old);fmtShow(el)});touch();fmtShow(el)}
function fmtUi(){
  fmt=document.createElement('div');fmt.className='ed-fmt';
  fmt.innerHTML='<div class="t"></div>';
  const mk=(t,fn,c)=>{const b=document.createElement('button');b.type='button';b.className='ed-b '+(c||'alt');b.textContent=t;b.onclick=fn;fmt.appendChild(b);return b};
  const step=d=>()=>{const el=fmtEl;if(!el)return;const [mn,mx,st]=el.dataset.fmt.split('-').map(Number);const cur=parseFloat(getComputedStyle(el).fontSize);
    setFmt('size',Math.max(mn,Math.min(mx,Math.round(cur+d*st))))};
  mk('A−',step(-1));szL=document.createElement('span');szL.className='sz';fmt.appendChild(szL);mk('A+',step(1));
  mk('Zadano',()=>{setFmt('size',null);setFmt('color',null)},'x');
  const row=document.createElement('div');row.style.cssText='flex:1 1 100%;display:flex;gap:8px';
  PAL.forEach(([n,c])=>{const b=document.createElement('button');b.type='button';b.className='ed-sw';b.style.background=c;b.dataset.c=c;b.title=n;b.setAttribute('aria-label',n);b.onclick=()=>setFmt('color',c);row.appendChild(b)});
  fmt.appendChild(row);
  ['mousedown','touchstart'].forEach(ev=>fmt.addEventListener(ev,e=>{if(e.target.closest('button'))e.preventDefault()},{passive:false}));
  document.body.appendChild(fmt);
  document.addEventListener('focusin',e=>{const t=e.target.closest&&e.target.closest('[data-fmt]');if(t)fmtShow(t)});
  document.addEventListener('pointerdown',e=>{if(!fmtEl)return;if(e.target.closest('.ed-fmt,[data-fmt]'))return;fmt.style.display='none';fmtEl=null},true);
}
const fdt=iso=>new Date(iso).toLocaleString('hr-HR',{timeZone:'Europe/Zagreb',day:'numeric',month:'numeric',year:'numeric',hour:'2-digit',minute:'2-digit'});
function modal(cls,html){const o=document.createElement('div');o.className=cls;o.innerHTML='<div>'+html+'</div>';document.body.appendChild(o);return o}
function askName(){
  const o=modal('ed-hist','<h3>Tko uređuje?</h3><p>Ime se bilježi u povijesti promjena, da se vidi tko je što mijenjao.</p><input id="edn" type="text" autocomplete="off" placeholder="Vaše ime"><button class="ed-b" style="width:100%" type="button">U redu</button>');
  const go=()=>{const v=o.querySelector('#edn').value.trim().slice(0,40);if(!v)return;WHO=v;try{localStorage.setItem('s54name',v)}catch(e){}o.remove()};
  o.querySelector('button').onclick=go;o.querySelector('#edn').addEventListener('keydown',e=>{if(e.key==='Enter')go()});
}
async function history(){
  const o=modal('ed-hist','<h3>Povijest uređivanja</h3><p id="edhm">Učitavam...</p><div id="edhl"></div><button class="ed-b alt" style="width:100%;margin-top:12px" type="button">Zatvori</button>');
  o.querySelector('button').onclick=()=>o.remove();
  const m=o.querySelector('#edhm'),L=o.querySelector('#edhl');
  try{
    const r=await fetch('https://api.github.com/repos/'+REPO+'/commits?sha='+BR+'&path=studio-a/data&per_page=100&t='+Date.now(),{headers:hdr(),cache:'no-store'});
    if(!r.ok)throw new Error(r.status);const cs=await r.json();
    const G=[];cs.forEach(c=>{const msg=c.commit.message.split('\n')[0],mm=msg.match(/\[([^\]]+)\]\s*$/),who=mm?mm[1]:c.commit.author.name,
      edit=/^(Uređivanje|Vraćeno)/.test(msg),t=new Date(c.commit.author.date).getTime(),g=G[G.length-1];
      if(g&&g.who===who&&g.edit===edit&&g.t-t<180000){g.t=t;g.n++;return}G.push({sha:c.sha,who,edit,t,t0:t,iso:c.commit.author.date,n:1,msg})});
    m.textContent='Dodirnite "Vrati" da se stranica vrati na tu verziju. Trenutno stanje se ne briše: i povratak se bilježi u povijesti.';
    G.forEach((g,i)=>{const d=document.createElement('div');d.className='ed-hi';
      const label=g.edit?(/^Vraćeno/.test(g.msg)?'Vraćena starija verzija':'Promjene na stranici'):'Izvorna verzija (Kužiš)';
      d.innerHTML='<div class="w"><b></b><small></small>'+(i===0?'<br><span class="tag">Trenutna verzija</span>':'')+'</div>';
      d.querySelector('b').textContent=fdt(g.iso);d.querySelector('small').textContent=label+' · '+g.who;
      if(i>0){const b=document.createElement('button');b.type='button';b.className='ed-b alt';b.textContent='Vrati';b.style.flex='0 0 auto';
        b.onclick=()=>restore(g,o);d.appendChild(b)}
      L.appendChild(d)});
  }catch(e){m.textContent='Povijest se nije mogla učitati ('+e.message+').';m.style.color='#a33a2c'}
}
async function restore(g,o){
  if(!confirm('Vratiti stranicu na verziju od '+fdt(g.iso)+'? Nespremljene promjene će nestati.'))return;
  const m=o.querySelector('#edhm');m.style.color='';m.textContent='Vraćam...';
  try{
    let changed=0;
    for(const k of Object.keys(FILES)){
      const r=await fetch(API+FILES[k]+'?ref='+g.sha+'&t='+Date.now(),{headers:hdr(),cache:'no-store'});
      if(r.status===404)continue;if(!r.ok)throw new Error(r.status);
      const old=await r.json();await load(k);
      if(JSON.stringify(JSON.parse(u8(old.content)))===JSON.stringify(E[k].data))continue;
      await put(FILES[k],old.content.replace(/\n/g,''),E[k].sha,'Vraćeno na verziju od '+fdt(g.iso));changed++}
    if(!changed){m.textContent='Ta je verzija već aktivna.';return}
    window.onbeforeunload=null;o.remove();
    const w=modal('ed-hist','<h3>Vraćeno</h3><p id="edc">Stranica se osvježava za oko 95 s, pričekajte. Ne uređujte dok se ne osvježi.</p>');
    let n=95;const iv=setInterval(()=>{n--;w.querySelector('#edc').textContent='Stranica se osvježava za '+n+' s, pričekajte. Ne uređujte dok se ne osvježi.';if(n<=0){clearInterval(iv);location.reload()}},1000);
  }catch(e){m.style.color='#a33a2c';m.textContent='Vraćanje nije uspjelo ('+e.message+').'}
}
function tagsUi(){
  document.querySelectorAll('.team .mem').forEach(card=>{
    const h=card.querySelector('h3[data-e]');if(!h)return;const i=+h.dataset.e.split('.')[1];tagsCard(card,E.staff.data.items[i])})}
function tagsCard(card,obj){
  {
    const box=card.querySelector('.tags');if(!obj||!box)return;
    box.classList.add('ed-tg');
    const render=()=>{box.innerHTML='';(obj.tags||[]).forEach((t,j)=>{const sp=document.createElement('span');sp.dataset.tag=j;sp.textContent=t;sp.contentEditable='plaintext-only';sp.spellcheck=false;
        sp.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();sp.blur()}});
        sp.addEventListener('focus',()=>{sp._s=sp.textContent});
        sp.addEventListener('blur',()=>{const v=sp.textContent.trim().slice(0,24),snap=JSON.stringify(obj.tags);if(v===sp._s&&v)return;
          const arr=obj.tags.slice();if(v)arr[j]=v;else arr.splice(j,1);obj.tags=arr;pushU(()=>{obj.tags=JSON.parse(snap);render()});render();touch()});const w=document.createElement('i');w.className='tg-w';w.appendChild(sp);
        const x=document.createElement('button');x.type='button';x.className='tg-x';x.textContent='×';x.title=x.ariaLabel='Obriši oznaku';
        x.onclick=ev=>{ev.preventDefault();ev.stopPropagation();const snap=JSON.stringify(obj.tags),arr=obj.tags.slice();arr.splice(j,1);obj.tags=arr;pushU(()=>{obj.tags=JSON.parse(snap);render()});render();touch()};
        w.appendChild(x);box.appendChild(w)});
      const add=document.createElement('button');add.type='button';add.className='ed-b ed-tagadd';add.textContent='+ Oznaka';
      add.onclick=()=>{const snap=JSON.stringify(obj.tags||[]);obj.tags=(obj.tags||[]).concat('Nova oznaka');pushU(()=>{obj.tags=JSON.parse(snap);render()});render();touch();const sp=box.querySelectorAll('span[data-tag]');const l=sp[sp.length-1];l.focus();const r=document.createRange();r.selectNodeContents(l);const sl=getSelection();sl.removeAllRanges();sl.addRange(r)};
      box.appendChild(add)};
    render()}
}
const LBL={sec_f:'Mali natpis sekcije',faq_h:'Naslov Pitanja',faq_p:'Pitanja: uvodni tekst',ftr_p:'Podnožje: opis salona',ftr_nh:'Podnožje: naslov napomene',ftr_nt:'Podnožje: tekst napomene',rating:'Ocjena',hours:'Radno vrijeme',addr1:'Adresa (ulica)',addr2:'Poštanski broj i grad',badge_big:'Okvir na fotki: veliki tekst',badge_small:'Okvir na fotki: mali tekst',
 about_h1:'Naslov O nama: početak',about_em:'Naslov O nama: kurziv',about_h2:'Naslov O nama: kraj',about_p1:'O nama: prvi odlomak',about_p2:'O nama: drugi odlomak',
 stat1_n:'Brojka 1',stat1_l:'Opis brojke 1',stat2_n:'Brojka 2',stat2_l:'Opis brojke 2',stat3_n:'Brojka 3',stat3_l:'Opis brojke 3',
 team_h1:'Naslov Tim: prvi red',team_h2:'Naslov Tim: drugi red',team_p:'Tim: uvodni tekst',book_h1:'Naslov Rezervacije: početak',book_em:'Naslov Rezervacije: kurziv',book_h2:'Naslov Rezervacije: kraj',book_p:'Rezervacija: uvodni tekst',
 opt_h:'Naslov odabira usluga',opt_hint:'Napomena uz odabir usluga',score:'Ocjena (broj)',score_l:'Opis ocjene',gal_h:'Naslov Galerije',gal_p:'Galerija: tekst',phone:'Telefon',email:'E-mail',
 h1d:'Radno vrijeme: dani (red 1)',h1t:'Radno vrijeme: sati (red 1)',h2d:'Radno vrijeme: dan (red 2)',h2t:'Radno vrijeme: sati (red 2)',h3d:'Radno vrijeme: dan (red 3)',h3t:'Radno vrijeme: sati (red 3)',
 sec_o:'Mali natpis sekcije',sec_u:'Mali natpis sekcije',sec_c:'Mali natpis sekcije',sec_t:'Mali natpis sekcije',sec_r:'Mali natpis sekcije',sec_rec:'Mali natpis sekcije',sec_g:'Mali natpis sekcije',sec_k:'Mali natpis sekcije',
 usl_h1:'Naslov Usluge: početak',usl_h2:'Naslov Usluge: kurziv',usl_h3:'Naslov Usluge: kraj',usl_p:'Usluge: uvodni tekst',cj_h1:'Naslov Cjenik: prvi red',cj_h2:'Naslov Cjenik: kurziv',cj_p:'Cjenik: uvodni tekst',pnote:'Napomena ispod cjenika',
 kon_h:'Naslov Kontakt',kon_p:'Kontakt: uvodni tekst',band_e:'Traka: mali natpis',band_h1:'Traka: naslov, početak',band_h2:'Traka: naslov, kurziv',band_p:'Traka: tekst',
 hero_eyebrow:'Naslovnica: mali natpis',hero_h1a:'Naslovnica: naslov, prvi red',hero_h1b:'Naslovnica: naslov, kurziv',hero_sub:'Naslovnica: podnaslov',
 dur:'Trajanje (minute)',price:'Cijena (eura)',q:'Tekst recenzije',a:'Potpis uz recenziju'};
function lbl(el){const [k,i,f]=el.dataset.e.split('.');if(/^svc\d_t$/.test(f))return 'Kartica usluge: naslov';if(/^svc\d_d$/.test(f))return 'Kartica usluge: opis';if(/^faq\d+_q$/.test(f))return 'Pitanje (i za Google)';if(/^faq\d+_a$/.test(f))return 'Odgovor (i za Google)';if(/^svc\d_p$/.test(f))return 'Kartica usluge: cijena (prazno = izračuna se samo)';if(/^svc\d_m$/.test(f))return 'Kartica usluge: trajanje (prazno = izračuna se samo)';if(k==='categories')return 'Naziv kategorije cjenika';
  if(k==='services'&&f==='name')return 'Naziv usluge';if(k==='staff'&&f==='name')return 'Ime frizerke';if(k==='staff'&&f==='role')return 'Uloga frizerke';if(k==='staff'&&f==='bio')return 'Opis frizerke';return LBL[f]||f}
function ilbl(el){const [k,i,f]=el.dataset.eimg.split('.');if(k==='staff')return 'Fotografija frizerke';if(k==='gallery')return 'Fotografija rada';if(f==='hero_img')return 'Pozadinska fotka (ostaje zatamnjena)';return 'Fotografija na stranici'}
function eqInit(){
  const team=document.querySelector('.team');if(!team)return;let q=0;
  const eq=()=>{q=0;const ps=[...team.querySelectorAll('.mem-ov p')],tg=[...team.querySelectorAll('.mem-ov .tags')],all=ps.concat(tg);
    all.forEach(e=>e.style.minHeight='');
    const mp=Math.max(0,...ps.map(e=>e.offsetHeight)),mt=Math.max(0,...tg.map(e=>e.offsetHeight));
    ps.forEach(e=>e.style.minHeight=mp+'px');tg.forEach(e=>e.style.minHeight=mt+'px')};
  const sch=()=>{if(!q)q=requestAnimationFrame(eq)};
  new MutationObserver(sch).observe(team,{childList:true,subtree:true,characterData:true});
  addEventListener('resize',sch);document.addEventListener('input',sch);eq();
}
function labels(){
  let HOT=null;
  const lab=document.createElement('div');lab.className='ed-lb';lab.style.cssText='position:fixed;left:0;top:0;display:none;opacity:0';document.body.appendChild(lab);
  const upd=()=>{
    const el=HOT;if(!el||!document.contains(el)){lab.style.opacity='0';return}
    const r=el.getBoundingClientRect();
    if(!r.width||!r.height||r.bottom<0||r.top>innerHeight||getComputedStyle(el).visibility==='hidden'||el.closest('.kz-top,.mcta')){lab.style.opacity='0';return}
    const t=el.dataset.e?lbl(el):el.dataset.eimg?ilbl(el):'Oznake frizerke (prazno polje ih briše)';
    if(lab.textContent!==t)lab.textContent=t;lab.style.display='block';
    const w=lab.offsetWidth,h=lab.offsetHeight;let x,y;
    if(el.dataset.eimg){x=r.left+6;y=r.top+6}
    else{
      const oth=[...document.querySelectorAll('[data-e],[data-eimg],.ed-tg,.ed-b,.ed-del,.ed-tab,.ed-ov')].filter(o=>o!==el&&!el.contains(o)&&!o.contains(el)&&getComputedStyle(o).visibility!=='hidden').map(o=>o.getBoundingClientRect()).filter(q=>q.width&&q.height);
      const hit=(a,b)=>oth.some(q=>a<q.right&&a+w>q.left&&b<q.bottom&&b+h>q.top);
      const bar=document.querySelector('.ed-bar'),lim=innerHeight-(bar?bar.offsetHeight:0)-4;
      const L=Math.max(2,Math.min(r.left,innerWidth-w-2));
      const c=[[L,r.top-h-4],[L,r.bottom+4],[r.right+6,r.top],[r.left-w-6,r.top]];
      const ok=c.find(([a,b])=>b>=58&&b+h<=lim&&a>=2&&a+w<=innerWidth-2&&!hit(a,b))||c.find(([a,b])=>b>=58&&b+h<=lim&&a>=2&&a+w<=innerWidth-2)||c[0];
      x=ok[0];y=ok[1]}
    lab.style.left=Math.round(x)+'px';lab.style.top=Math.round(y)+'px';lab.style.opacity='1'};
  const hot=e=>{const t=e.target&&e.target.closest?e.target.closest('[data-e],[data-eimg],.ed-tg'):null;if(t!==HOT){HOT=t;upd()}};
  document.addEventListener('mouseover',hot);document.addEventListener('focusin',hot);document.addEventListener('mouseleave',()=>{HOT=null;upd()});
  document.addEventListener('focusout',()=>setTimeout(()=>{if(!document.activeElement||!document.activeElement.closest||!document.activeElement.closest('[data-e]')){if(!document.querySelector('[data-e]:hover,.ed-tg:hover,[data-eimg]:hover')){HOT=null;upd()}}},50));
  addEventListener('scroll',upd,{passive:true});addEventListener('resize',upd);setInterval(upd,500);
}

function dim(){
  /* sve što se ne može mijenjati postaje blijedo */
  const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT,{acceptNode(n){
    if(!n.nodeValue.trim())return NodeFilter.FILTER_REJECT;const p=n.parentElement;if(!p)return NodeFilter.FILTER_REJECT;
    if(!p.matches(':has([data-e],[data-eimg])'))return NodeFilter.FILTER_REJECT;
    if(p.closest('[data-e],script,style,noscript,svg,.ed-bar,.ed-login,.ed-b,.ed-ov,.ed-dim,iframe,textarea,input,select,option'))return NodeFilter.FILTER_REJECT;
    return NodeFilter.FILTER_ACCEPT}});
  const list=[];let n;while(n=w.nextNode())list.push(n);
  list.forEach(t=>{const s=document.createElement('span');s.className='ed-dim';t.parentNode.insertBefore(s,t);s.appendChild(t)});
}
async function start(){
  try{await Promise.all(Object.keys(FILES).map(load))}catch(e){TOKEN='';try{localStorage.removeItem('s54tok')}catch(x){}return login()}
  ui();bindAll(document);decorate();tagsUi();dim();labels();eqInit();
}
function login(err){
  const o=document.createElement('div');o.className='ed-login';
  o.innerHTML='<div><b style="font-size:20px">Uređivanje stranice</b><p>Unesite pristupni ključ.</p><input type="password" id="edt" autocomplete="off" placeholder="github_pat_..."><p id="ede" style="color:#a33a2c;margin:0 0 10px;min-height:20px"></p><button class="ed-b" style="width:100%" type="button">Prijava</button></div>';
  document.body.appendChild(o);
  o.querySelector('button').onclick=async()=>{TOKEN=o.querySelector('#edt').value.trim();if(!TOKEN)return;
    try{await Promise.all(Object.keys(FILES).map(load));try{localStorage.setItem('s54tok',TOKEN)}catch(x){}o.remove();ui();bindAll(document);decorate();tagsUi();dim();labels()}
    catch(e){TOKEN='';o.querySelector('#ede').textContent='Ključ nije ispravan ili nema pristup.'}};
}
function hoursUi(){
  const H=E.hours.data;H.items=H.items||[];H.off=H.off||[];
  const DAYS=[['1','Pon'],['2','Uto'],['3','Sri'],['4','Čet'],['5','Pet'],['6','Sub'],['0','Ned']];
  const staff=()=>((E.staff&&E.staff.data.items)||[]).map(x=>({id:x.id||slug(x.name),name:x.name}));
  const ent=id=>H.items.find(x=>x.id===id);
  const ov=document.createElement('div');ov.className='ed-hr';document.body.appendChild(ov);
  const okv=v=>!v||/^\s*\d{1,2}(?:[:.]\d{2})?\s*-\s*\d{1,2}(?:[:.]\d{2})?\s*$/.test(v);
  function days(id,box){
    const sal=id==='salon';
    DAYS.forEach(([k,l])=>{
      const e=ent(id);
      if(sal){
        e.days=e.days||{};const a=e.days[k]=e.days[k]||['',''];
        const r=document.createElement('div');r.className='row';r.innerHTML='<b>'+l+'</b>';
        [0,1].forEach(i=>{const inp=document.createElement('input');inp.value=a[i]||'';inp.placeholder=(i+1)+'. smjena (npr. '+(i?'12:00-20:00':'08:00-16:00')+')';inp.inputMode='numeric';
          inp.oninput=()=>{a[i]=inp.value;inp.classList.toggle('bad',!okv(inp.value));touch()};r.appendChild(inp)});
        box.appendChild(r);return;
      }
      e.modes=e.modes||{};e.days=e.days||{};
      const wrap=document.createElement('div');
      const r=document.createElement('div');r.className='row2';r.innerHTML='<b>'+l+'</b>';
      const sel=document.createElement('select');
      [['obje','Obje smjene (cijelo radno vrijeme)'],['s1','Samo 1. smjena'],['s2','Samo 2. smjena'],['custom','Prilagođeno'],['off','Ne radi']].forEach(([v,t])=>{const o=document.createElement('option');o.value=v;o.textContent=t;sel.appendChild(o)});
      sel.value=e.modes[k]||'obje';r.appendChild(sel);wrap.appendChild(r);
      const cu=document.createElement('div');cu.className='row';cu.innerHTML='<span></span>';
      const a=e.days[k]=e.days[k]||['',''];
      [0,1].forEach(i=>{const inp=document.createElement('input');inp.value=a[i]||'';inp.placeholder=(i+1)+'. dio (npr. '+(i?'16:00-20:00':'08:00-14:00')+')';inp.inputMode='numeric';
        inp.oninput=()=>{a[i]=inp.value;inp.classList.toggle('bad',!okv(inp.value));touch()};cu.appendChild(inp)});
      const show=()=>{cu.style.display=sel.value==='custom'?'grid':'none'};show();
      sel.onchange=()=>{e.modes[k]=sel.value;show();touch()};
      wrap.appendChild(cu);box.appendChild(wrap);
    });
  }
  function render(){
    const sc=ov.scrollTop;
    ov.innerHTML='';const w=document.createElement('div');ov.appendChild(w);
    const top=document.createElement('div');top.className='top';top.innerHTML='<h3>Radno vrijeme i odsutnosti</h3>';
    const cl=document.createElement('button');cl.className='ed-b';cl.textContent='Zatvori';cl.onclick=()=>ov.remove();top.appendChild(cl);w.appendChild(top);
    w.insertAdjacentHTML('beforeend','<p>Salon ima dvije smjene od 8 sati (1. smjena 08:00-16:00, 2. smjena 12:00-20:00). Svaka frizerka može raditi obje, samo prvu, samo drugu, prilagođeno ili ne raditi. Promjene vrijede nakon što kliknete Spremi.</p><h4>Radno vrijeme salona (1. i 2. smjena)</h4>');
    if(!ent('salon'))H.items.push({id:'salon',days:{}});
    days('salon',w);
    staff().forEach(s=>{
      const h=document.createElement('h4');h.textContent=s.name;w.appendChild(h);
      if(!ent(s.id))H.items.push({id:s.id,modes:{},days:{}});
      const box=document.createElement('div');w.appendChild(box);days(s.id,box);
    });
    w.insertAdjacentHTML('beforeend','<h4>Odsutnosti i izuzeci</h4><p>Godišnji, bolovanje, praznik, skraćeni dan ili duži dan. Ostavite Od i Do prazno za cijeli dan.</p>');
    H.off.forEach((o,i)=>{
      const d=document.createElement('div');d.className='off';
      const opts=['<option value="all">Svi</option>'].concat(staff().map(s=>'<option value="'+s.id+'">'+s.name+'</option>')).join('');
      const kinds=[['off','Godišnji'],['off','Bolovanje'],['off','Praznik'],['off','Neradno'],['off','Skraćeno'],['extra','Radi duže']];
      d.innerHTML='<input type="date" data-f="date"><select data-f="staff">'+opts+'</select>'
        +'<input data-f="from" placeholder="Od (npr. 14:00)"><input data-f="to" placeholder="Do (npr. 20:00)">'
        +'<select class="full" data-f="reason">'+kinds.map(k=>'<option>'+k[1]+'</option>').join('')+'</select>';
      const g=f=>d.querySelector('[data-f="'+f+'"]');
      g('date').value=o.date||'';g('staff').value=o.staff||'all';g('from').value=o.from||'';g('to').value=o.to||'';g('reason').value=o.reason||'Godišnji';
      d.querySelectorAll('[data-f]').forEach(el=>el.onchange=el.oninput=()=>{o[el.dataset.f]=el.value;o.kind=o.reason==='Radi duže'?'extra':'off';touch()});
      const del=document.createElement('button');del.className='ed-b full';del.textContent='Obriši ovu odsutnost';
      del.onclick=()=>ask('Obrisati ovu odsutnost?',()=>{H.off.splice(i,1);render();touch()});
      d.appendChild(del);w.appendChild(d);
    });
    const add=document.createElement('button');add.className='ed-b';add.textContent='+ Dodaj odsutnost';
    add.onclick=()=>{H.off.push({date:'',staff:'all',from:'',to:'',reason:'Godišnji',kind:'off'});render();touch()};
    w.appendChild(add);
    ov.scrollTop=sc;
  }
  render();
}

function go(){if(!TOKEN)login();else start()}
if(window.__s54ready)go();else document.addEventListener('s54ready',go,{once:true});
})();
