"use client";

import { useActionState } from "react";
import AuthPageShell from "@/app/components/auth/AuthPageShell";
import AuthCard from "@/app/components/auth/AuthCard";
import AuthSubmitButton from "@/app/components/auth/AuthSubmitButton";
import PasswordInput from "@/app/components/auth/PasswordInput";
import { authErrorClass, authLabelClass } from "@/app/components/auth/authStyles";
import { postaviNovuLozinku, type NovaLozinkaState } from "./actions";

const initialState: NovaLozinkaState = {};

export default function NovaLozinkaPage() {
  const [state, formAction, isPending] = useActionState(postaviNovuLozinku, initialState);

  return (
    <AuthPageShell panel="lozinka">
      <AuthCard
        eyebrow="NOVA LOZINKA"
        title="Postavite novu lozinku"
        subtitle="Nakon promjene ostajete prijavljeni ovdje, a ostali uređaji se odjavljuju."
      >
        <form action={formAction} className="flex flex-col gap-5">
          <div className="auth-field-group auth-reveal auth-reveal-delay-2 flex flex-col gap-1.5">
            <label htmlFor="password" className={authLabelClass}>
              Nova lozinka
            </label>
            <PasswordInput placeholder="Najmanje 8 znakova" minLength={8} showStrength />
          </div>

          <div className="auth-field-group auth-reveal auth-reveal-delay-3 flex flex-col gap-1.5">
            <label htmlFor="potvrda" className={authLabelClass}>
              Ponovite lozinku
            </label>
            <PasswordInput name="potvrda" placeholder="Ponovite novu lozinku" minLength={8} />
          </div>

          {state.error ? <p className={authErrorClass}>{state.error}</p> : null}

          <AuthSubmitButton disabled={isPending} showArrow={!isPending} className="auth-reveal auth-reveal-delay-4 mt-1">
            {isPending ? "Čuvanje…" : "Sačuvaj lozinku"}
          </AuthSubmitButton>
        </form>
      </AuthCard>
    </AuthPageShell>
  );
}
