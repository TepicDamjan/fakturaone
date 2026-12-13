"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  obrisiPonavljajucu,
  promeniAktivnostPonavljajuce,
} from "@/app/dashboard/sabloni/actions";
import { useToast } from "@/app/components/toast/ToastContext";

type Red = {
  id: string;
  naziv: string;
  klijentNaziv: string;
  frekvencijaLabel: string;
  sljedeciDatum: string;
  aktivan: boolean;
};

export default function PonavljajuceLista({ items }: { items: Red[] }) {
  const router = useRouter();
  const { prikaziToast } = useToast();

  return (
    <div className="bg-white rounded-3xl border border-line overflow-hidden">
      <table className="w-full text-left">
        <thead className="bg-paper border-b border-line">
          <tr>
            <th className="px-4 py-3 text-sm font-semibold text-ink-muted">Naziv</th>
            <th className="px-4 py-3 text-sm font-semibold text-ink-muted">Klijent</th>
            <th className="px-4 py-3 text-sm font-semibold text-ink-muted">Frekvencija</th>
            <th className="px-4 py-3 text-sm font-semibold text-ink-muted">Sljedeći</th>
            <th className="px-4 py-3 text-sm font-semibold text-ink-muted">Status</th>
            <th className="px-4 py-3 text-sm font-semibold text-ink-muted text-right">Akcije</th>
          </tr>
        </thead>
        <tbody>
          {items.map((r) => (
            <tr key={r.id} className="border-t border-line">
              <td className="px-4 py-3 font-medium text-fcrna">{r.naziv}</td>
              <td className="px-4 py-3 text-sm text-ink-muted">{r.klijentNaziv}</td>
              <td className="px-4 py-3 text-sm text-ink-muted">{r.frekvencijaLabel}</td>
              <td className="px-4 py-3 text-sm text-ink-muted">{r.sljedeciDatum}</td>
              <td className="px-4 py-3">
                <span
                  className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                    r.aktivan
                      ? "bg-emerald-50 text-emerald-700"
                      : "bg-paper text-ink-muted"
                  }`}
                >
                  {r.aktivan ? "Aktivan" : "Pauziran"}
                </span>
              </td>
              <td className="px-4 py-3 text-right space-x-2">
                <Link
                  href={`/dashboard/ponavljajuce/${r.id}`}
                  className="text-sm font-medium text-fplava hover:underline"
                >
                  Uredi
                </Link>
                <button
                  type="button"
                  className="text-sm font-medium text-ink-muted hover:text-fcrna"
                  onClick={async () => {
                    const rez = await promeniAktivnostPonavljajuce(r.id, !r.aktivan);
                    if (!rez.ok) {
                      prikaziToast({ tip: "greska", poruka: rez.error });
                      return;
                    }
                    router.refresh();
                  }}
                >
                  {r.aktivan ? "Pauziraj" : "Aktiviraj"}
                </button>
                <button
                  type="button"
                  className="text-sm font-medium text-red-600"
                  onClick={async () => {
                    if (!window.confirm(`Obrisati „${r.naziv}“?`)) return;
                    const rez = await obrisiPonavljajucu(r.id);
                    if (!rez.ok) {
                      prikaziToast({ tip: "greska", poruka: rez.error });
                      return;
                    }
                    prikaziToast({ tip: "uspeh", poruka: "Obrisano." });
                    router.refresh();
                  }}
                >
                  Obriši
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
