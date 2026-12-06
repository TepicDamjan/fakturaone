"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/utils/supabase/server";
import { idSchema, NEISPRAVNI_PODACI_GRESKA } from "@/lib/validacija/fakture";
import { javniLinkUrl, osigurajJavniToken } from "@/lib/javniLink/javniLink";

export type JavniLinkInfo = {
  url: string | null;
  pregledanoPuta: number;
  pregledanoAt: string | null;
  pregledanoPosljednjiAt: string | null;
};

export async function ucitajJavniLink(fakturaId: string): Promise<JavniLinkInfo | null> {
  if (!idSchema.safeParse(fakturaId).success) return null;
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("fakture")
    .select("javni_token, pregledano_puta, pregledano_at, pregledano_posljednji_at")
    .eq("id", fakturaId)
    .maybeSingle();
  if (error || !data) return null;
  return {
    url: data.javni_token ? javniLinkUrl(data.javni_token) : null,
    pregledanoPuta: data.pregledano_puta ?? 0,
    pregledanoAt: data.pregledano_at,
    pregledanoPosljednjiAt: data.pregledano_posljednji_at,
  };
}

export async function kreirajJavniLink(
  fakturaId: string
): Promise<{ ok: true; url: string } | { ok: false; error: string }> {
  if (!idSchema.safeParse(fakturaId).success) {
    return { ok: false, error: NEISPRAVNI_PODACI_GRESKA };
  }
  const supabase = await createClient();
  const { data: f } = await supabase
    .from("fakture")
    .select("status")
    .eq("id", fakturaId)
    .maybeSingle();
  if (!f) return { ok: false, error: "Dokument nije pronađen." };
  if (f.status === "nacrt") {
    return { ok: false, error: "Nacrt nema javni link. Prvo izdajte dokument." };
  }
  const token = await osigurajJavniToken(supabase, fakturaId);
  if (!token) return { ok: false, error: "Link nije kreiran." };
  revalidatePath(`/dashboard/fakture/${fakturaId}/pregled`);
  return { ok: true, url: javniLinkUrl(token) };
}

/** Isključuje stari link; novi link (novi token) se može kreirati ponovo. */
export async function iskljuciJavniLink(
  fakturaId: string
): Promise<{ ok: true } | { ok: false; error: string }> {
  if (!idSchema.safeParse(fakturaId).success) {
    return { ok: false, error: NEISPRAVNI_PODACI_GRESKA };
  }
  const supabase = await createClient();
  const { error } = await supabase
    .from("fakture")
    .update({ javni_token: null })
    .eq("id", fakturaId);
  if (error) return { ok: false, error: error.message };
  revalidatePath(`/dashboard/fakture/${fakturaId}/pregled`);
  return { ok: true };
}
