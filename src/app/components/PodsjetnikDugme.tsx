"use client";

import { useTransition } from "react";
import { useToast } from "@/app/components/toast/ToastContext";
import {
  posaljiPodsjetnikeZaKasne,
  posaljiPodsjetnikZaFakturu,
  type PodsjetnikRezultat,
} from "@/app/dashboard/podsjetnikActions";

function poruka(r: Extract<PodsjetnikRezultat, { ok: true }>): string {
  if (r.poslato === 0) return "Podsjetnik je već poslan u posljednja 24 h ili klijent nema email.";
  const n = r.poslato === 1 ? "1 podsjetnik poslan" : `Poslano podsjetnika: ${r.poslato}`;
  return r.preskoceno ? `${n} (preskočeno: ${r.preskoceno})` : `${n}.`;
}

export default function PodsjetnikDugme({
  fakturaId,
  className,
  children,
}: {
  /** Bez id-a šalje podsjetnike za sve fakture koje kasne. */
  fakturaId?: string;
  className: string;
  children: React.ReactNode;
}) {
  const [pending, start] = useTransition();
  const { prikaziToast } = useToast();

  return (
    <button
      type="button"
      disabled={pending}
      className={`${className} disabled:cursor-wait disabled:opacity-60`}
      onClick={() =>
        start(async () => {
          const r = fakturaId ? await posaljiPodsjetnikZaFakturu(fakturaId) : await posaljiPodsjetnikeZaKasne();
          prikaziToast(r.ok ? { tip: r.poslato ? "uspeh" : "info", poruka: poruka(r) } : { tip: "greska", poruka: r.error });
        })
      }
    >
      {pending ? "Slanje…" : children}
    </button>
  );
}
