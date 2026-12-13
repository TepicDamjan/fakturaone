"use client";

import Link from "next/link";
import { useActionState } from "react";
import AuthPageShell from "@/app/components/auth/AuthPageShell";
import AuthCard from "@/app/components/auth/AuthCard";
import AuthInputWithIcon from "@/app/components/auth/AuthInputWithIcon";
import AuthSubmitButton from "@/app/components/auth/AuthSubmitButton";
import PasswordInput from "@/app/components/auth/PasswordInput";
import {
    authLinkClass,
    authErrorClass,
    authSuccessClass,
    authLabelClass,
} from "@/app/components/auth/authStyles";
import { PRO_TRIAL_DAYS } from "@/lib/plans";
import { signup, type SignupState } from "./actions";

const initialState: SignupState = {};

function UserIcon() {
    return (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
            <circle cx="12" cy="8" r="4" stroke="currentColor" strokeWidth="1.75" />
            <path d="M5 20v-1a7 7 0 0114 0v1" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
        </svg>
    );
}

function EnvelopeIcon() {
    return (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
            <path d="M4 6h16v12H4V6z" stroke="currentColor" strokeWidth="1.75" strokeLinejoin="round" />
            <path d="M4 7l8 6 8-6" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
        </svg>
    );
}

export default function RegistracijaPage() {
    const [state, formAction, isPending] = useActionState(signup, initialState);

    return (
        <AuthPageShell
            panel="registracija"
            topLink={{ pitanje: "Već imate nalog?", label: "Prijavite se", href: "/login" }}
        >
            <AuthCard
                eyebrow={`${PRO_TRIAL_DAYS} DANA PRO BESPLATNO`}
                title="Kreirajte nalog"
                subtitle="Registracija traje 30 sekundi. Kartica nije potrebna."
            >
                <form action={formAction} className="flex flex-col gap-5">
                    <AuthInputWithIcon
                        id="fullName"
                        name="fullName"
                        type="text"
                        label="Ime i prezime"
                        placeholder="Marko Petrović"
                        autoComplete="name"
                        required
                        icon={<UserIcon />}
                        revealClassName="auth-reveal auth-reveal-delay-2"
                    />

                    <AuthInputWithIcon
                        id="email"
                        name="email"
                        type="email"
                        label="Poslovni e-mail"
                        placeholder="marko@firma.ba"
                        autoComplete="email"
                        required
                        icon={<EnvelopeIcon />}
                        revealClassName="auth-reveal auth-reveal-delay-3"
                    />

                    <div className="auth-field-group auth-reveal auth-reveal-delay-4 flex flex-col gap-1.5">
                        <label htmlFor="password" className={authLabelClass}>
                            Lozinka
                        </label>
                        <PasswordInput placeholder="Najmanje 8 znakova" minLength={8} showStrength />
                    </div>

                    <label className="auth-reveal auth-reveal-delay-5 flex cursor-pointer items-start gap-3">
                        <input
                            name="terms"
                            type="checkbox"
                            required
                            className="mt-0.5 size-[18px] shrink-0 rounded accent-brand"
                        />
                        <span className="text-sm leading-relaxed text-ink-muted">
                            Prihvatam{" "}
                            <Link href="/uslovi-koriscenja" className={authLinkClass}>
                                Uslove korišćenja
                            </Link>{" "}
                            i{" "}
                            <Link href="/politika-privatnosti" className={authLinkClass}>
                                Politiku privatnosti
                            </Link>
                            .
                        </span>
                    </label>

                    {state?.error ? <p className={authErrorClass}>{state.error}</p> : null}
                    {state?.success ? <p className={authSuccessClass}>{state.success}</p> : null}

                    <AuthSubmitButton
                        disabled={isPending}
                        showArrow={!isPending}
                        className="auth-reveal auth-reveal-delay-6 mt-1"
                    >
                        {isPending ? "Kreiranje naloga…" : "Kreiraj nalog"}
                    </AuthSubmitButton>
                </form>

                <p className="auth-reveal auth-reveal-delay-6 mt-6 text-center text-sm text-ink-muted">
                    Već imate nalog?{" "}
                    <Link href="/login" className={authLinkClass}>
                        Prijavite se
                    </Link>
                </p>
            </AuthCard>
        </AuthPageShell>
    );
}
