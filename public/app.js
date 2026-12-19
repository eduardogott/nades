/* Nade lineup trainer: views, routing and screenshot storage. Needs data.js loaded first. */
{
/* ---------- helpers ---------- */
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const slug=s=>s.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const ICON={
 smoke:'<svg viewBox="0 0 16 16"><circle cx="5" cy="9" r="4" fill="currentColor"/><circle cx="10" cy="7" r="4.5" fill="currentColor"/><circle cx="12" cy="11" r="3" fill="currentColor"/></svg>',
 flash:'<svg viewBox="0 0 16 16"><path d="M9 1 3 9h4l-1 6 6-8H8z" fill="currentColor"/></svg>',
 molly:'<svg viewBox="0 0 16 16"><path d="M8 1c1 3 5 5 5 9a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-3-1-5 1-8z" fill="currentColor"/></svg>',
 he:'<svg viewBox="0 0 16 16"><circle cx="8" cy="9.5" r="5.5" fill="currentColor"/><rect x="6" y="1" width="4" height="3" fill="currentColor"/></svg>'};
const CAM='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h3l2-2h6l2 2h3v12H4z" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="12" cy="13" r="3.5" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>';
const CHEV='<svg class="chev" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/></svg>';
const ico=t=>{const k=(TY[t]||TY.S)[0];return `<span class="ico s-${k}">${ICON[k]}</span>`};
const lsGet=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}};
const lsSet=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};

/* ---------- state ---------- */
let notes={},custom=[],customEx=[];
let done=lsGet('nades-done',{});
let filt=lsGet('nades-filter',{type:'all',side:'all'});
let mode='loading',db=null,assets=null,idb=null;
let step=0,seen=new Set(),buildSel=[];
const urls=new WeakMap();

/* ---------- storage: shared (db + assets) or this browser (IndexedDB) ---------- */
function openIdb(){return new Promise(r=>{try{const q=indexedDB.open('nade-trainer',1);q.onupgradeneeded=()=>q.result.createObjectStore('kv');q.onsuccess=()=>r(q.result);q.onerror=()=>r(null)}catch{r(null)}})}
function idbDo(m,...a){return new Promise((res,rej)=>{const s=idb.transaction('kv',/^get/.test(m)?'readonly':'readwrite').objectStore('kv');const q=s[m](...a);q.onsuccess=()=>res(q.result);q.onerror=()=>rej(q.error)})}
async function loadLocal(){
 idb=await openIdb();mode='local';
 if(idb){const keys=await idbDo('getAllKeys'),vals=await idbDo('getAll');
  keys.forEach((k,i)=>{if(k.startsWith('note:'))notes[k.slice(5)]=vals[i];else if(k.startsWith('custom:'))custom.push(vals[i]);else if(k.startsWith('ex:'))customEx.push(vals[i])})}
 render(true);
}
async function boot(){
 const timer=new Promise(r=>setTimeout(()=>r(null),9000));
 try{db=await Promise.race([window.claude?.use?window.claude.use('db'):null,timer])}catch{db=null}
 if(!db)return loadLocal();
 try{assets=await window.claude.use('assets')}catch{assets=null}
 mode='shared';
 db.collection('notes').onSnapshot(s=>{notes={};s.docs.forEach(d=>notes[d.id]=d.data());render(true)},()=>{});
 db.collection('lineups').onSnapshot(s=>{custom=s.docs.map(d=>({...d.data(),id:d.id}));render(true)},()=>{});
 db.collection('executes').onSnapshot(s=>{customEx=s.docs.map(d=>({...d.data(),id:d.id}));render(true)},()=>{});
}
const statusText=()=>mode==='shared'?(assets?'Screenshots and your lineups save to this page, so they show on every device you open it on.':'View only: ask the owner to make you an editor to add screenshots.'):mode==='local'?(idb?'Screenshots save in this browser only.':'Storage unavailable here: screenshots will not be kept.'):'Connecting to saved screenshots…';
async function saveNote(id,patch){
 const n={...(notes[id]||{}),...patch};Object.keys(n).forEach(k=>n[k]==null&&delete n[k]);notes[id]=n;
 if(mode==='shared')await db.doc('notes/'+id).set(n);else if(idb)await idbDo('put',n,'note:'+id);
}
async function storeImage(file){
 if(mode==='shared'){if(!assets)throw new Error('You need edit access to upload screenshots.');const a=await assets.upload(file);return {asset:a.id}}
 if(!idb)throw new Error('This browser has no storage available.');return {blob:file};
}
function imgSrc(ref){
 if(!ref)return '';if(ref.asset)return '/_blob/'+encodeURIComponent(ref.asset);
 if(ref.blob instanceof Blob){if(!urls.has(ref.blob))urls.set(ref.blob,URL.createObjectURL(ref.blob));return urls.get(ref.blob)}return '';
}
async function saveDoc(col,pfx,list,c){
 if(mode==='shared'){const {id,...rest}=c;await db.doc(col+'/'+id).set(rest)}
 else{const i=list.findIndex(x=>x.id===c.id);if(i>=0)list[i]=c;else list.push(c);if(idb)await idbDo('put',c,pfx+c.id);render(true)}
}
async function delDoc(col,pfx,list,id){
 if(mode==='shared')await db.doc(col+'/'+id).delete();
 else{const i=list.findIndex(x=>x.id===id);if(i>=0)list.splice(i,1);if(idb)await idbDo('delete',pfx+id);render(true)}
}

