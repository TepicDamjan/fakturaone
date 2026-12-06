-- Javni link dokumenta: klijent otvara fakturu bez prijave (/f/<token>).
-- Token je nasumičan UUID; vlasnik ga može poništiti (postaviti na null).

alter table public.fakture
  add column if not exists javni_token uuid,
  add column if not exists pregledano_at timestamptz,
  add column if not exists pregledano_posljednji_at timestamptz,
  add column if not exists pregledano_puta integer not null default 0;

create unique index if not exists fakture_javni_token_key
  on public.fakture (javni_token)
  where javni_token is not null;

comment on column public.fakture.javni_token is
  'Tajni token za javni pregled dokumenta (/f/<token>). Null = link isključen.';
comment on column public.fakture.pregledano_at is
  'Kada je klijent prvi put otvorio javni link.';

-- Bilježi otvaranje javnog linka. Poziva se samo sa servera (service role).
create or replace function public.zabiljezi_pregled_javnog_linka(p_token uuid)
returns void
language sql
security definer
set search_path = public
as $$
  update public.fakture
     set pregledano_puta = pregledano_puta + 1,
         pregledano_at = coalesce(pregledano_at, now()),
         pregledano_posljednji_at = now()
   where javni_token = p_token
     and status <> 'nacrt';
$$;

revoke all on function public.zabiljezi_pregled_javnog_linka(uuid) from public, anon, authenticated;
grant execute on function public.zabiljezi_pregled_javnog_linka(uuid) to service_role;
