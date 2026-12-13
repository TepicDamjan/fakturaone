import type { EmailOtpType } from "@supabase/supabase-js";
import { NextResponse } from "next/server";
import { bezbjedanNext, NOVA_LOZINKA_PATH } from "@/lib/authRedirect";
import { createClient } from "@/utils/supabase/server";

/**
 * Link iz emaila sa token_hash (preporučeni Supabase šablon). Za razliku od
 * `?code=` (PKCE), radi i kad se email otvori u drugom pregledniku ili uređaju.
 */
export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const tokenHash = searchParams.get("token_hash");
  const type = searchParams.get("type") as EmailOtpType | null;
  const fallback = type === "recovery" ? NOVA_LOZINKA_PATH : "/izbor-firme";
  const next = bezbjedanNext(searchParams.get("next"), fallback);

  if (tokenHash && type) {
    const supabase = await createClient();
    const { error } = await supabase.auth.verifyOtp({ type, token_hash: tokenHash });
    if (!error) {
      return NextResponse.redirect(`${origin}${next}`);
    }
  }

  if (type === "recovery") {
    return NextResponse.redirect(`${origin}/zaboravljena-lozinka?greska=link`);
  }
  return NextResponse.redirect(`${origin}/login?greska=potvrda`);
}