/* ---------- data access ---------- */
function lineups(map,site){
 const base=(L[map+'-'+site]||[]).map(([t,side,title,from,stand,aim,thr,note])=>({id:map+'-'+site+'-'+slug(title),t,side,title,from,stand,aim,throw:thr,note,builtin:true}));
 return base.concat(custom.filter(c=>c.map===map&&c.site===site).map(c=>({...c,builtin:false})));
}
function executes(map,site){
 const ls=lineups(map,site),by=Object.fromEntries(ls.map(l=>[l.id,l]));
 const pre=map+'-'+site+'-';
 const base=(EX[map+'-'+site]||[]).map(([id,title,sum,team,steps])=>({id,title,sum,team,builtin:true,
  steps:steps.map(s=>{const [k,move]=s.split('|');return {l:by[pre+k],move}}).filter(s=>s.l)}));
 const mine=customEx.filter(x=>x.map===map&&x.site===site).map(x=>({...x,builtin:false,steps:(x.steps||[]).map(s=>({l:by[s.l],move:s.move})).filter(s=>s.l)}));
 return base.concat(mine);
}

/* ---------- routing: #map, #map-site, #map-site-x-<exec>, #map-site-nades, #map-site-build, #setup ---------- */
function route(){
 const h=location.hash.slice(1);if(h==='setup')return {setup:true};
 const m=MAPS.find(x=>h===x.id||h.startsWith(x.id+'-'));if(!m)return {};
 const rest=h.slice(m.id.length+1),st=m.sites.find(x=>rest===x[0]||rest.startsWith(x[0]+'-'));
 if(!st)return {m};
 const v=rest.slice(st[0].length+1);
 return {m,s:st[0],sn:st[1],v:v.startsWith('x-')?'x':v||'',x:v.startsWith('x-')?v.slice(2):null};
}
function setHeader(back,where){
 const b=$('#back');b.hidden=back==null;if(back!=null)b.href=back||'#';
 $('#where').textContent=where;document.title=where==='Nade lineup trainer'?where:where+' · Nade lineup trainer';
}

