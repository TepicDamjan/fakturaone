import DashboardHeader from "@/app/components/DashboardHeader";
import FaktureLista from "@/app/components/FaktureLista";
import KreirajDokumentDugme from "@/app/components/KreirajDokumentDugme";
import { createClient } from "@/utils/supabase/server";
import { fetchBrojPoStatusu, fetchFakturePage } from "@/lib/fakture.server";
import type { BrojPoStatusu } from "@/lib/fakture";
import { parseFaktureParams } from "@/lib/faktureFilter";
import { fetchPodesavanjaFirme } from "@/lib/firma.server";
import { prijeKoliko } from "@/lib/komandnaTabla";
import { sadaUBiH } from "@/lib/vrijemeBiH";

const PRAZNI_BROJEVI: BrojPoStatusu = { all: 0, nacrt: 0, na_cekanju: 0, kasni: 0, placeno: 0 };

export default async function Fakture({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = parseFaktureParams(await searchParams);
  const supabase = await createClient();
  const sada = new Date();
  const { danas } = sadaUBiH(sada);

  const [page, brojevi, firmaRez] = await Promise.all([
    fetchFakturePage(supabase, params.filter, params.strana),
    fetchBrojPoStatusu(supabase, params.filter).catch(() => PRAZNI_BROJEVI),
    fetchPodesavanjaFirme(supabase).catch(() => ({ firma: null })),
  ]);
  const valuta = firmaRez.firma?.valuta?.trim() || "BAM";

  // Kada je klijent zadnji put otvorio javni link (samo za dokumente na ovoj strani).
  const pregledi: Record<string, string> = {};
  const ids = page.items.map((f) => f.id);
  if (ids.length) {
    const { data } = await supabase
      .from("fakture")
      .select("id, pregledano_posljednji_at")
      .in("id", ids)
      .not("pregledano_posljednji_at", "is", null);
    for (const r of data ?? []) {
      if (r.pregledano_posljednji_at) pregledi[r.id] = prijeKoliko(r.pregledano_posljednji_at, sada);
    }
  }

  return (
    <>
      <DashboardHeader
        eyebrow="DOKUMENTI"
        title="Fakture"
        subtitle="Fakture, predračuni, avansne fakture i otpremnice na jednom mjestu."
        rightContent={<KreirajDokumentDugme labela="Novi dokument" />}
      />

      <main className="mx-auto w-full min-w-0 max-w-[1600px] flex-1 px-5 pb-12 pt-6 sm:px-8 lg:px-10 lg:pt-8">
        <FaktureLista
          fakture={page.items}
          ukupno={page.ukupno}
          strana={page.strana}
          poStrani={page.poStrani}
          q={params.q}
          status={params.status}
          tip={params.tip}
          datum={params.datum}
          valuta={valuta}
          brojevi={brojevi}
          pregledi={pregledi}
          danas={danas}
        />
      </main>
    </>
  );
}
