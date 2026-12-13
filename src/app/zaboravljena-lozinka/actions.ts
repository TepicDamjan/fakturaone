"use server";

import { headers } from "next/headers";
import { NOVA_LOZINKA_PATH } from "@/lib/authRedirect";
import { getSiteUrl } from "@/lib/site";
import { createClient } from "@/utils/supabase/server";

export type ResetZahtjevState = {
  error?: string;
  poslano?: string;
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function posaljiLinkZaReset(
  _prev: ResetZahtjevState,
  formData: FormData
): Promise<ResetZahtjevState> {
  const email = (formData.get("email") as string | null)?.trim() ?? "";
  if (!EMAIL_RE.test(email)) {
    return { error: "Unesite ispravnu email adresu." };
  }

  const supabase = await createClient();
  const origin = (await headers()).get("origin") ?? getSiteUrl();

  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${origin}/auth/callback?next=${NOVA_LOZINKA_PATH}`,
  });

  if (error) {
    if (error.status === 429 || /security purposes|rate limit/i.test(error.message)) {
      return { error: "Link je nedavno poslan. Sačekajte minut pa pokušajte ponovo." };
    }
    console.error("[reset lozinke]", error.message);
  }

  // Isti odgovor bez obzira da li nalog postoji, da se ne otkrivaju registrovani emailovi.
  return { poslano: email };
}