/* ---------- views ---------- */
function viewHome(){
 setHeader(null,'Nade lineup trainer');
 return `<div class="fill maps">${MAPS.map(m=>{const n=m.sites.reduce((a,s)=>a+executes(m.id,s[0]).length,0);
  return `<a class="big map map-${m.id}" href="#${m.id}"><b>${m.name}</b><span>${n} execute${n===1?"":"s"} · ${m.sites.map(s=>s[1].replace(' site','')).join(', ')}</span>${CHEV}</a>`}).join('')}</div>`;
}
function viewMap(m){
 setHeader('#',m.name);
 return `<div class="fill">${m.sites.map(([id,n,d])=>{const ex=executes(m.id,id),ls=lineups(m.id,id);
  return `<a class="big site" href="#${m.id}-${id}"><b>${n.replace(' site','')}</b><span>${d}</span><span>${ex.length} execute${ex.length===1?"":"s"} · ${ls.length} grenades</span>${CHEV}</a>`}).join('')}</div>`;
}
function viewSite(m,s,sn){
 setHeader('#'+m.id,m.name+' '+sn);
 const ex=executes(m.id,s),ls=lineups(m.id,s);
 return `<p class="sec">One-man executes</p><div class="stack">${ex.map(x=>`<a class="big ex" href="#${m.id}-${s}-x-${x.id}"><b>${esc(x.title)}</b><span>${x.steps.length} grenades${x.builtin?'':' · yours'}</span><span class="ic">${x.steps.map(st=>ico(st.l.t)).join('')}</span>${CHEV}</a>`).join('')||'<p class="empty">No executes here yet.</p>'}</div>
 <p class="sec">More</p><div class="stack">
 <a class="big alt" href="#${m.id}-${s}-nades"><b>All single grenades</b><span>${ls.length} lineups, filter by type and side</span>${CHEV}</a>
 <a class="big alt" href="#${m.id}-${s}-build"><b>Build your own execute</b><span>Pick grenades in throw order</span>${CHEV}</a></div>`;
}
function slotHtml(l,k,lab){
 const n=notes[l.id]||{},src=imgSrc(n[k]);
 return src?`<div class="slot has" tabindex="0" data-slot="${k}" data-id="${esc(l.id)}" role="button" aria-label="${lab}: open full size"><img src="${esc(src)}" alt="${lab} for ${esc(l.title)}"><span class="lbl">${lab}</span><button class="x" data-rm="${k}" data-id="${esc(l.id)}">Remove</button></div>`
 :`<div class="slot" tabindex="0" data-slot="${k}" data-id="${esc(l.id)}" role="button" aria-label="Add ${lab.toLowerCase()} screenshot">${CAM}<strong>${lab}</strong><span>Tap to add a screenshot</span></div>`;
}
function lineupBody(l){
 const n=notes[l.id]||{},ty=TY[l.t]||TY.S;
 return `<div class="tags"><span class="tg s-${ty[0]}">${ICON[ty[0]]}${ty[1]}</span><span class="tg side-${esc(l.side)}">${esc(l.side)}</span>${l.builtin?'':'<span class="tg mine">Yours</span>'}</div>
 <div class="shots">${slotHtml(l,'pos','Where to stand')}${slotHtml(l,'aim','Where to aim')}</div>
 <dl><dt>From</dt><dd>${esc(l.from)}</dd><dt>Stand</dt><dd>${esc(l.stand)}</dd><dt>Aim</dt><dd>${esc(l.aim)}</dd><dt>Throw</dt><dd><span class="throw">${esc(l.throw)}</span></dd></dl>
 ${l.note?`<p class="note">${esc(l.note)}</p>`:''}
 <div class="setpos"><input id="sp-${esc(l.id)}" data-sp="${esc(l.id)}" placeholder="Paste getpos output" value="${esc(n.setpos||'')}" aria-label="setpos for ${esc(l.title)}"><button data-copy="${esc(l.id)}">Copy</button></div>`;
}
let curEx=null;
function viewExec(m,s,sn,xid){
 const x=executes(m.id,s).find(e=>e.id===xid);
 if(!x){setHeader('#'+m.id+'-'+s,m.name+' '+sn);return `<p class="empty">This execute no longer exists.</p>`}
 curEx=x;setHeader('#'+m.id+'-'+s,x.title);
 const N=x.steps.length;step=Math.max(0,Math.min(step,N));seen.add(step);
 const dots=`<div class="dots" role="list">${x.steps.map((st,i)=>`<button data-step="${i}" aria-label="Step ${i+1}: ${esc(st.l.title)}" ${i===step?'aria-current="step"':''} class="${seen.has(i)?'seen':''}"><span class="s-${TY[st.l.t][0]}">${ICON[TY[st.l.t][0]]}</span>${i+1}</button>`).join('')}<button data-step="${N}" aria-label="Team swings" ${step===N?'aria-current="step"':''}>Go</button></div>`;
 let body;
 if(step<N){const st=x.steps[step];
  body=`<p class="kicker">Grenade ${step+1} of ${N}</p><h1>${esc(st.l.title)}</h1>${st.move?`<p class="move"><strong>Move:</strong> ${esc(st.move)}</p>`:step===0?`<p class="move">${esc(x.sum)}</p>`:''}${lineupBody(st.l)}`;
 }else{
  body=`<div class="swing"><h2>Team swings</h2><p>${esc(x.team||'Swing as the last grenade lands.')}</p></div>
  <ol class="order">${x.steps.map((st,i)=>`<li><b>${i+1}</b>${ico(st.l.t)}<span>${esc(st.l.title)} <span class="small">· ${esc(st.l.throw)}</span></span></li>`).join('')}</ol>
  <p class="tips">Drill it: run the whole sequence 10 times in a row without stopping. Throw the next grenade while walking to its spot, and pull it out before you arrive. Use the step buttons to drill one throw at a time.</p>
  <div class="acts"><label><input type="checkbox" data-done="${esc('ex:'+m.id+'-'+s+'-'+x.id)}"${done['ex:'+m.id+'-'+s+'-'+x.id]?' checked':''}> I can do this execute</label>${x.builtin?'':`<button class="del" data-delex="${esc(x.id)}">Delete execute</button>`}</div>`;
 }
 return `<div class="player">${dots}${body}</div>
 <div class="nav"><button id="prev" ${step===0?'disabled':''}>Back</button><button id="next" class="go">${step<N-1?'Next grenade':step===N-1?'Team swings':'Start over'}</button></div>`;
}
function viewNades(m,s,sn){
 setHeader('#'+m.id+'-'+s,sn+' grenades');
 const ls=lineups(m.id,s);
 const chip=(g,v,t)=>`<button class="chip" data-f="${g}" data-v="${v}" aria-pressed="${filt[g]===v}">${t}</button>`;
 return `<div class="bar">${chip('type','all','All')}${Object.values(TY).map(([k,t])=>chip('type',k,t)).join('')}${chip('side','all','Both sides')}${chip('side','T','T')}${chip('side','CT','CT')}</div>
 <div class="list" id="list">${ls.map(l=>`<article class="card" data-type="${TY[l.t][0]}" data-side="${esc(l.side)}"><h3>${esc(l.title)}</h3>${lineupBody(l)}
  <div class="acts"><label><input type="checkbox" data-done="${esc(l.id)}"${done[l.id]?' checked':''}> Learned it</label>${l.builtin?'':`<button class="del" data-del="${esc(l.id)}">Delete</button>`}</div></article>`).join('')}</div>
 <p class="empty" id="none" hidden>No lineups match these filters.</p>
 <section class="panel"><h3>Add a single grenade</h3><form id="addf">
 <div class="row"><label>Grenade<select id="f-type">${Object.entries(TY).map(([k,v])=>`<option value="${k}">${v[1]}</option>`).join('')}</select></label>
 <label>Side<select id="f-side"><option>T</option><option>CT</option></select></label>
 <label>Throw<select id="f-throw"><option>Left click</option><option>Jump-throw</option><option>Run + jump-throw</option><option>Right click (underhand)</option><option>Left + right (mid throw)</option><option>Walk + throw</option></select></label></div>
 <label>Name<input id="f-title" required placeholder="e.g. Stairs smoke"></label>
 <label>From<input id="f-from" placeholder="e.g. T spawn"></label>
 <label>Where to stand<textarea id="f-stand" rows="2"></textarea></label>
 <label>Where to aim<textarea id="f-aim" rows="2"></textarea></label>
 <label>Notes<input id="f-note"></label>
 <button class="primary" type="submit">Save grenade</button><p class="small" id="f-msg" role="status"></p></form></section>`;
}
function viewBuild(m,s,sn){
 setHeader('#'+m.id+'-'+s,'New '+sn+' execute');
 const ls=lineups(m.id,s);buildSel=buildSel.filter(id=>ls.some(l=>l.id===id));
 return `<p class="small">Tap grenades in the order one player throws them. Missing one? Add it under All single grenades first.</p>
 <div class="pick" id="pick">${ls.map(l=>{const i=buildSel.indexOf(l.id);return `<button data-pick="${esc(l.id)}" aria-pressed="${i>=0}"><span class="n">${i>=0?i+1:''}</span>${ico(l.t)}<span>${esc(l.title)} <span class="small">· ${esc(l.from)}</span></span></button>`}).join('')}</div>
 <section class="panel"><form id="exf"><label>Execute name<input id="x-title" required placeholder="e.g. Fast A from ramp"></label>
 <label>What the team does<textarea id="x-team" rows="3" placeholder="e.g. Palace and ramp swing when the stairs smoke blooms."></textarea></label>
 <button class="primary" type="submit">Save execute</button><p class="small" id="x-msg" role="status"></p></form></section>`;
}
const CFG=`sv_cheats 1
sv_infinite_ammo 1
ammo_grenade_limit_total 5
sv_grenade_trajectory_prac_pipreview 1
sv_showimpacts 1
mp_roundtime_defuse 60
mp_freezetime 0
mp_buy_anywhere 1
mp_buytime 9999
mp_maxmoney 60000
mp_startmoney 60000
bot_kick
mp_warmup_end
mp_restartgame 1`;
function viewSetup(){
 setHeader('#','Setup');
 return `<section class="panel"><h3>Saving</h3><p class="small" id="stat">${statusText()}</p></section>
 <section class="panel"><h3>Practice server config</h3><p class="small">Start a private match, open the console and paste this. At each lineup spot type <code>getpos</code> and paste the output into that grenade; <code>sv_rethrow_last_grenade</code> repeats your last throw.</p>
 <pre>${CFG}</pre><button id="copycfg" class="primary wide">Copy config</button><p class="small" id="cfgmsg" role="status"></p></section>
 <section class="panel"><h3>About the built-in lineups</h3><p class="small">They are written descriptions to start from. Confirm each one on a practice server, then add your own stand and aim screenshots. Map updates can move lineups.</p></section>`;
}
function applyFilters(){
 let shown=0;document.querySelectorAll('#list .card').forEach(c=>{const ok=(filt.type==='all'||c.dataset.type===filt.type)&&(filt.side==='all'||c.dataset.side===filt.side);c.hidden=!ok;shown+=ok});
 const n=$('#none');if(n)n.hidden=!!shown||!document.querySelector('#list .card');
}
let last='';
function render(fromData){
 const r=route(),key=location.hash;
 if(fromData&&key===last&&document.activeElement?.matches('input,textarea,select'))return;
 if(key!==last&&r.v!=='x'){step=0;seen=new Set()}
 if(key!==last&&r.v==='x'&&!last.startsWith(key)){step=0;seen=new Set()}
 const y=scrollY;
 $('#app').innerHTML=r.setup?viewSetup():!r.m?viewHome():!r.s?viewMap(r.m):r.v==='x'?viewExec(r.m,r.s,r.sn,r.x):r.v==='nades'?viewNades(r.m,r.s,r.sn):r.v==='build'?viewBuild(r.m,r.s,r.sn):viewSite(r.m,r.s,r.sn);
 applyFilters();
 if(fromData&&key===last)scrollTo(0,y);else scrollTo(0,0);
 last=key;
}
function goStep(i){if(!curEx)return;const N=curEx.steps.length;step=i>N?0:Math.max(0,i);if(step===0&&i>N)seen=new Set();render(true);scrollTo(0,0)}

