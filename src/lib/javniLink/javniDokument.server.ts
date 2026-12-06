import { createAdminClient } from "@/utils/supabase/admin";
import { fetchFakturaSaStavkama } from "@/lib/fakture";
import { fetchPodesavanjaFirme } from "@/lib/firma.server";
import { resolveEffectiveTier } from "@/lib/pretplata.server";
import { planLimits } from "@/lib/plans";
import {
  buildDokumentModel,
  izracunajDokumentIznose,
  type DokumentModel,
} from "@/lib/dokument/dokumentModel";
import { zaokruziNovac } from "@/lib/dokument/format";
import type { FakturaStatus } from "@/lib/fakture";

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export type JavniDokument = {
  fakturaId: string;
  model: DokumentModel;
  status: FakturaStatus;
  ukupno: number;
  placeno: number;
  preostalo: number;
  watermark: boolean;
};

/**
 * Učitava dokument po javnom tokenu (bez prijave). Koristi service role,
 * zato se dokument traži isključivo po tokenu, a nacrti se nikad ne prikazuju.
 */
export async function ucitajJavniDokument(token: string): Promise<JavniDokument | null> {
  if (!UUID_RE.test(token)) return null;

  const admin = createAdminClient();
  const { data: red } = await admin
    .from("fakture")
    .select("id, firma_id, user_id, status")
    .eq("javni_token", token)
    .maybeSingle();

  if (!red || red.status === "nacrt") return null;

  const payload = await fetchFakturaSaStavkama(admin, red.id, red.firma_id);
  if (!payload) return null;

  const podesavanja = await fetchPodesavanjaFirme(admin, red.firma_id);
  const model = buildDokumentModel(payload, podesavanja);
  const { ukupno } = izracunajDokumentIznose(model);
  const placeno = zaokruziNovac(Number(payload.faktura.placeno_iznos ?? 0));

  let watermark = false;
  const { data: pretplata } = await admin
    .from("pretplate")
    .select("*")
    .eq("user_id", red.user_id)
    .maybeSingle();
  if (pretplata) {
    watermark = planLimits(resolveEffectiveTier(pretplata).tier).pdfWatermark;
  }

  return {
    fakturaId: red.id,
    model,
    status: payload.faktura.status,
    ukupno,
    placeno,
    preostalo: zaokruziNovac(Math.max(0, ukupno - placeno)),
    watermark,
  };
}

export async function zabiljeziPregledJavnogLinka(token: string): Promise<void> {
  if (!UUID_RE.test(token)) return;
  try {
    const admin = createAdminClient();
    await admin.rpc("zabiljezi_pregled_javnog_linka", { p_token: token });
  } catch {
    // Brojanje pregleda ne smije srušiti stranicu.
  }
}
