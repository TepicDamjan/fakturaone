"use client";

import { useEffect, useState, useTransition } from "react";
import { obrisiUplatu, ucitajUplateFakture } from "@/app/dashboard/fakture/actions";
import { nazivNacinaPlacanja } from "@/app/components/EvidentirajPlacanjeModal";
import { formatDatumKratki, formatIznosValuta } from "@/lib/dokument/format";
import { useToast } from "@/app/components/toast/ToastContext";

type Uplata = Awaited<ReturnType<typeof ucitajUplateFakture>>[number];

type Props = {
  fakturaId: string;
  valuta: string;
  /** Mijenja se kad se uplate promijene izvana (npr. nova uplata). */
  osvjezi: number;
  onPromjena: () => void;
};

/** Knjiga uplata jedne fakture, sa mogućnošću brisanja pogrešne uplate. */
export default function UplateFakture({ fakturaId, valuta, osvjezi, onPromjena }: Props) {
  const { prikaziToast } = useToast();
  const [uplate, setUplate] = useState<Uplata[] | null>(null);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    let otkazano = false;
    ucitajUplateFakture(fakturaId)
      .then((r) => {
        if (!otkazano) setUplate(r);
      })
      .catch(() => {
        if (!otkazano) setUplate([]);
      });
    return () => {
      otkazano = true;
    };
  }, [fakturaId, osvjezi]);

  if (!uplate || uplate.length === 0) return null;

  const handleObrisi = (u: Uplata) => {
    if (
      !window.confirm(
        `Obrisati uplatu od ${formatIznosValuta(u.iznos, valuta)} (${formatDatumKratki(u.datum)})? Iznos se vraća u dug.`
      )
    ) {
      return;
    }
    startTransition(async () => {
      const res = await obrisiUplatu(u.id, fakturaId);
      if (!res.ok) {
        prikaziToast({ tip: "greska", poruka: res.error });
        return;
      }
      prikaziToast({ tip: "uspeh", poruka: "Uplata je obrisana." });
      setUplate((prev) => prev?.filter((x) => x.id !== u.id) ?? null);
      onPromjena();
    });
  };

  return (
    <section className="mt-6 bg-white rounded-xl shadow-sm border border-gray-100 p-6 print:hidden">
      <h2 className="text-base font-bold text-fcrna">Uplate</h2>
      <ul className="mt-3 divide-y divide-gray-100 text-sm">
        {uplate.map((u) => (
          <li key={u.id} className="flex flex-wrap items-center gap-x-4 gap-y-1 py-2.5">
            <span className="tabular-nums text-[#64748B] w-24">{formatDatumKratki(u.datum)}</span>
            <span className="text-fcrna">{nazivNacinaPlacanja(u.nacin)}</span>
            {u.napomena ? (
              <span className="text-[#94A3B8] truncate max-w-[16rem]">{u.napomena}</span>
            ) : null}
            <span className="ml-auto font-semibold tabular-nums text-fcrna">
              {formatIznosValuta(u.iznos, valuta)}
            </span>
            <button
              type="button"
              disabled={isPending}
              onClick={() => handleObrisi(u)}
              className="text-xs font-medium text-red-600 hover:underline disabled:opacity-50"
            >
              Obriši
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
