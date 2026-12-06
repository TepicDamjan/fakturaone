import { createClient } from "@/utils/supabase/server";
import type { FakturaListItem } from "@/lib/fakture";
import { fetchFaktureLista } from "@/lib/fakture.server";
import { fetchPodesavanjaFirme } from "@/lib/firma.server";
import { requireAktivnaFirmaId } from "@/lib/aktivnaFirma.server";
import { parseTipDokumenta } from "@/lib/tipDokumenta";
import { izracunajIznoseDokumenta, pdvPoStopama } from "@/lib/dokument/format";
import {
  buildIzvjestajSnapshot,
  parseIzvjestajPeriod,
  type FakturaZaPdv,
  type IzvjestajSnapshot,
  type KifRed,
} from "@/lib/izvjestaji";

export async function fetchIzvjestajSnapshot(
  periodRaw: string | null | undefined,
  od?: string | null,
  doo?: string | null
): Promise<IzvjestajSnapshot> {
  const period = parseIzvjestajPeriod(periodRaw);
  const supabase = await createClient();

  let fakture: FakturaListItem[] = [];
  try {
    fakture = await fetchFaktureLista(supabase);
  } catch {
    fakture = [];
  }

  let valuta = "BAM";
  try {
    const { firma } = await fetchPodesavanjaFirme(supabase);
    valuta = firma?.valuta?.trim() || "BAM";
  } catch {
    valuta = "BAM";
  }

  let pdvUlaz: FakturaZaPdv[] = [];
  let kif: KifRed[] = [];
  try {
    const firmaId = await requireAktivnaFirmaId();
    const { data } = await supabase
      .from("fakture")
      .select(
        "id, broj, tip_dokumenta, status, datum_izdavanja, pdv_procenat, popust, klijent_id, klijenti(naziv, pib), stavke_fakture(kolicina, cena, pdv_procenat)"
      )
      .eq("firma_id", firmaId)
      .in("tip_dokumenta", ["faktura", "kreditna_nota", "avansna"]);

    const obracun = new Map(
      (data ?? []).map((r) => {
        const stavke = (
          (r.stavke_fakture ?? []) as {
            kolicina: number;
            cena: number;
            pdv_procenat: number | null;
          }[]
        ).map((s) => ({
          kolicina: Number(s.kolicina),
          cena: Number(s.cena),
          pdvProcenat: s.pdv_procenat,
        }));
        const pdv = Number(r.pdv_procenat) || 0;
        const popust = Number(r.popust) || 0;
        return [
          r.id,
          {
            ...izracunajIznoseDokumenta(stavke, pdv, popust),
            poStopama: pdvPoStopama(stavke, pdv),
          },
        ] as const;
      })
    );

    pdvUlaz = (data ?? []).map((r) => {
      const o = obracun.get(r.id)!;
      return {
      iznos: o.ukupno,
      osnovica: o.osnovica,
      pdvIznos: o.pdvIznos,
      poStopama: o.poStopama,
      popust: Number(r.popust) || 0,
      tipDokumenta: parseTipDokumenta(r.tip_dokumenta),
      status: r.status,
      datumIzdavanja: r.datum_izdavanja ?? "",
      };
    });

    kif = (data ?? [])
      .filter((r) => r.status !== "nacrt")
      .map((r) => {
        const k = r.klijenti as { naziv?: string; pib?: string | null } | null;
        const p = obracun.get(r.id)!;
        const ukupno = p.ukupno;
        return {
          id: r.id,
          datum: r.datum_izdavanja ?? "",
          broj: r.broj,
          klijent: k?.naziv ?? "—",
          jib: k?.pib?.trim() || "—",
          osnovica: p.osnovica,
          pdvIznos: p.pdvIznos,
          ukupno,
          pdvProcenat: Number(r.pdv_procenat) || 0,
        };
      });
  } catch {
    pdvUlaz = [];
    kif = [];
  }

  return buildIzvjestajSnapshot(
    fakture,
    period,
    valuta,
    pdvUlaz,
    { start: od ?? undefined, end: doo ?? undefined },
    kif
  );
}
