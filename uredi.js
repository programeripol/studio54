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
async function put(path,content,sha,msg){
  const body={message:msg,content,branch:BR};if(sha)body.sha=sha;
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
.ed-bar{position:fixed;left:0;right:0;bottom:0;z-index:99999;background:#FBF7F1;border-top:1px solid #E3D8C9;padding:10px 14px calc(10px + env(safe-area-inset-bottom));display:flex;gap:8px;align-items:center;font:400 15px Jost,system-ui,sans-serif;color:#1B1511}
.ed-bar .m{flex:1;line-height:1.25}.ed-bar .m.ok{color:#2f6b3f}.ed-bar .m.bad{color:#a33a2c}.ed-bar .ed-b[disabled]{opacity:.35}
.ed-login{position:fixed;inset:0;z-index:100000;background:rgba(27,21,17,.55);display:flex;align-items:center;justify-content:center;padding:20px}
.ed-login div{background:#FBF7F1;max-width:380px;width:100%;padding:22px;border-radius:4px;font:400 16px Jost,system-ui,sans-serif;color:#1B1511}
.ed-login input{width:100%;min-height:48px;font:400 16px Jost;padding:0 12px;border:1px solid #E3D8C9;background:#fff;margin:10px 0;border-radius:2px}
body{padding-bottom:80px}body.ed-on *,body.ed-on *::before,body.ed-on *::after{transition-duration:.01ms!important;transition-delay:0s!important;animation-duration:.01ms!important;animation-delay:0s!important;animation-iteration-count:1!important}
body.ed-on .rv{opacity:1!important;transform:none!important}
body.ed-on *{pointer-events:none}
body.ed-on [data-e],body.ed-on [data-eimg],body.ed-on .ed-b,body.ed-on .ed-bar,body.ed-on .ed-bar *,body.ed-on .ed-login,body.ed-on .ed-login *,body.ed-on .ed-ov,body.ed-on .ed-ov *,body.ed-on .ed-add{pointer-events:auto}
.ed-dim{opacity:.22}
body.ed-on:has([data-e],[data-eimg])>*:not(:has([data-e],[data-eimg])):not([data-e]):not([data-eimg]):not(.ed-b):not(.ed-bar):not(.ed-login):not(.ed-ov):not(.ed-add):not(script):not(style):not(input),
body.ed-on :has([data-e],[data-eimg])>*:not(:has([data-e],[data-eimg])):not([data-e]):not([data-eimg]):not(.ed-b):not(.ed-bar):not(.ed-login):not(.ed-ov):not(.ed-add):not(script):not(style):not(input){opacity:.22}`;
document.head.appendChild(css);
let bar,msgEl,saveBtn,fileIn,pick=null;
const dirty=()=>Object.keys(E).some(k=>JSON.stringify(E[k].data)!==E[k].orig);
function status(t,c){msgEl.textContent=t;msgEl.className='m '+(c||'')}
function touch(){saveBtn.disabled=!dirty()||saving;if(dirty()&&!saving)status('Imate nespremljene promjene.')}
const num=t=>parseInt(String(t).replace(/\D/g,''),10)||0;
function bind(el,k,obj,f){
  el.contentEditable=(function(){el.contentEditable='plaintext-only';return el.contentEditable==='plaintext-only'?'plaintext-only':'true'})();
  el.spellcheck=false;
  el.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();el.blur()}});
  el.addEventListener('input',()=>{obj[f]='n' in el.dataset?num(el.textContent):el.textContent.trim();
    document.querySelectorAll('[data-e]').forEach(o=>{if(o.dataset.e!==el.dataset.e)return;if(o!==el)o.textContent=el.textContent;
      if('tel' in o.dataset)o.href='tel:'+el.textContent.replace(/[^+\d]/g,'');if('mail' in o.dataset)o.href='mailto:'+el.textContent.trim()});touch()});
  if('num' in el.dataset)el.addEventListener('blur',()=>{const n=num(el.textContent);obj[f]=n;el.textContent=f==='price'?(n===0?'Besplatno':n+' €'):n+' min'});
}
function bindAll(root){
  root.querySelectorAll('[data-e]').forEach(el=>{
    if(el._b)return;el._b=1;const [k,i,f]=el.dataset.e.split('.');const obj=E[k]&&E[k].data.items[+i];if(obj)bind(el,k,obj,f)});
  root.querySelectorAll('[data-eimg]').forEach(img=>{
    if(img._b)return;img._b=1;const [k,i]=img.dataset.eimg.split('.');const obj=E[k]&&E[k].data.items[+i];if(!obj)return;
    const host=img.parentElement,ov=document.createElement('div');ov.className='ed-ov';
    const ch=document.createElement('button');ch.className='ed-b alt';ch.textContent='Zamijeni';ch.type='button';
    ch.onclick=ev=>{ev.preventDefault();ev.stopPropagation();pick={img,obj};fileIn.click()};ov.appendChild(ch);
    if(k==='gallery'){const rm=document.createElement('button');rm.className='ed-b x';rm.textContent='Ukloni';rm.type='button';
      rm.onclick=ev=>{ev.preventDefault();ev.stopPropagation();if(!confirm('Ukloniti ovu fotografiju? Primjenjuje se tek kad kliknete Spremi.'))return;
        const a=E.gallery.data.items;a.splice(a.indexOf(obj),1);host.remove();touch()};ov.appendChild(rm)}
    host.appendChild(ov)});
}
function xbtn(label,fn){const b=document.createElement('button');b.type='button';b.className='ed-b x';b.textContent=label;b.style.marginTop='8px';b.onclick=ev=>{ev.preventDefault();ev.stopPropagation();fn()};return b}
function decorate(){
  /* usluge: brisanje i dodavanje */
  document.querySelectorAll('.plist').forEach(pl=>{
    const cat=pl.dataset.cat;
    const addRow=(obj,idx)=>{const d=document.createElement('div');d.className='pr';
      d.innerHTML=`<div><h4 data-e="services.${idx}.name"></h4><small data-e="services.${idx}.dur" data-num>${obj.dur} min</small></div><b data-e="services.${idx}.price" data-num>${obj.price?obj.price+' €':'Besplatno'}</b>`;
      d.querySelector('h4').textContent=obj.name;pl.insertBefore(d,pl.querySelector('.ed-add'));bindAll(d);hook(d,obj)};
    const hook=(row,obj)=>{row.firstElementChild.appendChild(xbtn('Obriši uslugu',()=>{if(!confirm('Obrisati ovu uslugu? Primjenjuje se tek kad kliknete Spremi.'))return;
      const a=E.services.data.items;a.splice(a.indexOf(obj),1);row.remove();touch()}))};
    pl.querySelectorAll('.pr').forEach(row=>{const h=row.querySelector('[data-e]');if(!h)return;const [k,i]=h.dataset.e.split('.');hook(row,E.services.data.items[+i])});
    const add=document.createElement('button');add.type='button';add.className='ed-b alt ed-add';add.textContent='Dodaj uslugu';
    add.onclick=()=>{const obj={name:'Nova usluga',price:0,dur:30,cat};E.services.data.items.push(obj);addRow(obj,E.services.data.items.length-1);touch()};
    pl.appendChild(add);
  });
  /* recenzije */
  const track=document.getElementById('tstTrack');
  const hookT=(slide,obj)=>slide.appendChild(xbtn('Obriši recenziju',()=>{if(!confirm('Obrisati ovu recenziju? Primjenjuje se tek kad kliknete Spremi.'))return;
    const a=E.testimonials.data.items;a.splice(a.indexOf(obj),1);slide.remove();touch()}));
  track.querySelectorAll('.tst-i').forEach(s=>{const h=s.querySelector('[data-e]');if(!h)return;const [k,i]=h.dataset.e.split('.');hookT(s,E.testimonials.data.items[+i])});
  const addT=document.createElement('button');addT.type='button';addT.className='ed-b alt ed-add';addT.textContent='Dodaj recenziju (pomaknite se na novu)';
  addT.onclick=()=>{const obj={q:'Upišite tekst recenzije',a:'Recenzija klijenta'};E.testimonials.data.items.push(obj);const idx=E.testimonials.data.items.length-1;
    const s=document.createElement('div');s.className='tst-i';s.innerHTML=`<blockquote>“<span data-e="testimonials.${idx}.q"></span>”</blockquote><cite data-e="testimonials.${idx}.a"></cite>`;
    s.querySelector('span').textContent=obj.q;s.querySelector('cite').textContent=obj.a;track.appendChild(s);bindAll(s);hookT(s,obj);touch();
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
      const a=document.createElement('a');a.href='#';a.innerHTML=`<img data-eimg="gallery.${idx}.img" alt="Rad iz salona">`;a.querySelector('img').src=d;document.querySelector('.gal').appendChild(a);bindAll(a)}
    else{pick.obj.img=d;pick.img.src=d}
    touch()}catch(e){status('Slika se nije mogla učitati.','bad')}pick=null;
}
async function save(){
  if(saving)return;saving=true;saveBtn.disabled=true;status('Spremam...');
  try{
    for(const k of Object.keys(E)){
      if(JSON.stringify(E[k].data)===E[k].orig)continue;
      for(const it of E[k].data.items){
        if(it.img&&it.img.startsWith('data:')){const path='img/'+slug(it.name||'slika')+'-'+Date.now().toString(36)+'.webp';
          await put(path,it.img.split(',')[1],null,'Uređivanje na stranici: nova slika');it.img=path}}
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
  bar.appendChild(saveBtn);bar.appendChild(ex);document.body.appendChild(bar);
  document.addEventListener('click',e=>{if(e.target.closest('.gal a')||(e.target.closest('[data-e]')&&e.target.closest('a')))e.preventDefault()},true);
  window.onbeforeunload=e=>{if(dirty()){e.preventDefault();e.returnValue=''}};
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
