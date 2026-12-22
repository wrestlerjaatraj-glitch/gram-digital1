(function(){
const C = window.GD_CONFIG || {};
const esc = s => String(s??'').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const validUrl = u => { try { const x = new URL(u); return x.protocol==='https:' && !x.username && x.hostname.includes('.') && !/[\s"<>]/.test(u); } catch { return false; } };
const govDomain = u => validUrl(u) && /(^|\.)(gov\.in|nic\.in)$/.test(new URL(u).hostname);
const configured = !!(C.SUPABASE_URL && C.SUPABASE_KEY);
async function api(path, {method='GET', body, token, headers={}, raw}={}) {
  const h = {apikey:C.SUPABASE_KEY, ...headers};
  if (token) h.Authorization = 'Bearer ' + token;
  if (body && !raw) h['Content-Type'] = 'application/json';
  const r = await fetch(C.SUPABASE_URL.replace(/\/$/,'') + path, {method, headers:h, body: raw ? body : body && JSON.stringify(body)});
  const t = await r.text(); let j = null; try { j = t ? JSON.parse(t) : null; } catch {}
  if (!r.ok) throw new Error(j?.message || j?.error_description || j?.msg || ('Request failed: ' + r.status));
  return j;
}
async function pages(path, token) {           // PostgREST returns max 1000 rows per request
  let out = [], from = 0;
  for (;;) { const rows = await api(path, {token, headers:{Range:`${from}-${from+999}`}}); out = out.concat(rows); if (rows.length < 1000) return out; from += 1000; }
}
async function load(token) {
  if (!configured) return structuredClone(window.GD_SEED);
  const g = p => pages('/rest/v1/' + p, token);
  const [categories, states, districts, rows, settings] = await Promise.all([
    g('categories?order=sort'), g('states?order=name'), g('districts?order=name'),
    g('services?select=*,departments(name),official_urls(*),service_availability(state_code)&order=id'), g('site_settings')]);
  const services = rows.map(s => {
    const o = s.official_urls.find(u=>u.kind==='official'), a = s.official_urls.find(u=>u.kind==='application');
    return {...s, department:s.departments?.name||'', official_url:o?.url||'', application_url:a?.url||'',
      verified:!!o?.verified, checked_on:o?.checked_on||null, states:s.service_availability.map(x=>x.state_code)};
  });
  return {categories, states, districts, services, settings:Object.fromEntries(settings.map(x=>[x.key,x.value]))};
}
window.GD = {C, esc, validUrl, govDomain, configured, api, load};
})();
