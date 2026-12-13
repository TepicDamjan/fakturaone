import Link from "next/link";
import type { BankovniRacunRow, IzdavalacPrikaz } from "@/lib/firma";

export function FakturaLogoZaglavlje({
  izdavac,
  brojFakture,
  datumTekst,
  naslov = "Faktura",
}: {
  izdavac: IzdavalacPrikaz;
  brojFakture: string;
  datumTekst: string;
  naslov?: string;
}) {
  return (
    <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-5 border-b border-line pb-6 sm:gap-8 sm:pb-8">
      <div className="flex gap-4 items-center">
        {izdavac.logoUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={izdavac.logoUrl}
            alt={`Logo ${izdavac.naziv}`}
            className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl object-contain bg-white border border-line shrink-0"
          />
        ) : (
          <div className="w-14 h-14 rounded-xl bg-fplava flex items-center justify-center shrink-0 shadow-md">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" aria-hidden>
              <path
                d="M12 2L4 7v10l8 5 8-5V7l-8-5z"
                stroke="white"
                strokeWidth="2"
                strokeLinejoin="round"
              />
            </svg>
          </div>
        )}
        <div>
          <p className="text-lg font-bold text-fcrna">{izdavac.naziv}</p>
          <p className="text-sm text-ink-muted">{izdavac.tagline}</p>
        </div>
      </div>
      <div className="text-left sm:text-right">
        <p className="font-display text-2xl sm:text-4xl font-bold text-line tracking-tight uppercase">
          {naslov}
        </p>
        <p className="text-fcrna font-semibold mt-1">#{brojFakture}</p>
        <p className="text-sm text-ink-muted mt-1">{datumTekst}</p>
      </div>
    </div>
  );
}

export function FakturaIzdavalacKolona({ izdavac }: { izdavac: IzdavalacPrikaz }) {
  return (
    <div>
      <p className="text-xs font-bold text-ink-subtle uppercase tracking-wider mb-2">
        Izdavalac
      </p>
      <p className="font-semibold text-fcrna">{izdavac.naziv}</p>
      {izdavac.adresa && izdavac.adresa !== "—" ? (
        <p className="text-sm text-ink-muted mt-1 whitespace-pre-wrap">{izdavac.adresa}</p>
      ) : null}
      {izdavac.pib ? <p className="text-sm text-ink-muted mt-1">PIB: {izdavac.pib}</p> : null}
      {izdavac.maticniBroj ? (
        <p className="text-sm text-ink-muted">Matični broj: {izdavac.maticniBroj}</p>
      ) : null}
      {izdavac.telefon ? <p className="text-sm text-ink-muted">{izdavac.telefon}</p> : null}
      {izdavac.email ? <p className="text-sm text-fplava mt-2">{izdavac.email}</p> : null}
    </div>
  );
}

export function FakturaDetaljiPlacanja({
  izdavac,
  bankovniRacun,
  pozivNaBroj,
}: {
  izdavac: IzdavalacPrikaz;
  bankovniRacun: BankovniRacunRow | null;
  pozivNaBroj: string;
}) {
  return (
    <div>
      <p className="text-xs font-bold text-ink-subtle uppercase tracking-wider mb-2">
        Detalji plaćanja
      </p>
      {bankovniRacun ? (
        <>
          <p className="text-fcrna">Banka: {bankovniRacun.naziv_banke}</p>
          <p className="text-ink-muted mt-1">
            Na ime: {bankovniRacun.na_ime?.trim() || izdavac.naziv}
          </p>
          <p className="text-ink-muted">Broj računa: {bankovniRacun.broj_racuna}</p>
          {bankovniRacun.swift ? (
            <p className="text-ink-muted">SWIFT: {bankovniRacun.swift}</p>
          ) : null}
        </>
      ) : (
        <>
          <p className="text-fcrna">Banka: —</p>
          <p className="text-ink-muted mt-1">
            Dodajte račun u{" "}
            <Link href="/dashboard/podesavanja" className="text-fplava hover:underline">
              podešavanjima firme
            </Link>
            .
          </p>
        </>
      )}
      <p className="text-ink-muted">Poziv na broj: {pozivNaBroj}</p>
    </div>
  );
}
