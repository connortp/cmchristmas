-- cmchristmas.com schema (applied to Supabase project zuisgfvlrmfrchapwnpz on 2026-11-28)
--
-- Privacy rules:
--   * Guests (anon) can read items but never store links (links live in item_links, authenticated only).
--   * Only invited, active "family" members can see or make claims.
--   * Admins (Connor & Madeline) can never see claims.
--   * Nothing is hard-deleted from the app: items are archived, members deactivated, claims released.

create extension if not exists citext;

create table public.members (
  id uuid primary key default gen_random_uuid(),
  email citext not null unique,
  name text not null,
  phone text,                    -- optional, for SMS later
  role text not null default 'family' check (role in ('admin','family')),
  notify boolean not null default true,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.items (
  id uuid primary key default gen_random_uuid(),
  section text not null default 'both' check (section in ('both','madeline','connor')),
  title text not null,
  details text,
  price_text text,
  price_cents integer,
  link text,                     -- UNUSED: always null, see item_links
  quantity integer not null default 1 check (quantity >= 1),
  sort_order integer not null default 0,
  archived boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.item_links (
  item_id uuid primary key references public.items(id) on delete cascade,
  url text not null
);

create table public.claims (
  id uuid primary key default gen_random_uuid(),
  item_id uuid not null references public.items(id) on delete cascade,
  member_id uuid not null references public.members(id) on delete cascade,
  quantity integer not null default 1 check (quantity >= 1),
  active boolean not null default true,
  created_at timestamptz not null default now(),
  unique (item_id, member_id)
);
create index on public.claims(item_id);
create index on public.claims(member_id);

alter table public.members enable row level security;
alter table public.items enable row level security;
alter table public.item_links enable row level security;
alter table public.claims enable row level security;

create or replace function public.current_member()
returns public.members language sql stable security definer set search_path = public as $$
  select m.* from public.members m where m.email = (auth.jwt() ->> 'email')::citext and m.active limit 1
$$;
create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.members m where m.email = (auth.jwt() ->> 'email')::citext and m.role = 'admin' and m.active)
$$;
create or replace function public.is_family()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.members m where m.email = (auth.jwt() ->> 'email')::citext and m.role = 'family' and m.active)
$$;
create or replace function public.whoami()
returns jsonb language sql stable security definer set search_path = public as $$
  select jsonb_build_object('id', m.id, 'name', m.name, 'role', m.role, 'email', m.email)
  from public.members m where m.email = (auth.jwt() ->> 'email')::citext and m.active limit 1
$$;
create or replace function public.is_invited(p_email text)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.members where email = p_email::citext and active)
$$;

-- members: see yourself; admins manage everyone
create policy members_select on public.members for select to authenticated
  using (email = (auth.jwt() ->> 'email')::citext or public.is_admin());
create policy members_admin_insert on public.members for insert to authenticated with check (public.is_admin());
create policy members_admin_update on public.members for update to authenticated using (public.is_admin()) with check (public.is_admin());

-- items: anyone can read; admins manage
create policy items_select on public.items for select to anon, authenticated using (true);
create policy items_admin_insert on public.items for insert to authenticated with check (public.is_admin());
create policy items_admin_update on public.items for update to authenticated using (public.is_admin()) with check (public.is_admin());

-- links: signed-in only
create policy item_links_select on public.item_links for select to authenticated using (true);
create policy item_links_admin_insert on public.item_links for insert to authenticated with check (public.is_admin());
create policy item_links_admin_update on public.item_links for update to authenticated using (public.is_admin()) with check (public.is_admin());

-- claims: family only can read; writes only through functions below (no insert/update policies)
create policy claims_family_select on public.claims for select to authenticated using (public.is_family());

create or replace function public.get_claims()
returns table (item_id uuid, quantity integer, claimer_name text, is_mine boolean)
language sql stable security definer set search_path = public as $$
  select c.item_id, c.quantity, m.name, (m.email = (auth.jwt() ->> 'email')::citext)
  from public.claims c join public.members m on m.id = c.member_id
  where c.active and public.is_family()
$$;

create or replace function public.claim_item(p_item_id uuid, p_quantity integer default 1)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  me public.members;
  it public.items;
  taken integer;
  existing integer;
begin
  select * into me from public.current_member();
  if me.id is null or me.role <> 'family' then
    raise exception 'Only invited family members can claim gifts';
  end if;
  select * into it from public.items where id = p_item_id and not archived for update;
  if it.id is null then raise exception 'Item not found'; end if;
  if p_quantity < 1 then raise exception 'Quantity must be at least 1'; end if;
  select coalesce(sum(quantity),0) into taken from public.claims where item_id = it.id and member_id <> me.id and active;
  if taken + p_quantity > it.quantity then
    raise exception 'Only % left to claim', greatest(it.quantity - taken, 0);
  end if;
  select quantity into existing from public.claims where item_id = it.id and member_id = me.id and active;
  insert into public.claims (item_id, member_id, quantity, active) values (it.id, me.id, p_quantity, true)
  on conflict (item_id, member_id) do update set quantity = excluded.quantity, active = true, created_at = now();
  return jsonb_build_object(
    'item_title', it.title,
    'item_details', it.details,
    'item_price', it.price_text,
    'section', it.section,
    'claimer_name', me.name,
    'quantity', p_quantity,
    'item_quantity', it.quantity,
    'was_update', existing is not null,
    'total_count', (select count(*) from public.items where not archived),
    'claimed_count', (
      select count(*) from public.items i where not i.archived
        and (select coalesce(sum(c.quantity),0) from public.claims c where c.item_id = i.id and c.active) >= i.quantity),
    'recipients', (
      select coalesce(jsonb_agg(jsonb_build_object('email', m.email, 'name', m.name, 'role', m.role)), '[]'::jsonb)
      from public.members m where m.notify and m.active and m.id <> me.id
    )
  );
end $$;

create or replace function public.release_claim(p_item_id uuid)
returns void language plpgsql security definer set search_path = public as $$
declare me public.members;
begin
  select * into me from public.current_member();
  if me.id is null then raise exception 'Not a member'; end if;
  update public.claims set active = false where item_id = p_item_id and member_id = me.id;
end $$;

-- Open sign-up (2026-11-28): anyone who signs in can add themselves as family.
create or replace function public.join_list(p_name text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare v_email text := auth.jwt() ->> 'email';
begin
  if v_email is null or auth.uid() is null then raise exception 'Please sign in first'; end if;
  if coalesce(trim(p_name), '') = '' then raise exception 'Please enter your name'; end if;
  if length(trim(p_name)) > 60 then raise exception 'That name is a bit long'; end if;
  insert into public.members (email, name, role) values (v_email::citext, trim(p_name), 'family')
  on conflict (email) do nothing;
  return public.whoami();
end $$;

-- Mailing list (2026-11-28): pre-listed people get claim emails before signing up.
-- pending = on the mailing list but hasn't signed in yet. Signing up (join_list) takes over the row.
alter table public.members add column pending boolean not null default false;
alter table public.members add column unsubscribe_token uuid not null default gen_random_uuid();
create unique index if not exists members_unsubscribe_token_idx on public.members(unsubscribe_token);
-- current_member / is_admin / is_family / whoami gained "and not m.pending".
-- join_list: on conflict (email) do update set name = excluded.name, pending = false where members.pending.
-- prelisted_name(): suggested name for the welcome step.
-- unsubscribe(p_token uuid): sets notify = false, returns the email.
-- claim_item recipients now include unsubscribe_token.