/* ---------- interactions ---------- */
let target=null;
const flash=(id,msg)=>{const e=$(id);if(e){e.textContent=msg;setTimeout(()=>{if(e.isConnected)e.textContent=''},3000)}};
async function putShot(id,k,file){
 if(!file||!file.type.startsWith('image/'))return;
 const el=document.querySelector(`.slot[data-id="${CSS.escape(id)}"][data-slot="${k}"]`);
 if(el)el.innerHTML='<strong>Uploading…</strong>';
 try{const ref=await storeImage(file);await saveNote(id,{[k]:ref});render(true)}
 catch(e){if(el)el.innerHTML='<strong>Upload failed</strong><span>'+esc(e.message||'Try again')+'</span>'}
}
function armed(b,label,fn){if(b.dataset.armed)return fn();b.dataset.armed=1;const t=b.textContent;b.textContent='Tap again to delete';setTimeout(()=>{if(b.isConnected){delete b.dataset.armed;b.textContent=t}},3000)}
document.addEventListener('click',async e=>{
 const t=e.target;
 const rm=t.closest('[data-rm]');if(rm){e.stopPropagation();await saveNote(rm.dataset.id,{[rm.dataset.rm]:null});render(true);return}
 const sl=t.closest('.slot');
 if(sl){const src=imgSrc((notes[sl.dataset.id]||{})[sl.dataset.slot]);
  if(src){$('#lbImg').src=src;$('#lbCap').textContent=sl.querySelector('.lbl').textContent+' · tap to close';$('#lb').showModal()}
  else{target=[sl.dataset.id,sl.dataset.slot];$('#picker').value='';$('#picker').click()}return}
 if(t.closest('#lb')){$('#lb').close();return}
 if(t.closest('#next'))return goStep(step+1);
 if(t.closest('#prev'))return goStep(step-1);
 const sb=t.closest('[data-step]');if(sb)return goStep(+sb.dataset.step);
 const f=t.closest('[data-f]');if(f){filt[f.dataset.f]=f.dataset.v;lsSet('nades-filter',filt);document.querySelectorAll(`[data-f="${f.dataset.f}"]`).forEach(b=>b.setAttribute('aria-pressed',b===f));applyFilters();return}
 const pk=t.closest('[data-pick]');if(pk){const id=pk.dataset.pick,i=buildSel.indexOf(id);if(i>=0)buildSel.splice(i,1);else buildSel.push(id);
  document.querySelectorAll('[data-pick]').forEach(b=>{const j=buildSel.indexOf(b.dataset.pick);b.setAttribute('aria-pressed',j>=0);b.querySelector('.n').textContent=j>=0?j+1:''});return}
 const cp=t.closest('[data-copy]');if(cp){const v=document.getElementById('sp-'+cp.dataset.copy).value.trim();try{await navigator.clipboard.writeText(v);cp.textContent='Copied'}catch{cp.textContent='Select + copy'}setTimeout(()=>{if(cp.isConnected)cp.textContent='Copy'},1500);return}
 if(t.id==='copycfg'){try{await navigator.clipboard.writeText(CFG);flash('#cfgmsg','Copied. Paste it into the CS2 console.')}catch{flash('#cfgmsg','Select the text above to copy.')}return}
 const dl=t.closest('[data-del]');if(dl)return armed(dl,'',()=>delDoc('lineups','custom:',custom,dl.dataset.del));
 const dx=t.closest('[data-delex]');if(dx)return armed(dx,'',async()=>{const r=route();await delDoc('executes','ex:',customEx,dx.dataset.delex);location.hash=r.m.id+'-'+r.s});
});
document.addEventListener('keydown',e=>{
 const sl=e.target.closest?.('.slot');if(sl&&(e.key==='Enter'||e.key===' ')&&e.target===sl){e.preventDefault();sl.click();return}
 if(route().v==='x'&&!e.target.matches?.('input,textarea,select')){if(e.key==='ArrowRight')goStep(step+1);if(e.key==='ArrowLeft'&&step>0)goStep(step-1)}
});
let tx=null,ty0=null;
document.addEventListener('touchstart',e=>{if(route().v!=='x'||e.target.closest('.dots,input'))return tx=null;tx=e.touches[0].clientX;ty0=e.touches[0].clientY},{passive:true});
document.addEventListener('touchend',e=>{if(tx==null)return;const dx=e.changedTouches[0].clientX-tx,dy=e.changedTouches[0].clientY-ty0;tx=null;
 if(Math.abs(dx)>70&&Math.abs(dx)>Math.abs(dy)*1.5){if(dx<0&&curEx&&step<curEx.steps.length)goStep(step+1);else if(dx>0&&step>0)goStep(step-1)}},{passive:true});
