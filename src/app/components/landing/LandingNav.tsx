"use client";

import { useState } from "react";
import Link from "next/link";
import BrandLogo from "@/app/components/landing/BrandLogo";
import LandingButton from "@/app/components/landing/LandingButton";

const LINKOVI = [
  { href: "#funkcije", label: "Funkcije" },
  { href: "#kako-radi", label: "Kako radi" },
  { href: "#cijene", label: "Cijene" },
  { href: "#pitanja", label: "Pitanja" },
  { href: "/pomoc", label: "Pomoć" },
];

export default function LandingNav() {
  const [otvoren, setOtvoren] = useState(false);

  return (
    <header className="relative z-30">
      <nav className="mx-auto flex max-w-[1440px] items-center justify-between px-5 py-4 lg:px-20 lg:py-[22px]" aria-label="Glavna navigacija">
        <BrandLogo />
        <ul className="hidden items-center gap-9 lg:flex">
          {LINKOVI.map((l) => (
            <li key={l.href}>
              <Link href={l.href} className="text-[15px] font-medium text-ink-muted transition hover:text-ink">
                {l.label}
              </Link>
            </li>
          ))}
        </ul>
        <div className="hidden items-center gap-3 lg:flex">
          <Link href="/login" className="px-2 text-[15px] font-medium text-ink hover:text-brand">
            Prijava
          </Link>
          <LandingButton href="/registracija" vrsta="dark" velicina="m">
            Počnite besplatno
          </LandingButton>
        </div>
        <button
          type="button"
          onClick={() => setOtvoren((o) => !o)}
          aria-expanded={otvoren}
          aria-controls="mobilni-meni"
          className="rounded-full border border-line bg-white px-3.5 py-2 text-sm font-medium text-ink lg:hidden"
        >
          {otvoren ? "Zatvori" : "Meni"}
        </button>
      </nav>
      {otvoren ? (
        <div id="mobilni-meni" className="absolute inset-x-0 top-full mx-5 rounded-2xl border border-line bg-white p-3 shadow-xl lg:hidden">
          <ul className="flex flex-col">
            {LINKOVI.map((l) => (
              <li key={l.href}>
                <Link
                  href={l.href}
                  onClick={() => setOtvoren(false)}
                  className="block rounded-xl px-3 py-3 text-base font-medium text-ink hover:bg-paper"
                >
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
          <div className="mt-2 grid grid-cols-2 gap-2 border-t border-line pt-3">
            <LandingButton href="/login" vrsta="secondary" velicina="m">
              Prijava
            </LandingButton>
            <LandingButton href="/registracija" vrsta="dark" velicina="m">
              Registracija
            </LandingButton>
          </div>
        </div>
      ) : null}
    </header>
  );
}
