"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { obrisiSablon } from "@/app/dashboard/sabloni/actions";
import { useToast } from "@/app/components/toast/ToastContext";

type Red = {
  id: string;
  naziv: string;
  tipNaziv: string;
  tipDokumenta: string;
  klijentNaziv: string;
  brojStavki: number;
};

export default function SabloniLista({ sabloni }: { sabloni: Red[] }) {
  const router = useRouter();
  const { prikaziToast } = useToast();

  return (
    <div className="bg-white rounded-3xl border border-line overflow-hidden">
      <table className="w-full text-left">
        <thead className="bg-paper border-b border-line">
          <tr>
            <th className="px-4 py-3 text-sm font-semibold text-ink-muted">Naziv</th>
            <th className="px-4 py-3 text-sm font-semibold text-ink-muted">Tip</th>
            <th className="px-4 py-3 text-sm font-semibold text-ink-muted">Klijent</th>
            <th className="px-4 py-3 text-sm font-semibold text-ink-muted">Stavke</th>
            <th className="px-4 py-3 text-sm font-semibold text-ink-muted text-right">Akcije</th>
          </tr>
        </thead>
        <tbody>
          {sabloni.map((s) => (
            <tr key={s.id} className="border-t border-line hover:bg-paper/50">
              <td className="px-4 py-3 font-medium text-fcrna">{s.naziv}</td>
              <td className="px-4 py-3 text-sm text-ink-muted">{s.tipNaziv}</td>
              <td className="px-4 py-3 text-sm text-ink-muted">
                {s.klijentNaziv || "—"}
              </td>
              <td className="px-4 py-3 text-sm text-ink-muted">{s.brojStavki}</td>
              <td className="px-4 py-3 text-right space-x-2">
                <Link
                  href={`/dashboard/fakture/novafakturaforma?tip=${s.tipDokumenta}&sablon=${s.id}`}
                  className="text-sm font-semibold text-fplava hover:underline"
                >
                  Koristi
                </Link>
                <Link
                  href={`/dashboard/sabloni/${s.id}`}
                  className="text-sm font-medium text-ink-muted hover:text-fcrna"
                >
                  Uredi
                </Link>
                <button
                  type="button"
                  className="text-sm font-medium text-red-600 hover:underline"
                  onClick={async () => {
                    if (!window.confirm(`Obrisati šablon „${s.naziv}“?`)) return;
                    const rez = await obrisiSablon(s.id);
                    if (!rez.ok) {
                      prikaziToast({ tip: "greska", poruka: rez.error });
                      return;
                    }
                    prikaziToast({ tip: "uspeh", poruka: "Šablon obrisan." });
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