document.addEventListener('change',e=>{
 const t=e.target;
 if(t.id==='picker'&&target){putShot(target[0],target[1],t.files[0]);return}
 if(t.dataset.done){if(t.checked)done[t.dataset.done]=1;else delete done[t.dataset.done];lsSet('nades-done',done);return}
 if(t.dataset.sp)saveNote(t.dataset.sp,{setpos:t.value.trim()||null});
});
document.addEventListener('paste',e=>{
 const sl=document.activeElement?.closest?.('.slot');if(!sl)return;
 const f=[...(e.clipboardData?.files||[])].find(x=>x.type.startsWith('image/'));
 if(f){e.preventDefault();putShot(sl.dataset.id,sl.dataset.slot,f)}
});
document.addEventListener('dragover',e=>{const sl=e.target.closest?.('.slot');if(sl){e.preventDefault();sl.classList.add('over')}});
document.addEventListener('dragleave',e=>{e.target.closest?.('.slot')?.classList.remove('over')});
document.addEventListener('drop',e=>{const sl=e.target.closest?.('.slot');if(!sl)return;e.preventDefault();sl.classList.remove('over');putShot(sl.dataset.id,sl.dataset.slot,e.dataTransfer.files[0])});
document.addEventListener('submit',async e=>{
 e.preventDefault();const r=route();const v=i=>$('#'+i).value.trim();
 if(e.target.id==='addf'){if(!v('f-title'))return;
  const c={id:r.m.id+'-'+r.s+'-u'+Date.now().toString(36),map:r.m.id,site:r.s,t:v('f-type'),side:v('f-side'),title:v('f-title'),from:v('f-from'),stand:v('f-stand'),aim:v('f-aim'),throw:v('f-throw'),note:v('f-note')};
  try{await saveDoc('lineups','custom:',custom,c);e.target.reset();flash('#f-msg','Saved. Add its screenshots on the card above.')}catch(err){flash('#f-msg','Could not save: '+(err.message||'no edit access'))}}
 if(e.target.id==='exf'){if(!v('x-title'))return;if(buildSel.length<2)return flash('#x-msg','Pick at least two grenades.');
  const id='u'+Date.now().toString(36);
  const c={id,map:r.m.id,site:r.s,title:v('x-title'),team:v('x-team'),sum:'Your execute.',steps:buildSel.map(l=>({l}))};
  try{await saveDoc('executes','ex:',customEx,c);buildSel=[];location.hash=r.m.id+'-'+r.s+'-x-'+id}catch(err){flash('#x-msg','Could not save: '+(err.message||'no edit access'))}}
});
addEventListener('hashchange',()=>render());
addEventListener('claude:export',e=>{const r=route();if(!r.s)return;
 const rows=[];executes(r.m.id,r.s).forEach(x=>x.steps.forEach((st,i)=>rows.push({Execute:x.title,Step:String(i+1),Grenade:TY[st.l.t][1],Name:st.l.title,Move:st.move||'',Stand:st.l.stand,Aim:st.l.aim,Throw:st.l.throw,Team:x.team})));
 e.detail.setRows('#app',rows)});

render();
boot();
}
