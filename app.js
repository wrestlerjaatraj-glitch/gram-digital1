(async function(){
const {esc, validUrl, configured, api, load} = GD;
const $ = s => document.querySelector(s);
let lang = 'hi'; try { lang = localStorage.getItem('gd_lang') || 'hi'; } catch {}
const T = {
 home:['Home','होम'],all:['All Services','सभी सेवाएँ'],csc:['CSC Services','CSC सेवाएँ'],schemes:['Government Schemes','सरकारी योजनाएँ'],documents:['Documents','दस्तावेज़'],
 banking:['Banking & Finance','बैंकिंग व वित्त'],education:['Education','शिक्षा'],jobs:['Jobs','रोजगार'],states:['States & Districts','राज्य व ज़िले'],about:['About Us','हमारे बारे में'],contact:['Contact','संपर्क'],
 searchPh:['Search Aadhaar, PAN, Scholarship, Pension…','Aadhaar, PAN, Scholarship, Pension खोजें…'],search:['Search','खोजें'],
 sub:['Government Services, Now in One Place.','सरकारी सेवाएँ, अब एक ही जगह।'],intro:['Easy access to information on India\'s government services and schemes.','भारत की सरकारी सेवाओं और योजनाओं तक आसान पहुँच।'],
 explore:['Explore Services','सेवाएँ देखें'],popCats:['Popular Categories','लोकप्रिय श्रेणियाँ'],ticker:['Popular Services','लोकप्रिय सेवाएँ'],popSchemes:['Popular Government Schemes','प्रमुख सरकारी योजनाएँ'],
 cscServices:['CSC Services','CSC सेवाएँ'],stateWise:['State-wise Services','राज्यवार सेवाएँ'],recent:['Recently Added','हाल में जोड़ी गई'],links:['Important Official Links','महत्वपूर्ण आधिकारिक लिंक'],
 viewAll:['View all →','सभी देखें →'],open:['Open Official Website →','आधिकारिक वेबसाइट खोलें →'],apply:['Application / Information →','आवेदन / जानकारी →'],details:['Details','विवरण'],pending:['Pending Verification','सत्यापन लंबित'],
 cat:['All categories','सभी श्रेणियाँ'],state:['All States / UTs','सभी राज्य / केंद्र शासित प्रदेश'],district:['All districts','सभी ज़िले'],noDistrict:['District data not loaded','ज़िला डेटा अभी नहीं जोड़ा गया'],
 type:['All service types','सभी सेवा प्रकार'],dept:['All departments','सभी विभाग'],popOnly:['Popular only','केवल लोकप्रिय'],sort:['Sort: Relevance','क्रम: प्रासंगिकता'],az:['A to Z','A से Z'],new:['Recently added','हाल में जोड़ी गई'],reset:['Reset','रीसेट'],
 results:['services found','सेवाएँ मिलीं'],empty:['No service matched. Try a shorter word such as "ration" or "pension", or reset the filters.','कोई सेवा नहीं मिली। "ration" या "pension" जैसा छोटा शब्द लिखें, या फ़िल्टर रीसेट करें।'],
 dep:['Department','विभाग'],avail:['Availability','उपलब्धता'],national:['National / check for your State','राष्ट्रीय / अपने राज्य में जाँचें'],elig:['Eligibility','पात्रता'],docs:['Required documents','आवश्यक दस्तावेज़'],
 seeSite:['Not recorded here yet. Check the official website.','यहाँ अभी दर्ज नहीं है। आधिकारिक वेबसाइट देखें।'],checked:['Link checked','लिंक जाँचा गया'],
 disc:['GRAM DIGITAL is a private information directory. It is not a government website or an authorised CSC centre, and it does not process applications. Never share OTPs, PINs or passwords with anyone.','GRAM DIGITAL एक निजी सूचना निर्देशिका है। यह सरकारी वेबसाइट या अधिकृत CSC केंद्र नहीं है और आवेदन स्वीकार नहीं करती। OTP, PIN या पासवर्ड किसी को न बताएँ।'],
 made:['Made with care in India.','भारत में प्यार से बनाया गया।'],suggest:['Suggest a service','सेवा सुझाएँ'],
 docCard:['All essential document services','सभी ज़रूरी दस्तावेज़ सेवाएँ'],schCard:['Central and State schemes','केंद्र व राज्य की योजनाएँ'],eduCard:['Study and job services','पढ़ाई और नौकरी से जुड़ी सेवाएँ'],eduT:['Education & Jobs','शिक्षा व रोजगार'],
 s28:['28 States','28 राज्य'],s28d:['A portal entry for each','हर राज्य का पोर्टल'],u8:['8 Union Territories','8 केंद्र शासित प्रदेश'],u8d:['A portal entry for each','हर प्रदेश का पोर्टल'],
 trust:['Official links','आधिकारिक लिंक'],trustd:['Unchecked links are marked','बिना जाँचे लिंक चिह्नित'],fast:['Fast and easy','तेज़ और आसान'],fastd:['Search instantly','तुरंत खोजें'],
 op:['Needs an authorised CSC operator, bank BC or partner. Not available to ordinary visitors directly.','इसके लिए अधिकृत CSC ऑपरेटर, बैंक BC या पार्टनर आवश्यक है।']
};
const t = k => T[k][lang==='hi'?1:0];
let DB;
try { $('#view').innerHTML = '<div class="wrap section"><div class="loader" role="status">Loading…</div></div>'; DB = await load(); }
catch (e) { DB = structuredClone(window.GD_SEED); $('#banner').textContent = 'Live database unreachable; showing the built-in copy.'; }
DB.services = DB.services.filter(s => s.published !== false);
const S = DB.services, bySlug = Object.fromEntries(S.map(s=>[s.slug,s]));
const cat = id => DB.categories.find(c=>c.id===id) || {name:id,name_hi:id,icon:'📄'};
const nm = o => lang==='hi' && o.name_hi ? o.name_hi : o.name;
const stName = c => { const s = DB.states.find(x=>x.code===c); return s ? nm(s) : c; };

// ---------- search ----------
const norm = s => String(s||'').toLowerCase().normalize('NFC').replace(/[\u093C]/g,'').replace(/[^\p{L}\p{M}\p{N}]+/gu,' ').trim();
S.forEach(s => { const c = cat(s.category);
  s._a = norm(s.name+' '+s.name_hi); s._b = norm([s.keywords,s.department,c.name,c.name_hi,s.description,s.states.map(x=>{const y=DB.states.find(z=>z.code===x);return y?y.name+' '+y.name_hi:''}).join(' ')].join(' '));
  s._j = (s._a+' '+s._b).replace(/ /g,''); });
function score(s, q) {
  if (!q) return 1; let n = 0;
  for (const w of q.split(' ')) {
    if (s._a.includes(w)) n += 10; else if ((' '+s._b).includes(' '+w)) n += 4; else if (w.length>2 && s._j.includes(w)) n += 1; else return 0;
  }
  return n + (s._a.startsWith(q)?20:0) + (s.popular?1:0);
}
const F = {q:'',cat:'',state:'',district:'',type:'',dept:'',pop:false,sort:''};
function filtered() {
  const q = norm(F.q);
  let list = S.map(s=>[s,score(s,q)]).filter(([s,n]) => n && (!F.cat||s.category===F.cat) && (!F.type||s.badges.includes(F.type)) && (!F.dept||s.department===F.dept)
    && (!F.pop||s.popular) && (!F.state || !s.states.length || s.states.includes(F.state)));
  if (F.sort==='az') list.sort((a,b)=>nm(a[0]).localeCompare(nm(b[0]),lang));
  else if (F.sort==='new') list.sort((a,b)=>String(b[0].added_on).localeCompare(String(a[0].added_on)));
  else list.sort((a,b)=> b[1]-a[1] || (F.state ? b[0].states.length-a[0].states.length : 0));
  return list.map(x=>x[0]);
}

// ---------- components ----------
const linkOk = s => s.verified && validUrl(s.official_url);
const openBtn = s => linkOk(s)
  ? `<a class="btn" href="${esc(s.official_url)}" target="_blank" rel="noopener noreferrer">${t('open')}</a>`
  : `<button class="btn" disabled>${t('pending')}</button>`;
const icon = s => s.icon_url && validUrl(s.icon_url) ? `<img src="${esc(s.icon_url)}" alt="" width="44" height="44">` : `<span aria-hidden="true">${cat(s.category).icon}</span>`;
const avail = s => s.states.length ? s.states.map(stName).map(esc).join(', ') : t('national');
const badges = s => s.badges.map(b=>`<span class="badge ${/Required/.test(b)?'warn':''}">${esc(b)}</span>`).join('');
const card = s => `<article class="card svc">
  <div class="svc-top"><div class="ico">${icon(s)}</div><div><h3><a href="#/service/${esc(s.slug)}">${esc(s.name)}</a></h3><p class="hi" lang="hi">${esc(s.name_hi)}</p></div></div>
  <p class="muted">${esc(nm(cat(s.category)))} · ${esc(s.department)}</p><p>${esc(s.description)}</p>
  <p class="muted">📍 ${avail(s)}</p><div>${badges(s)}</div>
  <div class="actions">${openBtn(s)}<a class="more" href="#/service/${esc(s.slug)}">${t('details')}</a></div></article>`;
const grid = list => list.length ? `<div class="grid">${list.map(card).join('')}</div>` : `<div class="card empty">🔎<p>${t('empty')}</p></div>`;
const head = (title, href) => `<div class="head"><h2>${title}</h2>${href?`<a href="${href}">${t('viewAll')}</a>`:''}</div>`;

// ---------- chrome ----------
const NAV = [['home','#/'],['all','#/services'],['csc','#/services?cat=csc'],['schemes','#/services?cat=schemes'],['documents','#/services?cat=identity'],['banking','#/services?cat=banking'],['education','#/services?cat=education'],['jobs','#/services?cat=jobs'],['states','#/states'],['about','#/about'],['contact','#/contact']];
function chrome() {
  document.documentElement.lang = lang;
  $('#nav').innerHTML = NAV.map(([k,h])=>`<a href="${h}" class="${(location.hash||'#/')===h?'on':''}">${t(k)}</a>`).join('');
  $('#lang').textContent = lang==='hi'?'🌐 English':'🌐 हिंदी';
  $('#q').placeholder = t('searchPh'); $('#go').textContent = t('search');
  $('#foot').innerHTML = `<div class="wrap foot"><div><b class="brand">GRAM <i>DIGITAL</i></b><p>${t('sub')}<br>जन सेवा · डिजिटल सुविधा</p></div>
   <div><p>${t('disc')}</p><p><a href="#/contact">${t('contact')}</a> · <a href="#/about">${t('about')}</a> · <a href="admin.html">Admin</a></p></div></div><p class="credit">${t('made')}</p>`;
}
// ---------- pages ----------
function home() {
  const on = k => DB.settings.sections?.[k] !== false;
  const tick = (DB.settings.ticker||[]).filter(x=>bySlug[x.slug]).map(x=>`<a href="#/service/${esc(x.slug)}">${esc(nm(bySlug[x.slug]))}${x.latest?' <em>Latest</em>':''}</a>`).join('<b>•</b>');
  const big = [['identity','documents','docCard','📄'],['schemes','schemes','schCard','🌱'],['education','eduT','eduCard','🎓']];
  const sec = (k, h) => on(k) ? `<section class="wrap section">${h}</section>` : '';
  return `<section class="hero"><div class="wrap hero-in"><img src="assets/hero.svg" alt="Computer desk at a digital service centre" width="620" height="430">
    <div class="hero-text"><h1>GRAM DIGITAL</h1><p class="tag">${t('sub')}</p><p>${t('intro')}</p><a class="btn big" href="#/services">${t('explore')} →</a></div></div></section>`
  + (on('categories') ? `<section class="wrap trio">${big.map(([c,a,b,i])=>`<a class="card" href="#/services?cat=${c}"><span class="emoji">${i}</span><span><strong>${t(a)}</strong><small>${t(b)}</small></span><span class="arrow">→</span></a>`).join('')}</section>
    <section class="wrap section">${head(t('popCats'))}<div class="cats">${DB.categories.map(c=>`<a class="card" href="#/services?cat=${esc(c.id)}"><span class="emoji">${esc(c.icon)}</span><strong>${esc(nm(c))}</strong><small>${S.filter(s=>s.category===c.id).length}</small></a>`).join('')}</div></section>`:'')
  + (on('ticker') && tick ? `<div class="wrap"><div class="ticker"><span class="tlabel">📢 ${t('ticker')}:</span><div class="track"><div class="move"><span>${tick}<b>•</b></span><span aria-hidden="true">${tick.replace(/<a /g,'<a tabindex="-1" ')}<b>•</b></span></div></div></div></div>`:'')
  + `<section class="wrap stats">${[['👥','s28','s28d'],['🏛️','u8','u8d'],['✅','trust','trustd'],['⚡','fast','fastd']].map(([i,a,b])=>`<div><span class="emoji">${i}</span><span><strong>${t(a)}</strong><small>${t(b)}</small></span></div>`).join('')}</section>`
  + sec('schemes', head(t('popSchemes'),'#/services?cat=schemes') + grid(S.filter(s=>s.scheme&&s.popular).slice(0,8)))
  + sec('csc', head(t('cscServices'),'#/services?cat=csc') + grid(S.filter(s=>s.category==='csc').slice(0,4)))
  + sec('states', head(t('stateWise'),'#/states') + chips())
  + sec('recent', head(t('recent'),'#/services') + grid([...S].filter(s=>s.category!=='state').sort((a,b)=>String(b.added_on).localeCompare(a.added_on)||(b.id||0)-(a.id||0)).slice(0,4)))
  + sec('links', head(t('links')) + `<div class="chips">${['indiagov','services-india','igod','myscheme','umang','csc-info','cpgrams','digilocker'].map(k=>bySlug[k]).filter(s=>s&&linkOk(s)).map(s=>`<a class="chip" href="${esc(s.official_url)}" target="_blank" rel="noopener noreferrer">${esc(nm(s))} ↗</a>`).join('')}</div>`)
  + sec('about', `<div class="card">${aboutHtml()}</div>`);
}
const chips = () => ['state','ut'].map(ty=>`<h3>${ty==='state'?t('s28'):t('u8')}</h3><div class="chips">${DB.states.filter(s=>s.type===ty).map(s=>`<a class="chip" href="#/services?state=${s.code}">${esc(nm(s))}</a>`).join('')}</div>`).join('');
const aboutHtml = () => `<h2>${t('about')}</h2><p>${lang==='hi'?'GRAM DIGITAL नागरिकों और CSC संचालकों को सही आधिकारिक पोर्टल ढूँढने में मदद करने वाली निर्देशिका है।':'GRAM DIGITAL is a directory that helps citizens and CSC operators find the right official portal.'}</p>
  <p class="muted">"Link checked" means the official domain appeared in a web search of government or authorised sites on the date shown. It does not guarantee that a page is working today or that a service is offered in every State. Entries without that check show "Pending Verification".</p>`;
const opts = (label, arr, v) => `<option value="">${label}</option>`+arr.map(([a,b])=>`<option value="${esc(a)}" ${a===v?'selected':''}>${esc(b)}</option>`).join('');
function services() {
  const ds = DB.districts.filter(d=>d.state_code===F.state);
  const types = ['Available Online','CSC Operator Required','Authorized Partner Required','Citizen Self-Service','Information Only','State Specific'];
  return `<section class="wrap section">${head(t('all'))}<form class="filters card" id="filters" onsubmit="return false">
   <select name="cat" aria-label="Category">${opts(t('cat'),DB.categories.map(c=>[c.id,nm(c)]),F.cat)}</select>
   <select name="state" aria-label="State">${opts(t('state'),DB.states.map(s=>[s.code,nm(s)]),F.state)}</select>
   <select name="district" aria-label="District" ${ds.length?'':'disabled'}>${opts(F.state&&!ds.length?t('noDistrict'):t('district'),ds.map(d=>[d.name,d.name]),F.district)}</select>
   <select name="type" aria-label="Service type">${opts(t('type'),types.map(x=>[x,x]),F.type)}</select>
   <select name="dept" aria-label="Department">${opts(t('dept'),[...new Set(S.map(s=>s.department))].sort().map(x=>[x,x]),F.dept)}</select>
   <select name="sort" aria-label="Sort">${opts(t('sort'),[['az',t('az')],['new',t('new')]],F.sort)}</select>
   <label><input type="checkbox" name="pop" ${F.pop?'checked':''}> ${t('popOnly')}</label><a href="#/services" id="reset">${t('reset')}</a></form>
   <div id="results"></div></section>`;
}
function results() {
  const r = $('#results'); if (!r) return; const list = filtered();
  const note = F.district ? `<p class="muted">${esc(F.district)}: district-level availability is not recorded per service. Confirm with the district office or official site.</p>` : '';
  r.innerHTML = `<p class="count" role="status">${list.length} ${t('results')}</p>${note}${grid(list)}`;
}
function detail(slug) {
  const s = bySlug[slug]; if (!s) return `<section class="wrap section"><div class="card empty"><p>${t('empty')}</p></div></section>`;
  document.title = `${s.name} | GRAM DIGITAL`;
  const gated = s.badges.some(b=>/Required/.test(b));
  const rel = S.filter(x=>x.category===s.category&&x!==s).slice(0,3);
  return `<section class="wrap section"><p><a href="#/services">← ${t('all')}</a></p><article class="card detail"><div class="svc-top"><div class="ico">${icon(s)}</div><div><h1>${esc(s.name)}</h1><p class="hi" lang="hi">${esc(s.name_hi)}</p></div></div>
   <div>${badges(s)}</div>${gated?`<p class="notice">⚠️ ${t('op')}</p>`:''}<p>${esc(s.description)}</p>
   <dl><dt>${t('dep')}</dt><dd>${esc(s.department)}</dd><dt>${t('avail')}</dt><dd>${avail(s)}</dd>
   <dt>${t('elig')}</dt><dd>${esc(s.eligibility)||t('seeSite')}</dd><dt>${t('docs')}</dt><dd>${esc(s.documents)||t('seeSite')}</dd>
   <dt>${t('checked')}</dt><dd>${linkOk(s)?esc(s.checked_on||''):t('pending')}</dd></dl>
   <div class="actions">${openBtn(s)}${linkOk(s)&&validUrl(s.application_url)?`<a class="btn alt" href="${esc(s.application_url)}" target="_blank" rel="noopener noreferrer">${t('apply')}</a>`:''}</div></article>
   ${rel.length?head(esc(nm(cat(s.category))))+grid(rel):''}</section>`;
}
function contact() {
  const mail = GD.C.CONTACT_EMAIL;
  return `<section class="wrap section">${head(t('contact'))}<div class="card">${mail?`<p>✉️ <a href="mailto:${esc(mail)}">${esc(mail)}</a></p>`:'<p class="muted">Contact email not set yet.</p>'}
  <h3>${t('suggest')}</h3><form id="sug" class="stack"><input name="name" required minlength="2" maxlength="160" placeholder="Service name" aria-label="Service name">
  <input name="url" type="url" required placeholder="https://official-site.gov.in" aria-label="Official website"><textarea name="note" maxlength="1000" placeholder="Note" aria-label="Note"></textarea>
  <button class="btn" ${configured?'':'disabled'}>${t('suggest')}</button><p id="sugmsg" role="status">${configured?'':'Suggestions open once the database is connected.'}</p></form></div></section>`;
}
function route() {
  const [path, qs] = (location.hash.slice(1)||'/').split('?'); const p = new URLSearchParams(qs);
  chrome(); document.title = 'GRAM DIGITAL — सरकारी सेवाएँ, अब एक ही जगह';
  const v = $('#view');
  if (path==='/services') {
    Object.assign(F,{cat:p.get('cat')||'',state:p.get('state')||'',district:'',type:'',dept:'',pop:false,sort:'',q:p.get('q')||''});
    $('#q').value = F.q; v.innerHTML = services(); results();
  } else {
    $('#q').value=''; 
    v.innerHTML = path.startsWith('/service/') ? detail(path.slice(9)) : path==='/states' ? `<section class="wrap section">${head(t('states'))}${chips()}<p class="muted">${DB.districts.length?'':t('noDistrict')+'. '}<a href="https://lgdirectory.gov.in/" target="_blank" rel="noopener noreferrer">LGD ↗</a></p></section>`
      : path==='/about' ? `<section class="wrap section"><div class="card">${aboutHtml()}</div></section>` : path==='/contact' ? contact() : home();
  }
  window.scrollTo(0,0);
}
$('#q').addEventListener('input', e => {
  if (!location.hash.startsWith('#/services')) { history.pushState(null,'','#/services'); chrome(); Object.assign(F,{cat:'',state:'',district:'',type:'',dept:'',pop:false,sort:''}); $('#view').innerHTML = services(); }
  F.q = e.target.value; results();
});
$('#searchForm').addEventListener('submit', e => { e.preventDefault(); $('#q').dispatchEvent(new Event('input')); $('#results')?.scrollIntoView({behavior:'smooth'}); });
document.addEventListener('change', e => {
  const f = e.target.closest('#filters'); if (!f) return;
  F[e.target.name] = e.target.type==='checkbox' ? e.target.checked : e.target.value;
  if (e.target.name==='state') { F.district=''; $('#view').innerHTML = services(); }
  results();
});
document.addEventListener('click', e => { if (e.target.id==='reset' && location.hash==='#/services') { e.preventDefault(); route(); } });
document.addEventListener('submit', async e => {
  if (e.target.id!=='sug') return; e.preventDefault();
  const f = e.target, m = $('#sugmsg'), body = Object.fromEntries(new FormData(f));
  if (!GD.validUrl(body.url)) return void (m.textContent='Enter a valid https:// address.');
  try { await api('/rest/v1/suggestions',{method:'POST',body,headers:{Prefer:'return=minimal'}}); f.reset(); m.textContent='Thank you. An admin will review it.'; }
  catch(x) { m.textContent = x.message; }
});
$('#lang').addEventListener('click', () => { lang = lang==='hi'?'en':'hi'; try{localStorage.setItem('gd_lang',lang)}catch{} route(); });
$('#menu').addEventListener('click', e => { const o = $('#nav').classList.toggle('open'); e.currentTarget.setAttribute('aria-expanded',o); });
$('#nav').addEventListener('click', () => $('#nav').classList.remove('open'));
window.addEventListener('hashchange', route);
route();
})();
