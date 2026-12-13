import Link from "next/link";
import DashboardHeader from "@/app/components/DashboardHeader";
import KreirajDokumentDugme from "@/app/components/KreirajDokumentDugme";
import PodsjetnikDugme from "@/app/components/PodsjetnikDugme";
import DokumentStatus, { statusDokumenta } from "@/app/components/DokumentStatus";
import type { FakturaListItem } from "@/lib/fakture";
import { formatIznos, formatIznosCijeli } from "@/lib/dokument/format";
import {
  danaIzmedju,
  danaKasniTekst,
  danasOznaka,
  fakturisanoPoMjesecima,
  izracunajZaNaplatu,
  jeOtvorena,
  jeUKasnjenju,
  pozdrav,
  prethodniMjesec,
  prijeKoliko,
  preostaloZaFakturu,
  promjenaProcenata,
  zbirUplata,
} from "@/lib/komandnaTabla";
import { sadaUBiH } from "@/lib/vrijemeBiH";


export type Pregled = { id: string; kada: string };
export type Ponavljajuca = { id: string; naziv: string; sljedeci_datum: string };

type StavkaPaznje = {
  kljuc: string;
  boja: "late" | "brand" | "pending";
  naslov: string;
  opis: string;
  akcija: { tip: "podsjetnik"; fakturaId: string } | { tip: "link"; href: string; label: string };
};

export type KomandnaTablaPodaci = {
  fakture: FakturaListItem[];
  valuta: string;
  ime: string;
  uplate: { iznos: number; datum: string }[];
  pregledi: Pregled[];
  ponavljajuce: Ponavljajuca[];
  sada: Date;
};

