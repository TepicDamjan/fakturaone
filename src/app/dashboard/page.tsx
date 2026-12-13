import type { FakturaListItem } from "@/lib/fakture";
import { fetchFaktureLista } from "@/lib/fakture.server";
import { fetchPodesavanjaFirme } from "@/lib/firma.server";
import { getAktivnaFirmaId } from "@/lib/aktivnaFirma.server";
import { prethodniMjesec } from "@/lib/komandnaTabla";
import { sadaUBiH } from "@/lib/vrijemeBiH";
import { createClient } from "@/utils/supabase/server";
import KomandnaTablaPrikaz, { type Ponavljajuca, type Pregled } from "./KomandnaTablaPrikaz";

function imeIzMeta(meta: Record<string, unknown> | undefined, email?: string): string {
  const puno = [meta?.full_name, meta?.name].find((v) => typeof v === "string" && v.trim()) as string | undefined;
  if (puno) return puno.trim().split(/\s+/)[0];
  return email?.split("@")[0] ?? "";
}

export default async function Dashboard() {
  const supabase = await createClient();
  const sada = new Date();
  const { danas, datum } = sadaUBiH(sada);
  const proslogMjeseca = prethodniMjesec(danas);

  const firmaId = await getAktivnaFirmaId();
  const pocetakProslog = `${proslogMjeseca}-01`;
  const prijeSedmicu = new Date(sada.getTime() - 7 * 86_400_000).toISOString();
  const zaTriDana = new Date(datum.getTime() + 3 * 86_400_000);
  const doDatuma = `${zaTriDana.getFullYear()}-${String(zaTriDana.getMonth() + 1).padStart(2, "0")}-${String(zaTriDana.getDate()).padStart(2, "0")}`;

  const [faktureRez, firmaRez, korisnikRez, uplateRez, preglediRez, ponavljajuceRez] = await Promise.allSettled([
    fetchFaktureLista(supabase),
    fetchPodesavanjaFirme(supabase),
    supabase.auth.getUser(),
    firmaId
      ? supabase.from("uplate").select("iznos, datum").eq("firma_id", firmaId).gte("datum", pocetakProslog)
      : Promise.resolve({ data: [] }),
    firmaId
      ? supabase
          .from("fakture")
          .select("id, pregledano_posljednji_at")
          .eq("firma_id", firmaId)
          .gte("pregledano_posljednji_at", prijeSedmicu)
          .order("pregledano_posljednji_at", { ascending: false })
          .limit(5)
      : Promise.resolve({ data: [] }),
    firmaId
      ? supabase
          .from("ponavljajuce_fakture")
          .select("id, naziv, sljedeci_datum")
          .eq("firma_id", firmaId)
          .eq("aktivan", true)
          .gte("sljedeci_datum", danas)
          .lte("sljedeci_datum", doDatuma)
          .order("sljedeci_datum")
          .limit(2)
      : Promise.resolve({ data: [] }),
  ]);

  const fakture: FakturaListItem[] = faktureRez.status === "fulfilled" ? faktureRez.value : [];
  const valuta =
    (firmaRez.status === "fulfilled" ? firmaRez.value.firma?.valuta?.trim() : "") || "BAM";
  const korisnik = korisnikRez.status === "fulfilled" ? korisnikRez.value.data.user : null;
  const ime = imeIzMeta(korisnik?.user_metadata, korisnik?.email);
  const uplate = (uplateRez.status === "fulfilled" ? uplateRez.value.data : null) ?? [];
  const pregledi: Pregled[] = ((preglediRez.status === "fulfilled" ? preglediRez.value.data : null) ?? [])
    .filter((p) => p.pregledano_posljednji_at)
    .map((p) => ({ id: p.id, kada: p.pregledano_posljednji_at as string }));
  const ponavljajuce: Ponavljajuca[] =
    (ponavljajuceRez.status === "fulfilled" ? ponavljajuceRez.value.data : null) ?? [];

  return (
    <KomandnaTablaPrikaz
      fakture={fakture}
      valuta={valuta}
      ime={ime}
      uplate={uplate}
      pregledi={pregledi}
      ponavljajuce={ponavljajuce}
      sada={sada}
    />
  );
}
