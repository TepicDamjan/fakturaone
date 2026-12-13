"use client";

import Link from "next/link";
import { useActionState } from "react";
import AuthCard from "@/app/components/auth/AuthCard";
import AuthInputWithIcon from "@/app/components/auth/AuthInputWithIcon";
import AuthSubmitButton from "@/app/components/auth/AuthSubmitButton";
import { authErrorClass, authLinkClass } from "@/app/components/auth/authStyles";
import { posaljiLinkZaReset, type ResetZahtjevState } from "./actions";

const initialState: ResetZahtjevState = {};

function EnvelopeIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path d="M4 6h16v12H4V6z" stroke="currentColor" strokeWidth="1.75" strokeLinejoin="round" />
      <path d="M4 7l8 6 8-6" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
    </svg>
  );
}

export default function ZaboravljenaLozinkaForma({ linkIstekao }: { linkIstekao: boolean }) {
  const [state, formAction, isPending] = useActionState(posaljiLinkZaReset, initialState);

  if (state.poslano) {
    return (
      <AuthCard
        eyebrow="PROVJERITE EMAIL"
        title="Link je poslan"
        subtitle={`Ako postoji nalog za ${state.poslano}, za par minuta stiže email sa linkom za novu lozinku. Link važi ograničeno vrijeme i može se iskoristiti jednom.`}
      >
        <div className="flex flex-col gap-4">
          <div className="rounded-2xl border border-line bg-white p-4 text-sm leading-relaxed text-ink-muted">
            Ne vidite email? Provjerite folder za neželjenu poštu ili pokušajte ponovo za minut.
          </div>
          <Link
            href="/login"
            className="flex h-12 items-center justify-center rounded-full border border-line bg-white text-[15px] font-medium text-ink transition hover:border-ink-subtle"
          >
            Nazad na prijavu
          </Link>
        </div>
      </AuthCard>
    );
  }

  return (
    <AuthCard
      title="Zaboravili ste lozinku?"
      subtitle="Unesite email sa kojim ste se registrovali i poslaćemo vam link za novu lozinku."
    >
      <form action={formAction} className="flex flex-col gap-5">
        {linkIstekao && !state.error ? (
          <p className={authErrorClass}>Link je istekao ili je već iskorišten. Zatražite novi.</p>
        ) : null}

        <AuthInputWithIcon
          id="email"
          name="email"
          type="email"
          label="E-mail adresa"
          placeholder="ime@firma.ba"
          autoComplete="email"
          required
          autoFocus
          icon={<EnvelopeIcon />}
          revealClassName="auth-reveal auth-reveal-delay-2"
        />

        {state.error ? <p className={authErrorClass}>{state.error}</p> : null}

        <div className="auth-reveal auth-reveal-delay-3 flex flex-col gap-5 pt-1">
          <AuthSubmitButton disabled={isPending} showArrow={!isPending}>
            {isPending ? "Slanje…" : "Pošalji link"}
          </AuthSubmitButton>
          <p className="text-center text-sm text-ink-muted">
            <Link href="/login" className={authLinkClass}>
              ← Nazad na prijavu
            </Link>
          </p>
        </div>
      </form>
    </AuthCard>
  );
}