/** Prikaz komandne table; svi podaci dolaze spolja (page.tsx ih učitava iz baze). */
export default function KomandnaTablaPrikaz({ fakture, valuta, ime, uplate, pregledi, ponavljajuce, sada }: KomandnaTablaPodaci) {
  const { danas, sat, datum } = sadaUBiH(sada);
  const mjesec = danas.slice(0, 7);
  const proslogMjeseca = prethodniMjesec(danas);
  const valutaPrikaz = valuta === "BAM" ? "KM" : valuta;

  const zaNaplatu = izracunajZaNaplatu(fakture, danas);
  const naplacenoSad = zbirUplata(uplate, mjesec);
  const naplacenoProsli = zbirUplata(uplate, proslogMjeseca);
  const promjena = promjenaProcenata(naplacenoSad, naplacenoProsli);
  const poMjesecima = fakturisanoPoMjesecima(fakture, danas);
  const fakturisanoSad = poMjesecima[poMjesecima.length - 1]?.iznos ?? 0;
  const maxMjesec = Math.max(1, ...poMjesecima.map((m) => m.iznos));

  const poId = new Map(fakture.map((f) => [f.id, f]));
  const zadnjiPregled = new Map(pregledi.map((p) => [p.id, p.kada]));

  function infoRed(f: FakturaListItem): string {
    if (jeOtvorena(f) && jeUKasnjenju(f, danas) && f.datumPlacanja) {
      return danaKasniTekst(Math.max(1, danaIzmedju(f.datumPlacanja, danas)));
    }
    const pregledan = zadnjiPregled.get(f.id);
    if (pregledan && f.status !== "placeno") return `Viđeno ${prijeKoliko(pregledan, sada)}`;
    if (f.placenoIznos > 0 && f.status !== "placeno") return `Plaćeno ${formatIznos(f.placenoIznos)}`;
    return f.klijentEmail || f.klijentNaziv;
  }

  const paznja: StavkaPaznje[] = [];
  fakture
    .filter((f) => jeOtvorena(f) && jeUKasnjenju(f, danas) && f.datumPlacanja)
    .sort((a, b) => a.datumPlacanja.localeCompare(b.datumPlacanja))
    .slice(0, 3)
    .forEach((f) =>
      paznja.push({
        kljuc: `k-${f.id}`,
        boja: "late",
        naslov: `${f.klijentNaziv || "Klijent"} kasni ${danaKasniTekst(Math.max(1, danaIzmedju(f.datumPlacanja, danas))).replace(" kasni", "")}`,
        opis: `${formatIznos(preostaloZaFakturu(f))} ${valutaPrikaz} · ${f.broj}`,
        akcija: { tip: "podsjetnik", fakturaId: f.id },
      })
    );
  pregledi
    .filter((p) => {
      const f = poId.get(p.id);
      return f && f.status !== "placeno";
    })
    .slice(0, 2)
    .forEach((p) => {
      const f = poId.get(p.id)!;
      paznja.push({
        kljuc: `v-${f.id}`,
        boja: "brand",
        naslov: `${f.klijentNaziv || "Klijent"} je otvorio fakturu`,
        opis: `${prijeKoliko(p.kada, sada)} · ${f.broj}`,
        akcija: { tip: "link", href: `/dashboard/fakture/${f.id}/pregled`, label: "Pogledaj" },
      });
    });
  ponavljajuce.forEach((p) =>
    paznja.push({
      kljuc: `p-${p.id}`,
      boja: "pending",
      naslov: p.sljedeci_datum === danas ? "Ponavljajuća faktura danas" : "Ponavljajuća faktura uskoro",
      opis: `${p.naziv} · ${p.sljedeci_datum.split("-").reverse().join(".")}`,
      akcija: { tip: "link", href: `/dashboard/ponavljajuce/${p.id}`, label: "Uredi" },
    })
  );

  const nedavne = fakture.slice(0, 6);
  const dio = (x: number) => (zaNaplatu.ukupno > 0 ? `${(x / zaNaplatu.ukupno) * 100}%` : "0%");

  return (
    <>
      <DashboardHeader
        eyebrow={danasOznaka(datum)}
        title={ime ? `${pozdrav(sat)}, ${ime}` : pozdrav(sat)}
        rightContent={
          <>
            <Link
              href="/dashboard/klijenti/novi"
              className="hidden h-11 items-center rounded-full border border-line bg-white px-5 text-[15px] font-medium text-ink transition hover:border-ink-subtle sm:inline-flex"
            >
              Novi klijent
            </Link>
            <span className="hidden sm:inline-flex">
              <KreirajDokumentDugme labela="Novi dokument" />
            </span>
          </>
        }
      />

      <main className="mx-auto flex w-full max-w-[1600px] flex-col gap-5 px-5 pb-28 pt-6 sm:px-8 lg:gap-6 lg:px-10 lg:pb-12 lg:pt-8">
        <section className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-5" aria-label="Pregled">
          <div className="col-span-2 flex flex-col justify-between gap-6 rounded-3xl bg-ink p-6 lg:p-7">
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0">
                <p className="text-xs font-semibold tracking-[0.6px] text-accent">ZA NAPLATU</p>
                <p className="mt-2 font-display text-[40px] font-bold leading-none tracking-[-1.2px] text-white lg:text-[52px]">
                  {formatIznos(zaNaplatu.ukupno)} <span className="text-2xl text-ink-subtle">{valutaPrikaz}</span>
                </p>
                <p className="mt-2 text-sm text-ink-subtle">
                  {zaNaplatu.brojOtvorenih === 0
                    ? "Sve fakture su naplaćene."
                    : `${zaNaplatu.brojOtvorenih} ${zaNaplatu.brojOtvorenih === 1 ? "otvorena faktura" : "otvorenih faktura"}${
                        zaNaplatu.kasni > 0 ? ` · od toga ${formatIznos(zaNaplatu.kasni)} ${valutaPrikaz} kasni` : ""
                      }`}
                </p>
              </div>
              {zaNaplatu.brojKasnih > 0 ? (
                <PodsjetnikDugme className="hidden shrink-0 rounded-full bg-accent px-4 py-2 text-sm font-medium text-ink transition hover:brightness-95 sm:inline-flex">
                  Pošalji podsjetnike
                </PodsjetnikDugme>
              ) : null}
            </div>
            <div>
              <div className="flex h-2.5 overflow-hidden rounded-full bg-white/10">
                <span className="bg-brand" style={{ width: dio(zaNaplatu.uRoku) }} />
                <span className="bg-pending" style={{ width: dio(zaNaplatu.oveSedmice) }} />
                <span className="bg-late" style={{ width: dio(zaNaplatu.kasni) }} />
              </div>
              <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-[13px] text-ink-subtle">
                <span><i className="mr-1.5 inline-block size-2 rounded-full bg-brand" />U roku {formatIznos(zaNaplatu.uRoku)}</span>
                <span><i className="mr-1.5 inline-block size-2 rounded-full bg-pending" />Rok ove sedmice {formatIznos(zaNaplatu.oveSedmice)}</span>
                <span><i className="mr-1.5 inline-block size-2 rounded-full bg-late" />Kasni {formatIznos(zaNaplatu.kasni)}</span>
              </div>
              {zaNaplatu.brojKasnih > 0 ? (
                <PodsjetnikDugme className="mt-4 inline-flex rounded-full bg-accent px-4 py-2 text-sm font-medium text-ink sm:hidden">
                  Pošalji podsjetnike
                </PodsjetnikDugme>
              ) : null}
            </div>
          </div>

          <div className="flex flex-col justify-between gap-4 rounded-3xl border border-line bg-white p-5 lg:p-7">
            <p className="text-sm font-medium text-ink-muted">Naplaćeno ovaj mjesec</p>
            <div>
              <p className="font-display text-[28px] font-bold leading-none tracking-[-0.8px] text-ink lg:text-[36px]">
                {formatIznosCijeli(naplacenoSad)} <span className="text-base text-ink-subtle">{valutaPrikaz}</span>
              </p>
              {promjena !== null ? (
                <p className={`mt-2 text-[13px] font-medium ${promjena >= 0 ? "text-paid" : "text-late"}`}>
                  {promjena >= 0 ? "↑" : "↓"} {Math.abs(promjena)}% u odnosu na prošli mjesec
                </p>
              ) : (
                <p className="mt-2 text-[13px] text-ink-subtle">Iz evidentiranih uplata</p>
              )}
            </div>
          </div>

          <div className="flex flex-col justify-between gap-4 rounded-3xl bg-brand-soft p-5 lg:p-7">
            <p className="text-sm font-medium text-ink-muted">Fakturisano ovaj mjesec</p>
            <div>
              <div className="mb-3 flex h-12 items-end gap-1.5" role="img" aria-label="Fakturisano po mjesecima, posljednjih 6 mjeseci">
                {poMjesecima.map((m, i) => (
                  <span
                    key={m.kljuc}
                    title={`${m.oznaka}: ${formatIznos(m.iznos)} ${valutaPrikaz}`}
                    className={`flex-1 rounded-[4px] ${i === poMjesecima.length - 1 ? "bg-brand" : "bg-white"}`}
                    style={{ height: `${Math.max(8, (m.iznos / maxMjesec) * 100)}%` }}
                  />
                ))}
              </div>
              <p className="font-display text-[28px] font-bold leading-none tracking-[-0.8px] text-ink lg:text-[36px]">
                {formatIznosCijeli(fakturisanoSad)} <span className="text-base text-ink-subtle">{valutaPrikaz}</span>
              </p>
            </div>
          </div>
        </section>

        <section className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1fr)_380px] lg:gap-6">
          <div className="min-w-0 rounded-3xl border border-line bg-white">
            <div className="flex items-center justify-between px-5 pb-3 pt-5 lg:px-7 lg:pt-6">
              <h2 className="font-display text-[22px] font-semibold tracking-[-0.3px] text-ink">Nedavni dokumenti</h2>
              <Link href="/dashboard/fakture" className="text-sm font-medium text-brand hover:text-brand-strong">
                Sve fakture →
              </Link>
            </div>

            {nedavne.length === 0 ? (
              <div className="border-t border-line px-5 py-12 text-center lg:px-7">
                <p className="font-medium text-ink">Još nemate dokumenata.</p>
                <p className="mt-1 text-sm text-ink-muted">Prva faktura je gotova za manje od minute.</p>
                <Link
                  href="/dashboard/fakture/novafakturaforma?tip=faktura"
                  className="mt-5 inline-flex h-11 items-center rounded-full bg-brand px-5 text-[15px] font-medium text-white hover:bg-brand-strong"
                >
                  + Nova faktura
                </Link>
              </div>
            ) : (
              <>
                <table className="hidden w-full text-left text-sm lg:table">
                  <thead className="text-[13px] text-ink-subtle">
                    <tr className="border-y border-line">
                      <th className="px-7 py-3 font-medium">Broj</th>
                      <th className="py-3 font-medium">Klijent</th>
                      <th className="py-3 font-medium">Rok</th>
                      <th className="py-3 font-medium">Status</th>
                      <th className="px-7 py-3 text-right font-medium">Iznos</th>
                    </tr>
                  </thead>
                  <tbody>
                    {nedavne.map((f) => {
                      const kasni = jeOtvorena(f) && jeUKasnjenju(f, danas);
                      return (
                        <tr key={f.id} className="group relative border-b border-line last:border-0 hover:bg-paper/60">
                          <td className="px-7 py-3.5 font-medium text-ink">
                            <Link href={`/dashboard/fakture/${f.id}/pregled`} className="after:absolute after:inset-0">
                              {f.broj}
                            </Link>
                          </td>
                          <td className="max-w-[260px] py-3.5">
                            <p className="truncate font-medium text-ink">{f.klijentNaziv || "—"}</p>
                            <p className="truncate text-[13px] text-ink-subtle">{infoRed(f)}</p>
                          </td>
                          <td className={`py-3.5 ${kasni ? "font-medium text-late" : "text-ink-muted"}`}>
                            {f.datumPlacanja ? f.datumPlacanja.slice(5).split("-").reverse().join(".") + "." : "—"}
                          </td>
                          <td className="py-3.5">
                            <DokumentStatus status={statusDokumenta(f, danas)} />
                          </td>
                          <td className="px-7 py-3.5 text-right font-semibold tabular-nums text-ink">
                            {formatIznos(f.iznos)} {valutaPrikaz}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
                <ul className="divide-y divide-line border-t border-line lg:hidden">
                  {nedavne.slice(0, 5).map((f) => (
                    <li key={f.id}>
                      <Link href={`/dashboard/fakture/${f.id}/pregled`} className="flex min-w-0 items-center justify-between gap-3 px-5 py-3.5">
                        <span className="min-w-0">
                          <span className="block truncate text-[15px] font-medium text-ink">{f.klijentNaziv || "—"}</span>
                          <span className="block truncate text-[13px] text-ink-subtle">
                            {f.broj} · {infoRed(f)}
                          </span>
                        </span>
                        <span className="flex shrink-0 flex-col items-end gap-1.5">
                          <span className="text-[15px] font-semibold tabular-nums text-ink">{formatIznos(f.iznos)}</span>
                          <DokumentStatus status={statusDokumenta(f, danas)} />
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </div>

          <div className="flex min-w-0 flex-col gap-5">
            <div className="rounded-3xl border border-line bg-white p-5 lg:p-6">
              <h2 className="font-display text-[22px] font-semibold tracking-[-0.3px] text-ink">Treba pažnju</h2>
              {paznja.length === 0 ? (
                <p className="mt-3 rounded-2xl bg-paid-soft px-4 py-3.5 text-sm font-medium text-paid">
                  Sve je pod kontrolom. Nema faktura koje kasne.
                </p>
              ) : (
                <ul className="mt-4 flex flex-col gap-2.5">
                  {paznja.map((p) => (
                    <li key={p.kljuc} className="flex items-center gap-3 rounded-2xl bg-paper p-3.5">
                      <span
                        className={`size-2.5 shrink-0 rounded-full ${
                          p.boja === "late" ? "bg-late" : p.boja === "brand" ? "bg-brand" : "bg-pending"
                        }`}
                        aria-hidden
                      />
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium text-ink">{p.naslov}</p>
                        <p className="truncate text-[13px] text-ink-subtle">{p.opis}</p>
                      </div>
                      {p.akcija.tip === "podsjetnik" ? (
                        <PodsjetnikDugme
                          fakturaId={p.akcija.fakturaId}
                          className="shrink-0 rounded-full border border-line bg-white px-3 py-1.5 text-[13px] font-medium text-ink transition hover:border-ink-subtle"
                        >
                          Podsjetnik
                        </PodsjetnikDugme>
                      ) : (
                        <Link
                          href={p.akcija.href}
                          className="shrink-0 rounded-full border border-line bg-white px-3 py-1.5 text-[13px] font-medium text-ink transition hover:border-ink-subtle"
                        >
                          {p.akcija.label}
                        </Link>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="rounded-3xl bg-accent p-5 lg:p-6">
              <p className="text-xs font-semibold tracking-[0.6px] text-ink">BRZE AKCIJE</p>
              <div className="mt-3 grid grid-cols-2 gap-2">
                {(
                  [
                    ["faktura", "Faktura"],
                    ["predracun", "Predračun"],
                    ["avansna", "Avansna"],
                    ["otpremnica", "Otpremnica"],
                  ] as const
                ).map(([tip, label]) => (
                  <Link
                    key={tip}
                    href={`/dashboard/fakture/novafakturaforma?tip=${tip}`}
                    className="rounded-xl bg-white/70 px-3 py-2.5 text-sm font-medium text-ink transition hover:bg-white"
                  >
                    + {label}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </section>
      </main>

      <Link
        href="/dashboard/fakture/novafakturaforma?tip=faktura"
        className="fixed bottom-5 right-5 z-30 inline-flex h-14 items-center gap-2 rounded-full bg-brand px-6 text-[15px] font-medium text-white shadow-[0_12px_30px_-8px_rgba(47,91,255,0.6)] sm:hidden"
      >
        + Nova faktura
      </Link>
    </>
  );
}
