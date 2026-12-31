-- Public content the site reads (insurer ratings). Edit the row to update the live site.
create table public.catalogue (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now()
);
alter table public.catalogue enable row level security;
create policy "Anyone can read the catalogue" on public.catalogue for select to anon, authenticated using (true);
revoke insert, update, delete, truncate on public.catalogue from anon, authenticated;
grant select on public.catalogue to anon, authenticated;

-- Saved plans hold only ciphertext. The key stays in the person's private link, so nobody here can read a plan.
create table public.saved_plans (
  id uuid primary key default gen_random_uuid(),
  iv text not null check (length(iv) between 12 and 32),
  data text not null check (length(data) between 1 and 60000),
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default now() + interval '12 months'
);
create index saved_plans_created_idx on public.saved_plans (created_at);
alter table public.saved_plans enable row level security; -- no policies: only the functions below can touch it
revoke all on public.saved_plans from anon, authenticated;

create function public.save_plan(p_iv text, p_data text) returns uuid
language plpgsql security definer set search_path = '' as $$
declare new_id uuid;
begin
  -- Simple brake on abuse
  if (select count(*) from public.saved_plans where created_at > now() - interval '1 hour') >= 500 then
    raise exception 'Too many saves right now. Try again later.';
  end if;
  delete from public.saved_plans where expires_at < now();
  insert into public.saved_plans (iv, data) values (p_iv, p_data) returning id into new_id;
  return new_id;
end $$;

create function public.load_plan(p_id uuid) returns table (iv text, data text)
language sql stable security definer set search_path = '' as $$
  select s.iv, s.data from public.saved_plans s where s.id = p_id and s.expires_at > now()
$$;

create function public.delete_plan(p_id uuid) returns void
language sql security definer set search_path = '' as $$
  delete from public.saved_plans where id = p_id
$$;

revoke all on function public.save_plan(text, text), public.load_plan(uuid), public.delete_plan(uuid) from public;
grant execute on function public.save_plan(text, text), public.load_plan(uuid), public.delete_plan(uuid) to anon, authenticated;
