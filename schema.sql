-- GRAM DIGITAL database. Run once in Supabase SQL Editor on a NEW project, then seed.sql.
create table categories(id text primary key, name text not null, name_hi text not null default '', icon text not null default '', sort int not null default 0);
create table states(code text primary key, name text not null, name_hi text not null default '', type text not null check(type in('state','ut')));
create table districts(id bigint generated always as identity primary key, state_code text not null references states on delete cascade, name text not null, unique(state_code,name));
create table departments(id bigint generated always as identity primary key, name text not null unique);
create table services(
  id bigint generated always as identity primary key,
  slug text not null unique check(slug ~ '^[a-z0-9-]{2,80}$'),
  name text not null check(length(name) between 2 and 160), name_hi text not null default '',
  category text not null references categories, department_id bigint references departments,
  description text not null default '', eligibility text not null default '', documents text not null default '',
  keywords text not null default '', badges text[] not null default '{}'
    check(badges <@ array['Available Online','CSC Operator Required','Authorized Partner Required','Citizen Self-Service','Information Only','State Specific']),
  popular boolean not null default false, scheme boolean not null default false,
  icon_url text not null default '' check(icon_url='' or icon_url ~ '^https://'),
  published boolean not null default true, added_on date not null default current_date, updated_at timestamptz not null default now());
create table official_urls(
  service_id bigint not null references services on delete cascade,
  kind text not null check(kind in('official','application')),
  url text not null check(url ~ '^https://[A-Za-z0-9.-]+\.[A-Za-z]{2,}(/[^\s"<>]*)?$'),
  verified boolean not null default false, checked_on date, primary key(service_id,kind));
create table service_availability(service_id bigint not null references services on delete cascade, state_code text not null references states, primary key(service_id,state_code));
create table admin_users(user_id uuid primary key references auth.users on delete cascade, added_at timestamptz not null default now());
create table suggestions(id bigint generated always as identity primary key,
  name text not null check(length(name) between 2 and 160), url text not null check(url ~ '^https://[^\s"<>]+$' and length(url)<500),
  note text not null default '' check(length(note)<=1000), status text not null default 'pending' check(status in('pending','approved','rejected')),
  created_at timestamptz not null default now());
create table site_settings(key text primary key, value jsonb not null);
create table update_history(id bigint generated always as identity primary key, at timestamptz not null default now(), who uuid, action text not null, slug text, snapshot jsonb);

create function is_admin() returns boolean language sql stable security definer set search_path=public as
$$ select exists(select 1 from admin_users where user_id = auth.uid()) $$;

create function _upsert_service(p jsonb) returns bigint language plpgsql set search_path=public as $$
declare sid bigint; did bigint; k text; u text;
begin
  insert into departments(name) values(coalesce(nullif(trim(p->>'department'),''),'Not specified')) on conflict(name) do nothing;
  select id into did from departments where name=coalesce(nullif(trim(p->>'department'),''),'Not specified');
  insert into services(slug,name,name_hi,category,department_id,description,eligibility,documents,keywords,badges,popular,scheme,icon_url,published,added_on)
  values(p->>'slug',p->>'name',coalesce(p->>'name_hi',''),p->>'category',did,coalesce(p->>'description',''),coalesce(p->>'eligibility',''),
    coalesce(p->>'documents',''),coalesce(p->>'keywords',''),array(select jsonb_array_elements_text(coalesce(p->'badges','[]'))),
    coalesce((p->>'popular')::boolean,false),coalesce((p->>'scheme')::boolean,false),coalesce(p->>'icon_url',''),
    coalesce((p->>'published')::boolean,true),coalesce((p->>'added_on')::date,current_date))
  on conflict(slug) do update set name=excluded.name,name_hi=excluded.name_hi,category=excluded.category,department_id=excluded.department_id,
    description=excluded.description,eligibility=excluded.eligibility,documents=excluded.documents,keywords=excluded.keywords,badges=excluded.badges,
    popular=excluded.popular,scheme=excluded.scheme,icon_url=excluded.icon_url,published=excluded.published,updated_at=now()
  returning id into sid;
  delete from official_urls where service_id=sid;
  foreach k in array array['official','application'] loop
    u := coalesce(p->>(k||'_url'),'');
    if u<>'' then insert into official_urls values(sid,k,u,coalesce((p->>'verified')::boolean,false),(p->>'checked_on')::date); end if;
  end loop;
  delete from service_availability where service_id=sid;
  insert into service_availability select sid, x from jsonb_array_elements_text(coalesce(p->'states','[]')) x;
  return sid;
end $$;

create function save_service(p jsonb) returns bigint language plpgsql security definer set search_path=public as $$
declare sid bigint;
begin
  if not is_admin() then raise exception 'not authorised' using errcode='42501'; end if;
  sid := _upsert_service(p);
  insert into update_history(who,action,slug,snapshot) values(auth.uid(),'save',p->>'slug',p);
  return sid;
end $$;

create function log_delete() returns trigger language plpgsql security definer set search_path=public as
$$ begin insert into update_history(who,action,slug,snapshot) values(auth.uid(),'delete',old.slug,to_jsonb(old)); return old; end $$;
create trigger services_delete before delete on services for each row execute function log_delete();

revoke all on function _upsert_service(jsonb) from public, anon, authenticated;
revoke all on function save_service(jsonb) from public, anon;
grant execute on function save_service(jsonb), is_admin() to authenticated;
grant execute on function is_admin() to anon;

do $$ declare t text; begin
  foreach t in array array['categories','states','districts','departments','services','official_urls','service_availability','admin_users','suggestions','site_settings','update_history'] loop
    execute format('alter table %I enable row level security',t);
    execute format('revoke all on %I from anon, authenticated',t);
    execute format('create policy admin_all on %I for all to authenticated using (is_admin()) with check (is_admin())',t);
    execute format('grant select,insert,update,delete on %I to authenticated',t);
  end loop;
  foreach t in array array['categories','states','districts','departments','site_settings'] loop
    execute format('create policy public_read on %I for select to anon, authenticated using (true)',t);
    execute format('grant select on %I to anon',t);
  end loop;
end $$;
create policy public_read on services for select to anon, authenticated using (published);
create policy public_read on official_urls for select to anon, authenticated using (exists(select 1 from services s where s.id=service_id and s.published));
create policy public_read on service_availability for select to anon, authenticated using (exists(select 1 from services s where s.id=service_id and s.published));
grant select on services, official_urls, service_availability to anon;
create policy public_suggest on suggestions for insert to anon, authenticated with check (status='pending');
grant insert(name,url,note) on suggestions to anon;
-- admin_users and update_history are never writable from the browser
revoke insert,update,delete on admin_users, update_history from authenticated;

insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values('icons','icons',true,204800,array['image/png','image/jpeg','image/webp']) on conflict do nothing;
create policy icons_admin on storage.objects for all to authenticated using (bucket_id='icons' and is_admin()) with check (bucket_id='icons' and is_admin());
