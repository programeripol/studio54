/* Uređivanje izravno na stranici. Učitava se samo uz ?uredi u adresi. */
(function(){
const REPO='programeripol/studio54',BR='main',API='https://api.github.com/repos/'+REPO+'/contents/';
const FILES={services:'data/services.json',staff:'data/staff.json',testimonials:'data/testimonials.json',gallery:'data/gallery.json',info:'data/info.json'};
let TOKEN='';try{TOKEN=localStorage.getItem('s54tok')||''}catch(e){}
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
  if(WHO)body.author={name:WHO,email:'uredjivanje@studio54.invalid'};
  const r=await fetch(API+path,{method:'PUT',headers:{...hdr(),'Content-Type':'application/json'},body:JSON.stringify(body)});
  if(!r.ok)throw new Error(r.status);return (await r.json()).content.sha;
}
function resize(file){return new Promise((res,rej)=>{const fr=new FileReader();fr.onerror=rej;fr.onload=()=>{const im=new Image();im.onerror=rej;im.onload=()=>{
  const m=1600,s=Math.min(1,m/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.round(im.width*s);c.height=Math.round(im.height*s);
  c.getContext('2d').drawImage(im,0,0,c.width,c.height);res(c.toDataURL('image/webp',.85))};im.src=fr.result};fr.readAsDataURL(file)})}
const css=document.createElement('style');
css.textContent=`
[data-e]{outline:1.5px dashed rgba(184,147,90,.9);outline-offset:3px;cursor:text;min-width:24px;-webkit-user-select:text;user-select:text}
[data-e]:focus{outline:2px solid #B8935A;background:rgba(184,147,90,.14)}
.kz-top,.mcta{display:none!important}
.ed-b{font:500 15px Jost,system-ui,sans-serif;min-height:44px;padding:0 14px;border:1px solid #1B1511;background:#1B1511;color:#FBF7F1;border-radius:2px;cursor:pointer;line-height:1}
.ed-b.alt{background:#FBF7F1;color:#1B1511}.ed-b.x{background:#FBF7F1;color:#a33a2c;border-color:#E3D8C9}
.ed-ov{position:absolute;left:8px;right:8px;bottom:8px;display:flex;gap:6px;z-index:5}.ed-ov .ed-b{flex:1;padding:0 6px;font-size:14px}
.gal a,.mem-img{position:relative}.pr h4[data-e]{margin-bottom:8px}.pr small[data-e]{display:inline-block;padding:2px 4px}
.ed-add{display:flex;margin:14px auto 0;width:min(92%,420px);align-items:center;justify-content:center;border-style:dashed}
.ed-bar{position:fixed;left:0;right:0;bottom:0;z-index:99999;background:#FBF7F1;border-top:1px solid #E3D8C9;padding:10px 14px calc(10px + env(safe-area-inset-bottom));display:flex;flex-wrap:wrap;gap:8px;align-items:center;font:400 15px Jost,system-ui,sans-serif;color:#1B1511}
.ed-bar .m{flex:1 1 100%;line-height:1.25}.ed-bar .ed-b{flex:1}.ed-bar .m.ok{color:#2f6b3f}.ed-bar .m.bad{color:#a33a2c}.ed-bar .ed-b[disabled]{opacity:.35}
.ed-login{position:fixed;inset:0;z-index:100000;background:rgba(27,21,17,.55);display:flex;align-items:center;justify-content:center;padding:20px}
.ed-login div{background:#FBF7F1;max-width:380px;width:100%;padding:22px;border-radius:4px;font:400 16px Jost,system-ui,sans-serif;color:#1B1511}
.ed-login input{width:100%;min-height:48px;font:400 16px Jost;padding:0 12px;border:1px solid #E3D8C9;background:#fff;margin:10px 0;border-radius:2px}
body{padding-bottom:130px}
.frame>.ed-ov{bottom:auto;top:8px}
.ed-fmt{position:fixed;left:0;right:0;z-index:99998;background:#FBF7F1;border-top:1px solid #E3D8C9;box-shadow:0 -6px 18px rgba(27,21,17,.12);padding:10px 14px;display:none;flex-wrap:wrap;gap:8px;align-items:center;font:400 15px Jost,system-ui,sans-serif;color:#1B1511}
.ed-fmt .t{flex:1 1 100%;font-weight:500}.ed-fmt .ed-b{flex:0 0 auto;min-width:44px}
.ed-fmt .sz{min-width:64px;text-align:center}
.ed-sw{width:44px;height:44px;border:2px solid #E3D8C9;border-radius:2px;cursor:pointer;padding:0}
.ed-sw.on{border-color:#1B1511}
.ed-hist{position:fixed;inset:0;z-index:100001;background:rgba(27,21,17,.55);overflow-y:auto;overflow-x:hidden;display:flex;padding:16px}
.ed-hist>div{margin:auto;background:#FBF7F1;max-width:520px;width:100%;padding:18px;border-radius:4px;font:400 16px Jost,system-ui,sans-serif;color:#1B1511;pointer-events:auto}
.ed-hist h3{margin:0 0 4px;font:500 22px Jost,system-ui,sans-serif}.ed-hist p{margin:0 0 12px;color:#6B5E50;line-height:1.4}
.ed-hi{border-top:1px solid #E3D8C9;padding:12px 0;display:flex;gap:10px;align-items:center}
.ed-hi .w{flex:1;line-height:1.35;min-width:0}.ed-hi .w b{display:block;font-weight:500}.ed-hi .w small{color:#6B5E50;font-size:14px}
.ed-hi .tag{display:inline-block;font-size:13px;color:#2f6b3f;border:1px solid #2f6b3f;padding:1px 6px;margin-top:3px}
.ed-hist input{width:100%;min-height:48px;font:400 16px Jost;padding:0 12px;border:1px solid #E3D8C9;background:#fff;margin:10px 0;border-radius:2px;box-sizing:border-box}body.ed-on *,body.ed-on *::before,body.ed-on *::after{transition-duration:.01ms!important;transition-delay:0s!important;animation-duration:.01ms!important;animation-delay:0s!important;animation-iteration-count:1!important}
body.ed-on .rv{opacity:1!important;transform:none!important}
body.ed-on *{pointer-events:none}
body.ed-on [data-e],body.ed-on [data-eimg],body.ed-on .ed-b,body.ed-on .ed-bar,body.ed-on .ed-bar *,body.ed-on .ed-login,body.ed-on .ed-login *,body.ed-on .ed-ov,body.ed-on .ed-ov *,body.ed-on .ed-add,body.ed-on .ed-fmt,body.ed-on .ed-fmt *,body.ed-on .ed-hist,body.ed-on .ed-hist *{pointer-events:auto}
.ed-dim{opacity:.22}
body.ed-on:has([data-e],[data-eimg])>*:not(:has([data-e],[data-eimg])):not([data-e]):not([data-eimg]):not(.ed-b):not(.ed-bar):not(.ed-login):not(.ed-ov):not(.ed-add):not(.ed-fmt):not(.ed-hist):not(script):not(style):not(input),
body.ed-on :has([data-e],[data-eimg])>*:not(:has([data-e],[data-eimg])):not([data-e]):not([data-eimg]):not(.ed-b):not(.ed-bar):not(.ed-login):not(.ed-ov):not(.ed-add):not(.ed-fmt):not(.ed-hist):not(script):not(style):not(input){opacity:.22}`;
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
  if('num' in el.dataset)el.addEventListener('blur',()=>{const n=num(el.textContent);obj[f]=n;el.textContent=f==='price'?(n===0?'Besplatno':n+' €'):n+' min'});
  el.addEventListener('blur',()=>{const was=start,now=el.textContent;if(was===now)return;start=now;
    pushU(()=>{applyText(el,obj,f,was)})});
}
function bindAll(root){
  root.querySelectorAll('[data-e]').forEach(el=>{
    if(el._b)return;el._b=1;const [k,i,f]=el.dataset.e.split('.');const obj=E[k]&&E[k].data.items[+i];if(obj)bind(el,k,obj,f)});
  root.querySelectorAll('[data-eimg]').forEach(img=>{
    if(img._b)return;img._b=1;const [k,i,f0]=img.dataset.eimg.split('.');const f=f0||'img';const obj=E[k]&&E[k].data.items[+i];if(!obj)return;
    const host=img.parentElement,ov=document.createElement('div');ov.className='ed-ov';
    const ch=document.createElement('button');ch.className='ed-b alt';ch.textContent='Zamijeni';ch.type='button';
    ch.onclick=ev=>{ev.preventDefault();ev.stopPropagation();pick={img,obj,f};fileIn.click()};ov.appendChild(ch);
    if(k==='gallery'){const rm=document.createElement('button');rm.className='ed-b x';rm.textContent='Ukloni';rm.type='button';
      rm.onclick=ev=>{ev.preventDefault();ev.stopPropagation();if(!confirm('Ukloniti ovu fotografiju? Primjenjuje se tek kad kliknete Spremi.'))return;
        const a=E.gallery.data.items,ix=a.indexOf(obj),nx=host.nextSibling,par=host.parentNode;a.splice(ix,1);host.remove();touch();pushU(()=>{a.splice(ix,0,obj);par.insertBefore(host,nx)})};ov.appendChild(rm)}
    host.appendChild(ov)});
}
function xbtn(label,fn){const b=document.createElement('button');b.type='button';b.className='ed-b x';b.textContent=label;b.style.marginTop='8px';b.onclick=ev=>{ev.preventDefault();ev.stopPropagation();fn()};return b}
function decorate(){
  /* usluge: brisanje i dodavanje */
  document.querySelectorAll('.plist').forEach(pl=>{
    const cat=pl.dataset.cat;
    const addRow=(obj,idx)=>{const d=document.createElement('div');d.className='pr';
      d.innerHTML=`<div><h4 data-e="services.${idx}.name"></h4><small data-e="services.${idx}.dur" data-num>${obj.dur} min</small></div><b data-e="services.${idx}.price" data-num>${obj.price?obj.price+' €':'Besplatno'}</b>`;
      d.querySelector('h4').textContent=obj.name;pl.insertBefore(d,pl.querySelector('.ed-add'));bindAll(d);hook(d,obj);return d};
    const hook=(row,obj)=>{row.firstElementChild.appendChild(xbtn('Obriši uslugu',()=>{if(!confirm('Obrisati ovu uslugu? Primjenjuje se tek kad kliknete Spremi.'))return;
      const a=E.services.data.items,ix=a.indexOf(obj),nx=row.nextSibling,par=row.parentNode;a.splice(ix,1);row.remove();touch();pushU(()=>{a.splice(ix,0,obj);par.insertBefore(row,nx)})}))};
    pl.querySelectorAll('.pr').forEach(row=>{const h=row.querySelector('[data-e]');if(!h)return;const [k,i]=h.dataset.e.split('.');hook(row,E.services.data.items[+i])});
    const add=document.createElement('button');add.type='button';add.className='ed-b alt ed-add';add.textContent='Dodaj uslugu';
    add.onclick=()=>{const obj={name:'Nova usluga',price:0,dur:30,cat};E.services.data.items.push(obj);const row=addRow(obj,E.services.data.items.length-1);touch();pushU(()=>{const a=E.services.data.items;a.splice(a.indexOf(obj),1);row.remove()})};
    pl.appendChild(add);
  });
  /* recenzije */
  const track=document.getElementById('tstTrack');
  const hookT=(slide,obj)=>slide.appendChild(xbtn('Obriši recenziju',()=>{if(!confirm('Obrisati ovu recenziju? Primjenjuje se tek kad kliknete Spremi.'))return;
    const a=E.testimonials.data.items,ix=a.indexOf(obj),nx=slide.nextSibling,par=slide.parentNode;a.splice(ix,1);slide.remove();touch();pushU(()=>{a.splice(ix,0,obj);par.insertBefore(slide,nx)})}));
  track.querySelectorAll('.tst-i').forEach(s=>{const h=s.querySelector('[data-e]');if(!h)return;const [k,i]=h.dataset.e.split('.');hookT(s,E.testimonials.data.items[+i])});
  const addT=document.createElement('button');addT.type='button';addT.className='ed-b alt ed-add';addT.textContent='Dodaj recenziju (pomaknite se na novu)';
  addT.onclick=()=>{const obj={q:'Upišite tekst recenzije',a:'Recenzija klijenta'};E.testimonials.data.items.push(obj);const idx=E.testimonials.data.items.length-1;
    const s=document.createElement('div');s.className='tst-i';s.innerHTML=`<blockquote>“<span data-e="testimonials.${idx}.q"></span>”</blockquote><cite data-e="testimonials.${idx}.a"></cite>`;
    s.querySelector('span').textContent=obj.q;s.querySelector('cite').textContent=obj.a;track.appendChild(s);bindAll(s);hookT(s,obj);touch();pushU(()=>{const a=E.testimonials.data.items;a.splice(a.indexOf(obj),1);s.remove()});
    const n=track.children.length;track.style.transform=`translateX(-${(n-1)*100}%)`};
  track.parentElement.insertAdjacentElement('afterend',addT);
  /* galerija */
  const gal=document.querySelector('.gal');
  const addG=document.createElement('button');addG.type='button';addG.className='ed-b alt ed-add';addG.textContent='Dodaj fotografiju';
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
  saveBtn=document.createElement('button');saveBtn.className='ed-b';saveBtn.textContent='Spremi';saveBtn.disabled=true;saveBtn.onclick=save;
  const ex=document.createElement('button');ex.className='ed-b alt';ex.textContent='Izađi';
  ex.onclick=()=>{if(dirty()&&!confirm('Imate nespremljene promjene. Ipak izaći?'))return;window.onbeforeunload=null;location.href=location.pathname};
  undoBtn=document.createElement('button');undoBtn.className='ed-b alt';undoBtn.textContent='Natrag';undoBtn.disabled=true;undoBtn.onclick=undo;
  const hb=document.createElement('button');hb.className='ed-b alt';hb.textContent='Povijest';hb.onclick=history;
  bar.appendChild(undoBtn);bar.appendChild(hb);bar.appendChild(saveBtn);bar.appendChild(ex);document.body.appendChild(bar);
  fmtUi();if(!WHO)askName();
  document.addEventListener('click',e=>{if(e.target.closest('.gal a')||(e.target.closest('[data-e]')&&e.target.closest('a')))e.preventDefault()},true);
  window.onbeforeunload=e=>{if(dirty()){e.preventDefault();e.returnValue=''}};
}
const PAL=[['Zlatna','#B8935A'],['Tamna','#1B1511'],['Siva','#6B5E50'],['Crvena','#A33A2C'],['Zelena','#2F6B3F']];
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
    const r=await fetch('https://api.github.com/repos/'+REPO+'/commits?sha='+BR+'&path=data&per_page=100&t='+Date.now(),{headers:hdr(),cache:'no-store'});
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
  ui();bindAll(document);decorate();dim();
}
function login(err){
  const o=document.createElement('div');o.className='ed-login';
  o.innerHTML='<div><b style="font-size:20px">Uređivanje stranice</b><p>Unesite pristupni ključ.</p><input type="password" id="edt" autocomplete="off" placeholder="github_pat_..."><p id="ede" style="color:#a33a2c;margin:0 0 10px;min-height:20px"></p><button class="ed-b" style="width:100%" type="button">Prijava</button></div>';
  document.body.appendChild(o);
  o.querySelector('button').onclick=async()=>{TOKEN=o.querySelector('#edt').value.trim();if(!TOKEN)return;
    try{await Promise.all(Object.keys(FILES).map(load));try{localStorage.setItem('s54tok',TOKEN)}catch(x){}o.remove();ui();bindAll(document);decorate();dim()}
    catch(e){TOKEN='';o.querySelector('#ede').textContent='Ključ nije ispravan ili nema pristup.'}};
}
function go(){if(!TOKEN)login();else start()}
if(window.__s54ready)go();else document.addEventListener('s54ready',go,{once:true});
})();
