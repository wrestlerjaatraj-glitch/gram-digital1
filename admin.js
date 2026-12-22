(function(){
const {esc, validUrl, govDomain, configured, api, load} = GD;
const app = document.getElementById('app');
let token = null, DB = null, tab = 'services', msg = '';
const BADGES = ['Available Online','CSC Operator Required','Authorized Partner Required','Citizen Self-Service','Information Only','State Specific'];
const say = (t, bad) => { msg = `<p role="status" class="${bad?'err':'ok'}">${esc(t)}</p>`; };
const rpc = (fn, body) => api('/rest/v1/rpc/' + fn, {method:'POST', body, token});
const rest = (path, o={}) => api('/rest/v1/' + path, {token, headers:{Prefer:'return=minimal'}, ...o});

function setup() {
  app.innerHTML = `<h1>GRAM DIGITAL Admin</h1><div class="card"><p><b>Database not connected.</b> The admin panel only works against a real database, so nothing is stored in this browser.</p>
  <ol><li>Create a Supabase project.</li><li>Run <code>supabase/schema.sql</code>, then <code>supabase/seed.sql</code> in the SQL editor.</li>
  <li>Create your admin user under Authentication → Users, then run <code>insert into admin_users(user_id) select id from auth.users where email='you@example.com';</code></li>
  <li>Put the project URL and <b>publishable</b> key in <code>assets/config.js</code> (never the secret key) and redeploy.</li></ol></div>`;
}
function login(err) {
  app.innerHTML = `<h1>Admin login</h1><form class="card stack" id="lf"><input name="email" type="email" required autocomplete="username" placeholder="Email" aria-label="Email">
  <input name="password" type="password" required autocomplete="current-password" placeholder="Password" aria-label="Password"><button class="btn">Sign in</button><p class="err" role="alert">${esc(err||'')}</p></form>`;
  document.getElementById('lf').onsubmit = async e => {
    e.preventDefault(); const f = Object.fromEntries(new FormData(e.target));
    try {
      const r = await api('/auth/v1/token?grant_type=password', {method:'POST', body:f});
      token = r.access_token;
      if (!(await rpc('is_admin', {}))) { token = null; return login('This account is not an admin.'); }
      DB = await load(token); draw();
    } catch (x) { login(x.message); }
  };
}
const refresh = async () => { DB = await load(token); draw(); };
function draw() {
  const T = ['services','suggestions','categories','places','home','import'];
  app.innerHTML = `<h1>GRAM DIGITAL Admin</h1><div class="tabs" role="tablist">${T.map(t=>`<button role="tab" class="${t===tab?'on':''}" data-t="${t}">${t}</button>`).join('')}<button id="out">Sign out</button></div>${msg}<div id="pane"></div>`;
  msg = '';
  app.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { tab = b.dataset.t; draw(); });
  document.getElementById('out').onclick = () => { token = null; DB = null; login(); };
  ({services, suggestions, categories, places, home, import:imp})[tab]();
}
const pane = () => document.getElementById('pane');
async function run(fn, ok) { try { await fn(); say(ok); await refresh(); } catch (x) { say(x.message, true); draw(); } }

// ---- services ----
function services(){
  pane().innerHTML = `<p><button class="btn" id="new">+ Add service</button> <input id="flt" placeholder="Filter" aria-label="Filter"></p>
  <table><tr><th>Name</th><th>Category</th><th>Link</th><th></th></tr>${DB.services.map(s=>`<tr data-n="${esc((s.name+s.slug).toLowerCase())}"><td>${esc(s.name)}<br><small>${esc(s.slug)}</small></td><td>${esc(s.category)}</td><td>${s.verified?'✅ checked '+esc(s.checked_on||''):'⏳ pending'}</td>
  <td><button class="sm" data-e="${esc(s.slug)}">Edit</button> <button class="sm" data-d="${esc(s.slug)}">Delete</button></td></tr>`).join('')}</table>`;
  document.getElementById('new').onclick = () => form({});
  document.getElementById('flt').oninput = e => pane().querySelectorAll('tr[data-n]').forEach(r => r.hidden = !r.dataset.n.includes(e.target.value.toLowerCase()));
  pane().querySelectorAll('[data-e]').forEach(b => b.onclick = () => form(DB.services.find(s=>s.slug===b.dataset.e)));
  pane().querySelectorAll('[data-d]').forEach(b => b.onclick = () => { if (confirm('Delete '+b.dataset.d+'? This is logged in update history.')) run(()=>rest('services?slug=eq.'+encodeURIComponent(b.dataset.d),{method:'DELETE'}),'Deleted.'); });
}
function form(s) {
  const v = k => esc(s[k]??'');
  pane().innerHTML = `<form class="card" id="sf"><div class="two">
  <label class="field">Slug (a-z, 0-9, -)<input name="slug" required pattern="[a-z0-9\\-]{2,80}" value="${v('slug')}" ${s.slug?'readonly':''}></label>
  <label class="field">Category<select name="category">${DB.categories.map(c=>`<option value="${esc(c.id)}" ${c.id===s.category?'selected':''}>${esc(c.name)}</option>`).join('')}</select></label>
  <label class="field">Name<input name="name" required value="${v('name')}"></label><label class="field">Hindi name<input name="name_hi" value="${v('name_hi')}"></label>
  <label class="field">Department<input name="department" required value="${v('department')}"></label><label class="field">Keywords<input name="keywords" value="${v('keywords')}"></label>
  <label class="field">Official website (https)<input name="official_url" value="${v('official_url')}"></label><label class="field">Application / info link (https)<input name="application_url" value="${v('application_url')}"></label></div>
  <label class="field">Description<textarea name="description">${v('description')}</textarea></label>
  <div class="two"><label class="field">Eligibility (only if officially documented)<textarea name="eligibility">${v('eligibility')}</textarea></label><label class="field">Documents (only if officially documented)<textarea name="documents">${v('documents')}</textarea></label></div>
  <fieldset><legend>Badges</legend>${BADGES.map(b=>`<label><input type="checkbox" name="badge" value="${b}" ${(s.badges||[]).includes(b)?'checked':''}> ${b}</label> `).join('')}</fieldset>
  <label class="field">States (none = national)<select name="states" multiple size="6">${DB.states.map(x=>`<option value="${x.code}" ${(s.states||[]).includes(x.code)?'selected':''}>${esc(x.name)}</option>`).join('')}</select></label>
  <label><input type="checkbox" name="verified" ${s.verified?'checked':''}> I opened this link and confirmed it is the official site</label><br>
  <label><input type="checkbox" name="popular" ${s.popular?'checked':''}> Popular</label> <label><input type="checkbox" name="scheme" ${s.scheme?'checked':''}> Scheme</label> <label><input type="checkbox" name="published" ${s.published===false?'':'checked'}> Published</label>
  <label class="field">Icon (PNG/JPG/WebP, max 200 KB)<input type="file" name="icon" accept="image/png,image/jpeg,image/webp"></label>
  <p><button class="btn">Save</button> <button type="button" class="sm" id="cancel">Cancel</button></p></form>`;
  document.getElementById('cancel').onclick = draw;
  document.getElementById('sf').onsubmit = e => { e.preventDefault(); run(async () => {
    const f = e.target, fd = new FormData(f), o = Object.fromEntries(fd);
    const p = {...s, ...o, badges:fd.getAll('badge'), states:fd.getAll('states'), verified:f.verified.checked, popular:f.popular.checked, scheme:f.scheme.checked, published:f.published.checked};
    ['icon','badge'].forEach(k=>delete p[k]);
    for (const k of ['official_url','application_url']) if (p[k] && !validUrl(p[k])) throw new Error(k+' must be a valid https:// address');
    if (p.verified && !p.official_url) throw new Error('Cannot mark verified without an official link');
    if (p.verified && !govDomain(p.official_url) && !confirm('This is not a .gov.in / .nic.in address. Is it really an official site?')) throw new Error('Cancelled');
    p.checked_on = p.verified ? new Date().toISOString().slice(0,10) : null;
    const file = f.icon.files[0];
    if (file) { if (file.size>204800) throw new Error('Icon is over 200 KB');
      const path = p.slug+'-'+Date.now()+'.'+file.type.split('/')[1];
      await api('/storage/v1/object/icons/'+path,{method:'POST',token,body:file,raw:true,headers:{'Content-Type':file.type}});
      p.icon_url = GD.C.SUPABASE_URL.replace(/\/$/,'')+'/storage/v1/object/public/icons/'+path; }
    await rpc('save_service', {p});
  }, 'Saved.'); };
}
// ---- suggestions ----
async function suggestions(){
  pane().innerHTML = 'Loading…';
  const rows = await rest('suggestions?status=eq.pending&order=created_at',{headers:{Prefer:''}}).catch(x=>{say(x.message,true);return []});
  pane().innerHTML = rows.length ? `<table><tr><th>Name</th><th>URL</th><th>Note</th><th></th></tr>${rows.map(r=>`<tr><td>${esc(r.name)}</td><td>${esc(r.url)} <small>(unverified)</small></td><td>${esc(r.note)}</td>
  <td><button class="sm" data-a="${r.id}">Approve → draft</button> <button class="sm" data-r="${r.id}">Reject</button></td></tr>`).join('')}</table>` : '<p>No pending suggestions.</p>';
  pane().querySelectorAll('[data-r]').forEach(b=>b.onclick=()=>run(()=>rest('suggestions?id=eq.'+b.dataset.r,{method:'PATCH',body:{status:'rejected'}}),'Rejected.'));
  pane().querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>{ const r = rows.find(x=>x.id==b.dataset.a);
    form({name:r.name,slug:r.name.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,80),category:'citizen',description:r.note,published:false,verified:false,official_url:'',keywords:'',badges:[],states:[]});
    say('Verify the link yourself before publishing. Then mark the suggestion approved below.'); pane().insertAdjacentHTML('afterbegin',msg); msg='';
    rest('suggestions?id=eq.'+r.id,{method:'PATCH',body:{status:'approved'}}).catch(()=>{}); }); }
