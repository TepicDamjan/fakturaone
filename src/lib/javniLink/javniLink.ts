import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/types/database";
import { getSiteUrl } from "@/lib/site";

export function javniLinkUrl(token: string): string {
  return `${getSiteUrl()}/f/${token}`;
}

/**
 * Vraća javni token dokumenta, kreira ga ako ne postoji.
 * Radi i sa korisničkim klijentom (RLS) i sa service role klijentom.
 */
export async function osigurajJavniToken(
  supabase: SupabaseClient<Database>,
  fakturaId: string
): Promise<string | null> {
  const { data: postojeci } = await supabase
    .from("fakture")
    .select("javni_token")
    .eq("id", fakturaId)
    .maybeSingle();
  if (!postojeci) return null;
  if (postojeci.javni_token) return postojeci.javni_token;

  const token = crypto.randomUUID();
  await supabase
    .from("fakture")
    .update({ javni_token: token })
    .eq("id", fakturaId)
    .is("javni_token", null);

  // Ponovo pročitaj — ako je paralelan zahtjev već upisao token, koristi njegov.
  const { data } = await supabase
    .from("fakture")
    .select("javni_token")
    .eq("id", fakturaId)
    .maybeSingle();
  return data?.javni_token ?? null;
}
