-- fakture_lista: iznosi po PDV stopi svake stavke (stavke_fakture.pdv_procenat),
-- sa padom na stopu dokumenta. Isti obračun kao izracunajIznoseDokumenta() u aplikaciji:
-- osnovica i PDV se zaokružuju posebno, popust se oduzima od ukupnog iznosa.

drop view if exists public.fakture_lista;

create view public.fakture_lista
with (security_invoker = on) as
select
  f.id,
  f.user_id,
  f.firma_id,
  f.broj,
  f.tip_dokumenta,
  coalesce(k.naziv, '') as klijent_naziv,
  coalesce(k.email, '') as klijent_email,
  f.datum_izdavanja,
  f.datum_placanja,
  f.status,
  f.placeno_iznos,
  round(coalesce(s.osnovica, 0), 2)
    + round(coalesce(s.pdv_iznos, 0), 2)
    - f.popust as iznos,
  round(coalesce(s.osnovica, 0), 2) as osnovica,
  round(coalesce(s.pdv_iznos, 0), 2) as pdv_iznos,
  f.popust
from public.fakture f
left join public.klijenti k on k.id = f.klijent_id
left join lateral (
  select
    sum(st.kolicina * st.cena) as osnovica,
    sum(st.kolicina * st.cena * coalesce(st.pdv_procenat, f.pdv_procenat) / 100) as pdv_iznos
  from public.stavke_fakture st
  where st.faktura_id = f.id
) s on true;