// ---- categories ----
function categories(){
  pane().innerHTML = `<table><tr><th>ID</th><th>Name</th><th>हिंदी</th><th>Icon</th><th>Sort</th><th></th></tr>${DB.categories.map(c=>`<tr data-id="${esc(c.id)}"><td>${esc(c.id)}</td>
  <td><input value="${esc(c.name)}" data-k="name"></td><td><input value="${esc(c.name_hi)}" data-k="name_hi"></td><td><input size="3" value="${esc(c.icon)}" data-k="icon"></td><td><input size="3" type="number" value="${c.sort}" data-k="sort"></td>
  <td><button class="sm" data-s>Save</button> <button class="sm" data-x>Delete</button></td></tr>`).join('')}</table>
  <form id="nc" class="card two"><input name="id" required pattern="[a-z0-9\\-]{2,30}" placeholder="id"><input name="name" required placeholder="Name"><input name="name_hi" placeholder="हिंदी नाम"><input name="icon" placeholder="Emoji"><button class="btn">Add category</button></form>`;
  pane().querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>{ const tr=b.closest('tr'), body={}; tr.querySelectorAll('[data-k]').forEach(i=>body[i.dataset.k]=i.dataset.k==='sort'?+i.value:i.value);
    run(()=>rest('categories?id=eq.'+tr.dataset.id,{method:'PATCH',body}),'Saved.'); });
  pane().querySelectorAll('[data-x]').forEach(b=>b.onclick=()=>{ const id=b.closest('tr').dataset.id; if(confirm('Delete category '+id+'? Fails if services use it.')) run(()=>rest('categories?id=eq.'+id,{method:'DELETE'}),'Deleted.'); });
  document.getElementById('nc').onsubmit=e=>{e.preventDefault();const b=Object.fromEntries(new FormData(e.target));b.sort=DB.categories.length;run(()=>rest('categories',{method:'POST',body:b}),'Added.');};
}
// ---- states & districts ----
function places(){
  pane().innerHTML = `<p>${DB.states.length} States/UTs, ${DB.districts.length} districts. Only add districts from an official list such as <a href="https://lgdirectory.gov.in/" target="_blank" rel="noopener noreferrer">LGD</a>.</p>
  <form id="df" class="card two"><label class="field">State<select name="state_code">${DB.states.map(s=>`<option value="${s.code}">${esc(s.name)}</option>`).join('')}</select></label>
  <label class="field">Districts (one per line)<textarea name="names" required></textarea></label><button class="btn">Add districts</button></form>`;
  document.getElementById('df').onsubmit=e=>{e.preventDefault();const f=Object.fromEntries(new FormData(e.target));
    const body=[...new Set(f.names.split('\n').map(x=>x.trim()).filter(Boolean))].map(name=>({state_code:f.state_code,name}));
    run(()=>rest('districts?on_conflict=state_code,name',{method:'POST',body,headers:{Prefer:'resolution=ignore-duplicates,return=minimal'}}),'Districts added.');};
}
// ---- homepage + ticker ----
function home(){
  const sec = DB.settings.sections||{}, tick = DB.settings.ticker||[];
  pane().innerHTML = `<form id="hf" class="card"><h3>Homepage sections</h3>${['categories','ticker','schemes','csc','states','recent','links','about'].map(k=>`<label><input type="checkbox" name="${k}" ${sec[k]!==false?'checked':''}> ${k}</label> `).join('')}
  <h3>Ticker (in order)</h3><p class="muted">Mark "Latest" only for items you have confirmed are a genuine recent update.</p><div id="tk"></div><p><button type="button" class="sm" id="addt">+ Add item</button></p><button class="btn">Save</button></form>`;
  const opts = sel => DB.services.map(s=>`<option value="${esc(s.slug)}" ${s.slug===sel?'selected':''}>${esc(s.name)}</option>`).join('');
  const row = t => `<p class="trow"><select>${opts(t.slug)}</select> <label><input type="checkbox" ${t.latest?'checked':''}> Latest</label> <button type="button" class="sm rm">Remove</button></p>`;
  const tk = document.getElementById('tk'); tk.innerHTML = tick.map(row).join('');
  tk.onclick = e => { if (e.target.classList.contains('rm')) e.target.parentNode.remove(); };
  document.getElementById('addt').onclick = () => tk.insertAdjacentHTML('beforeend', row({}));
  document.getElementById('hf').onsubmit = e => { e.preventDefault();
    const sections = {}; ['categories','ticker','schemes','csc','states','recent','links','about'].forEach(k=>sections[k]=e.target[k].checked);
    const ticker = [...tk.querySelectorAll('.trow')].map(r=>({slug:r.querySelector('select').value, latest:r.querySelector('input').checked}));
    run(()=>rest('site_settings?on_conflict=key',{method:'POST',body:[{key:'sections',value:sections},{key:'ticker',value:ticker}],headers:{Prefer:'resolution=merge-duplicates,return=minimal'}}),'Homepage saved.'); };
}
// ---- import / export ----
const CSVF = ['slug','name','name_hi','category','department','official_url','application_url','verified','keywords','description','eligibility','documents','badges','states','popular','scheme','published'];
const csvCell = v => '"'+String(Array.isArray(v)?v.join(';'):v??'').replace(/"/g,'""')+'"';
function parseCsv(t){ const rows=[]; let r=[],c='',q=false; for(let i=0;i<t.length;i++){const ch=t[i];
  if(q){ if(ch==='"'&&t[i+1]==='"'){c+='"';i++} else if(ch==='"') q=false; else c+=ch; }
  else if(ch==='"') q=true; else if(ch===',') {r.push(c);c='';} else if(ch==='\n'||ch==='\r'){ if(ch==='\r'&&t[i+1]==='\n')i++; r.push(c);c=''; if(r.some(x=>x))rows.push(r); r=[]; } else c+=ch; }
  if(c||r.length){r.push(c);rows.push(r);} return rows; }
const dl = (name, text, type) => { const a=document.createElement('a'); a.href=URL.createObjectURL(new Blob([text],{type})); a.download=name; a.click(); };
function imp(){
  pane().innerHTML = `<div class="card"><h3>Export</h3><button class="btn" id="ej">JSON</button> <button class="btn alt" id="ec">CSV</button>
  <h3>Import</h3><p class="muted">JSON array or CSV with the same columns. Each row passes the same URL checks as the form. Imported links are saved as <b>pending</b> unless you tick the box.</p>
  <input type="file" id="fi" accept=".json,.csv"><br><label><input type="checkbox" id="keepv"> Keep "verified" values from the file (only if you checked them)</label><p><button class="btn" id="go">Import</button></p></div>`;
  document.getElementById('ej').onclick=()=>dl('gram-digital-services.json',JSON.stringify(DB.services.map(({_a,_b,_j,...s})=>s),null,1),'application/json');
  document.getElementById('ec').onclick=()=>dl('gram-digital-services.csv',[CSVF.join(','),...DB.services.map(s=>CSVF.map(k=>csvCell(s[k])).join(','))].join('\n'),'text/csv');
  document.getElementById('go').onclick=()=>run(async()=>{
    const f=document.getElementById('fi').files[0]; if(!f) throw new Error('Choose a file');
    const text=await f.text(); let items;
    if(f.name.endsWith('.json')) items=JSON.parse(text); else { const [h,...rs]=parseCsv(text); items=rs.map(r=>Object.fromEntries(h.map((k,i)=>[k.trim(),r[i]]))); }
    const keep=document.getElementById('keepv').checked, ids=new Set(DB.categories.map(c=>c.id)), codes=new Set(DB.states.map(s=>s.code));
    let n=0;
    for(const [i,it] of items.entries()){
      const list=x=>Array.isArray(x)?x:String(x||'').split(';').map(y=>y.trim()).filter(Boolean), bool=x=>x===true||/^(true|1|yes)$/i.test(x);
      const p={slug:it.slug,name:it.name,name_hi:it.name_hi||'',category:it.category,department:it.department||'',official_url:it.official_url||'',application_url:it.application_url||'',keywords:it.keywords||'',
        description:it.description||'',eligibility:it.eligibility||'',documents:it.documents||'',badges:list(it.badges),states:list(it.states),popular:bool(it.popular),scheme:bool(it.scheme),published:it.published===undefined||it.published===''?true:bool(it.published)};
      if(!/^[a-z0-9-]{2,80}$/.test(p.slug||'')) throw new Error('Row '+(i+1)+': bad slug');
      if(!ids.has(p.category)) throw new Error('Row '+(i+1)+': unknown category');
      if(p.badges.some(b=>!BADGES.includes(b))||p.states.some(c=>!codes.has(c))) throw new Error('Row '+(i+1)+': unknown badge or state code');
      for(const k of ['official_url','application_url']) if(p[k]&&!validUrl(p[k])) throw new Error('Row '+(i+1)+': invalid '+k);
      p.verified=keep&&bool(it.verified)&&!!p.official_url; p.checked_on=p.verified?new Date().toISOString().slice(0,10):null;
      await rpc('save_service',{p}); n++;
    } say(n+' services imported.'); }, '');
}
if (!configured) setup(); else login();
})();
