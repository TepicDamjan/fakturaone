-- Atomično evidentiranje i storniranje uplata.
-- Ranije su se placeno_iznos i red u knjizi uplata upisivali odvojeno,
-- pa su mogli da se raziđu (i dvije istovremene uplate su mogle preći dug).
-- Funkcije su security invoker: RLS i dalje važi za fakture i uplate.

create or replace function public.status_po_dugu(
  p_preostalo numeric,
  p_datum_placanja date
)
returns public.faktura_status
language sql
stable
as $$
  select case
    when p_preostalo <= 0.001 then 'placeno'::public.faktura_status
    when p_datum_placanja is not null and p_datum_placanja < current_date
      then 'kasni'::public.faktura_status
    else 'na_cekanju'::public.faktura_status
  end;
$$;

create or replace function public.evidentiraj_uplatu(
  p_faktura_id uuid,
  p_iznos numeric,
  p_datum date default current_date,
  p_nacin text default 'ostalo',
  p_napomena text default null
)
returns table (placeno_iznos numeric, preostalo numeric, status public.faktura_status)
language plpgsql
security invoker
set search_path = public
as $$
declare
  v_f public.fakture%rowtype;
  v_ukupno numeric;
  v_uplata numeric := round(p_iznos, 2);
  v_placeno numeric;
  v_preostalo numeric;
  v_status public.faktura_status;
begin
  select * into v_f from public.fakture where id = p_faktura_id for update;
  if not found then
    raise exception 'Dokument nije pronađen.';
  end if;
  if v_f.tip_dokumenta <> 'faktura' then
    raise exception 'Uplata se može evidentirati samo na fakturi.';
  end if;
  if v_f.status = 'nacrt' then
    raise exception 'Ne možete evidentirati uplatu na nacrtu.';
  end if;
  if v_uplata is null or v_uplata <= 0 then
    raise exception 'Unesite ispravan iznos uplate.';
  end if;

  select l.iznos into v_ukupno from public.fakture_lista l where l.id = p_faktura_id;
  v_preostalo := greatest(0, round(coalesce(v_ukupno, 0) - v_f.placeno_iznos, 2));

  if v_preostalo <= 0 then
    raise exception 'Faktura je već u potpunosti plaćena.';
  end if;
  if v_uplata > v_preostalo + 0.001 then
    raise exception 'Iznos uplate ne smije biti veći od preostalog duga (%).',
      to_char(v_preostalo, 'FM999999999990.00');
  end if;

  insert into public.uplate (user_id, firma_id, faktura_id, iznos, datum, nacin, napomena)
  values (
    coalesce(auth.uid(), v_f.user_id),
    v_f.firma_id,
    v_f.id,
    v_uplata,
    coalesce(p_datum, current_date),
    coalesce(nullif(trim(p_nacin), ''), 'ostalo'),
    nullif(trim(p_napomena), '')
  );

  v_placeno := round(v_f.placeno_iznos + v_uplata, 2);
  v_preostalo := greatest(0, round(v_ukupno - v_placeno, 2));
  v_status := public.status_po_dugu(v_preostalo, v_f.datum_placanja);

  update public.fakture f
     set placeno_iznos = v_placeno, status = v_status
   where f.id = v_f.id;

  return query select v_placeno, v_preostalo, v_status;
end;
$$;

create or replace function public.obrisi_uplatu(p_uplata_id uuid)
returns table (placeno_iznos numeric, preostalo numeric, status public.faktura_status)
language plpgsql
security invoker
set search_path = public
as $$
declare
  v_u public.uplate%rowtype;
  v_f public.fakture%rowtype;
  v_ukupno numeric;
  v_placeno numeric;
  v_preostalo numeric;
  v_status public.faktura_status;
begin
  select * into v_u from public.uplate where id = p_uplata_id;
  if not found then
    raise exception 'Uplata nije pronađena.';
  end if;

  select * into v_f from public.fakture where id = v_u.faktura_id for update;
  if not found then
    raise exception 'Dokument nije pronađen.';
  end if;

  delete from public.uplate where id = v_u.id;

  select l.iznos into v_ukupno from public.fakture_lista l where l.id = v_f.id;
  v_placeno := greatest(0, round(v_f.placeno_iznos - v_u.iznos, 2));
  v_preostalo := greatest(0, round(coalesce(v_ukupno, 0) - v_placeno, 2));
  v_status := public.status_po_dugu(v_preostalo, v_f.datum_placanja);

  update public.fakture f
     set placeno_iznos = v_placeno, status = v_status
   where f.id = v_f.id;

  return query select v_placeno, v_preostalo, v_status;
end;
$$;

grant execute on function public.evidentiraj_uplatu(uuid, numeric, date, text, text) to authenticated;
grant execute on function public.obrisi_uplatu(uuid) to authenticated;
