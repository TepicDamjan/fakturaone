"use server";

import { revalidatePath } from "next/cache";
import { ucitajDokumentModel } from "@/lib/dokument/ucitajDokument";
import { posaljiDokumentEmail } from "@/lib/email/posaljiDokumentEmail";
import { proveriEmailSlanje } from "@/lib/pretplata.server";
import { createClient } from "@/utils/supabase/server";
import { promeniStatusFakture } from "@/app/dashboard/fakture/actions";
import { javniLinkUrl, osigurajJavniToken } from "@/lib/javniLink/javniLink";

export async function posaljiFakturuEmail(
  fakturaId: string,
  opcionaPoruka?: string | null
): Promise<{ ok: true } | { ok: false; error: string }> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { ok: false, error: "Morate biti ulogovani." };
  }

  const emailCheck = await proveriEmailSlanje(supabase, user.id);
  if (!emailCheck.ok) {
    return emailCheck;
  }

  const loaded = await ucitajDokumentModel(fakturaId);
  if (!loaded.ok) {
    return { ok: false, error: loaded.error };
  }

  const { data: trenutni } = await supabase
    .from("fakture")
    .select("status")
    .eq("id", fakturaId)
    .maybeSingle();
  const jeNacrt = trenutni?.status === "nacrt";

  // Javni link se dodaje samo za izdate dokumente (nacrt se izdaje slanjem fakture).
  let javniLink: string | null = null;
  if (!jeNacrt || loaded.model.tipDokumenta === "faktura") {
    try {
      const token = await osigurajJavniToken(supabase, fakturaId);
      javniLink = token ? javniLinkUrl(token) : null;
    } catch {
      javniLink = null;
    }
  }

  const sent = await posaljiDokumentEmail(loaded.model, opcionaPoruka, javniLink);
  if (!sent.ok) return sent;

  // Slanje izdaje nacrt; plaćena ili zakasnjela faktura zadržava svoj status.
  if (loaded.model.tipDokumenta === "faktura" && jeNacrt) {
    await promeniStatusFakture(fakturaId, "na_cekanju");
  }

  revalidatePath("/dashboard/fakture");
  revalidatePath("/dashboard");
  revalidatePath(`/dashboard/fakture/${fakturaId}/pregled`);

  return { ok: true };
}
