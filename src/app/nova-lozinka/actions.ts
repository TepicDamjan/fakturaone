"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { isPasswordStrongEnough } from "@/lib/passwordStrength";
import { createClient } from "@/utils/supabase/server";

export type NovaLozinkaState = { error?: string };

export async function postaviNovuLozinku(
  _prev: NovaLozinkaState,
  formData: FormData
): Promise<NovaLozinkaState> {
  const lozinka = (formData.get("password") as string | null) ?? "";
  const potvrda = (formData.get("potvrda") as string | null) ?? "";

  if (!isPasswordStrongEnough(lozinka)) {
    return { error: "Lozinka mora imati najmanje 8 znakova i barem srednju jačinu." };
  }
  if (lozinka !== potvrda) {
    return { error: "Lozinke se ne poklapaju." };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return { error: "Link za promjenu lozinke je istekao. Zatražite novi." };
  }

  const { error } = await supabase.auth.updateUser({ password: lozinka });
  if (error) {
    if (/different from the old/i.test(error.message)) {
      return { error: "Nova lozinka mora biti drugačija od stare." };
    }
    if (/reauthenticat/i.test(error.message)) {
      return { error: "Link za promjenu lozinke je istekao. Zatražite novi." };
    }
    return { error: "Lozinka nije promijenjena. Pokušajte ponovo." };
  }

  // Odjavi ostale uređaje: ako je neko znao staru lozinku, gubi pristup.
  await supabase.auth.signOut({ scope: "others" }).catch(() => undefined);

  revalidatePath("/", "layout");
  redirect("/izbor-firme");
}
