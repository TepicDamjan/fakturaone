"use server";

import { revalidatePath } from "next/cache";
import { getAktivnaFirmaId } from "@/lib/aktivnaFirma.server";
import { posaljiPodsjetnikPlacanjaEmail } from "@/lib/email/posaljiPodsjetnikEmail";
import { isoDatum } from "@/lib/komandnaTabla";
import { proveriEmailSlanje } from "@/lib/pretplata.server";
import { createClient } from "@/utils/supabase/server";

export type PodsjetnikRezultat = { ok: true; poslato: number; preskoceno: number } | { ok: false; error: string };

/** Ručni podsjetnik se ne šalje istom klijentu za istu fakturu češće od jednom u 24 h. */
const RAZMAK_MS = 24 * 60 * 60 * 1000;

async function posalji(fakturaIds: string[] | "kasne"): Promise<PodsjetnikRezultat> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false, error: "Niste prijavljeni." };

  const firmaId = await getAktivnaFirmaId();
  if (!firmaId) return { ok: false, error: "Izaberite preduzeće." };

  const dozvola = await proveriEmailSlanje(supabase, user.id);
  if (!dozvola.ok) return dozvola;

  const { data: firma } = await supabase
    .from("firma")
    .select("naziv, email, valuta")
    .eq("id", firmaId)
    .maybeSingle();

  const danas = isoDatum(new Date());
  let upit = supabase
    .from("fakture_lista")
    .select("id, broj, iznos, placeno_iznos, datum_placanja, klijent_naziv, klijent_email, status, tip_dokumenta")
    .eq("firma_id", firmaId)
    .in("tip_dokumenta", ["faktura", "avansna"])
    .in("status", ["na_cekanju", "kasni"]);
  upit = fakturaIds === "kasne" ? upit.lt("datum_placanja", danas) : upit.in("id", fakturaIds);
  const { data: redovi, error } = await upit;
  if (error) return { ok: false, error: "Fakture nisu učitane. Pokušajte ponovo." };
  if (!redovi?.length) {
    return { ok: false, error: fakturaIds === "kasne" ? "Nema faktura koje kasne." : "Faktura nije otvorena za naplatu." };
  }

  const ids = redovi.map((r) => r.id as string);
  const { data: zadnji } = await supabase
    .from("fakture")
    .select("id, posljednji_podsjetnik_at")
    .in("id", ids);
  const zadnjiPo = new Map((zadnji ?? []).map((z) => [z.id, z.posljednji_podsjetnik_at]));

  let poslato = 0;
  let preskoceno = 0;
  let zadnjaGreska = "";

  for (const r of redovi) {
    const email = r.klijent_email?.trim();
    const preostalo = Math.max(0, Number(r.iznos ?? 0) - Number(r.placeno_iznos ?? 0));
    const ranije = zadnjiPo.get(r.id as string);
    if (!email || preostalo <= 0.001 || (ranije && Date.now() - new Date(ranije).getTime() < RAZMAK_MS)) {
      preskoceno += 1;
      continue;
    }

    const datumPlacanja = r.datum_placanja ?? null;
    const vrsta = datumPlacanja && datumPlacanja < danas ? "dospjelo" : "prije";
    const rez = await posaljiPodsjetnikPlacanjaEmail({
      to: email,
      replyTo: firma?.email?.trim() || undefined,
      firmaNaziv: firma?.naziv || "Firma",
      klijentNaziv: r.klijent_naziv?.trim() || "poštovani klijent",
      brojFakture: r.broj as string,
      iznos: Number(r.iznos ?? 0),
      valuta: firma?.valuta || "BAM",
      datumPlacanja,
      preostalo,
      vrsta,
    });
    if (!rez.ok) {
      zadnjaGreska = rez.error;
      preskoceno += 1;
      continue;
    }

    await supabase
      .from("fakture")
      .update({ posljednji_podsjetnik_at: new Date().toISOString(), posljednji_podsjetnik_vrsta: vrsta })
      .eq("id", r.id as string);
    poslato += 1;
  }

  if (poslato === 0 && zadnjaGreska) return { ok: false, error: zadnjaGreska };
  revalidatePath("/dashboard");
  return { ok: true, poslato, preskoceno };
}

export async function posaljiPodsjetnikZaFakturu(fakturaId: string): Promise<PodsjetnikRezultat> {
  if (typeof fakturaId !== "string" || !/^[0-9a-f-]{36}$/i.test(fakturaId)) {
    return { ok: false, error: "Neispravna faktura." };
  }
  return posalji([fakturaId]);
}

export async function posaljiPodsjetnikeZaKasne(): Promise<PodsjetnikRezultat> {
  return posalji("kasne");
}
