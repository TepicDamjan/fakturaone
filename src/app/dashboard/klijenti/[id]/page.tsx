import Link from "next/link";
import { notFound } from "next/navigation";
import DashboardHeader from "@/app/components/DashboardHeader";
import { createClient } from "@/utils/supabase/server";
import { fetchKlijentById } from "@/lib/klijenti.server";
import { fetchFaktureLista } from "@/lib/fakture.server";
import { fetchPodesavanjaFirme } from "@/lib/firma.server";
import { formatKlijentAdresa } from "@/lib/klijenti";
import { formatDatumKratki, formatIznosValuta } from "@/lib/dokument/format";
import { jeFinansijskiDokument, metaZaTip } from "@/lib/tipDokumenta";

export default async function KlijentKarticaPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();
  const klijent = await fetchKlijentById(supabase, id);
  if (!klijent) notFound();

  let valuta = "BAM";
  try {
    const { firma } = await fetchPodesavanjaFirme(supabase);
    valuta = firma?.valuta?.trim() || "BAM";
  } catch {
    valuta = "BAM";
  }

  const sve = await fetchFaktureLista(supabase);
  const { data: veze } = await supabase
    .from("fakture")
    .select("id")
    .eq("klijent_id", klijent.id);
  const ids = new Set((veze ?? []).map((r) => r.id));
  const dokumenti = sve.filter((f) => ids.has(f.id));

  const finansijski = dokumenti.filter((f) =>
    jeFinansijskiDokument(f.tipDokumenta)
  );
  const fakturisano = finansijski.reduce((s, f) => s + f.iznos, 0);
  const placeno = finansijski
    .filter((f) => f.status === "placeno")
    .reduce((s, f) => s + f.iznos, 0);
  const dug = finansijski
    .filter((f) => f.status === "na_cekanju" || f.status === "kasni")
    .reduce((s, f) => s + Math.max(0, f.iznos - f.placenoIznos), 0);

  const adresa = formatKlijentAdresa(klijent);

  return (
    <>
      <DashboardHeader
        title={klijent.naziv}
        subtitle="Kartica klijenta"
        rightContent={
          <div className="flex flex-wrap gap-2">
            <Link
              href={`/dashboard/klijenti/${klijent.id}/izmena`}
              className="rounded-full border border-line bg-white px-3 py-2 text-sm font-medium text-ink-muted hover:text-fcrna"
            >
              Izmijeni
            </Link>
            <Link
              href={`/dashboard/fakture/novafakturaforma?tip=faktura&klijent=${klijent.id}`}
              className="rounded-full bg-brand px-3 py-2 text-sm font-medium text-white hover:bg-brand-strong"
            >
              Nova faktura
            </Link>
          </div>
        }
      />
      <main className="flex-1 px-5 pb-12 pt-6 sm:px-8 lg:px-10 lg:pt-8 overflow-y-auto">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          <section className="lg:col-span-2 bg-white rounded-3xl border border-line p-5">
            <h2 className="text-sm font-bold text-ink-muted uppercase tracking-wider mb-3">
              Podaci
            </h2>
            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
              <div>
                <dt className="text-ink-subtle">JIB/PIB</dt>
                <dd className="font-medium text-fcrna">{klijent.pib || "—"}</dd>
              </div>
              <div>
                <dt className="text-ink-subtle">Matični broj</dt>
                <dd className="font-medium text-fcrna">
                  {klijent.maticni_broj || "—"}
                </dd>
              </div>
              <div>
                <dt className="text-ink-subtle">Email</dt>
                <dd className="font-medium text-fcrna">{klijent.email || "—"}</dd>
              </div>
              <div>
                <dt className="text-ink-subtle">Telefon</dt>
                <dd className="font-medium text-fcrna">
                  {klijent.telefon || "—"}
                </dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="text-ink-subtle">Adresa</dt>
                <dd className="font-medium text-fcrna">{adresa || "—"}</dd>
              </div>
            </dl>
          </section>
          <section className="bg-white rounded-3xl border border-line p-5 space-y-3">
            <h2 className="text-sm font-bold text-ink-muted uppercase tracking-wider">
              Saldo
            </h2>
            <p className="flex justify-between text-sm">
              <span className="text-ink-muted">Fakturisano</span>
              <span className="font-semibold">
                {formatIznosValuta(fakturisano, valuta, true)}
              </span>
            </p>
            <p className="flex justify-between text-sm">
              <span className="text-ink-muted">Naplaćeno</span>
              <span className="font-semibold text-emerald-700">
                {formatIznosValuta(placeno, valuta, true)}
              </span>
            </p>
            <p className="flex justify-between text-sm border-t border-line pt-3">
              <span className="text-ink-muted">Dug</span>
              <span className="font-bold text-fplava">
                {formatIznosValuta(dug, valuta, true)}
              </span>
            </p>
          </section>
        </div>

        <section className="bg-white rounded-3xl border border-line overflow-hidden">
          <header className="px-5 py-4 border-b border-line">
            <h2 className="font-bold text-fcrna">Dokumenti</h2>
          </header>
          {dokumenti.length === 0 ? (
            <p className="p-6 text-sm text-ink-muted">Nema dokumenata za ovog klijenta.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-fsiva/60 text-left text-xs uppercase text-ink-muted">
                    <th className="px-5 py-3">Broj</th>
                    <th className="px-5 py-3">Tip</th>
                    <th className="px-5 py-3">Datum</th>
                    <th className="px-5 py-3">Status</th>
                    <th className="px-5 py-3 text-right">Iznos</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {dokumenti.map((f) => (
                    <tr key={f.id} className="hover:bg-paper/60">
                      <td className="px-5 py-3">
                        <Link
                          href={`/dashboard/fakture/${f.id}/pregled`}
                          className="font-semibold text-fplava hover:underline"
                        >
                          {f.broj}
                        </Link>
                      </td>
                      <td className="px-5 py-3">
                        {metaZaTip(f.tipDokumenta).naziv}
                      </td>
                      <td className="px-5 py-3 text-ink-muted">
                        {formatDatumKratki(f.datumIzdavanja)}
                      </td>
                      <td className="px-5 py-3 text-ink-muted">{f.status}</td>
                      <td className="px-5 py-3 text-right font-semibold">
                        {formatIznosValuta(f.iznos, valuta, true)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
    </>
  );
}
