"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState, useTransition } from "react";
import DokumentPdfEmailAkcije from "@/app/components/DokumentPdfEmailAkcije";
import {
  type FakturaSaStavkama,
  type FakturaStatus,
} from "@/lib/fakture";
import {
  konvertujPredracunUFakturu,
  evidentirajPlacanje,
  stornirajFakturu,
  ucitajFakturuSaStavkama,
} from "@/app/dashboard/fakture/actions";
import {
  FakturaDetaljiPlacanja,
  FakturaIzdavalacKolona,
  FakturaLogoZaglavlje,
} from "@/app/components/FakturaFirmaNaFakturi";
import EvidentirajPlacanjeModal from "@/app/components/EvidentirajPlacanjeModal";
import UplateFakture from "@/app/components/UplateFakture";
import JavniLinkKartica from "@/app/components/JavniLinkKartica";
import { formatKlijentAdresa } from "@/lib/klijenti";
import { usePodesavanjaFirme } from "@/lib/usePodesavanjaFirme";
import { metaZaTip, parseTipDokumenta } from "@/lib/tipDokumenta";
import { useToast } from "@/app/components/toast/ToastContext";
import {
  formatDatumDugi,
  formatDatumKratki,
  formatIznos,
  formatIznosValuta,
  izracunajIznoseDokumenta,
  zaokruziNovac,
} from "@/lib/dokument/format";

const STATUS_LABELS: Record<FakturaStatus, string> = {
  placeno: "Plaćeno",
  na_cekanju: "Na čekanju",
  kasni: "Kasni",
  nacrt: "Nacrt",
};

const STATUS_BADGE: Record<FakturaStatus, string> = {
  placeno: "bg-emerald-50 text-emerald-800 ring-emerald-100",
  na_cekanju: "bg-orange-50 text-orange-800 ring-orange-100",
  kasni: "bg-red-50 text-red-800 ring-red-100",
  nacrt: "bg-paper text-ink-muted ring-line",
};

type Props = {
  fakturaId: string;
  initial: FakturaSaStavkama;
};

export default function PregledDokumentaClient({
  fakturaId,
  initial,
}: Props) {
  const id = fakturaId;
  const router = useRouter();
  const { prikaziToast } = useToast();
  const [isPending, startTransition] = useTransition();
  const [placanjeModal, setPlacanjeModal] = useState(false);
  const [uplateVerzija, setUplateVerzija] = useState(0);

  const [payload, setPayload] = useState<FakturaSaStavkama>(initial);
  const { izdavac, bankovniRacun, valuta } = usePodesavanjaFirme();
  const valutaPrikaz = valuta === "BAM" ? "KM" : valuta;

  useEffect(() => {
    setPayload(initial);
  }, [fakturaId, initial]);

  const f = payload.faktura;
  const brojFakture = f?.broj?.trim() || "—";
  const tipDokumenta = parseTipDokumenta(f?.tip_dokumenta);
  const tipMeta = metaZaTip(tipDokumenta);
  const jePredracun = tipDokumenta === "predracun";
  const mozeStorno = tipDokumenta === "faktura" && f?.status !== "nacrt";

  const handleStorno = () => {
    if (
      !window.confirm(
        `Kreirati kreditnu notu (storno) za fakturu #${brojFakture}? Originalna faktura ostaje sačuvana.`
      )
    ) {
      return;
    }
    startTransition(async () => {
      const res = await stornirajFakturu(id);
      if (!res.ok) {
        prikaziToast({ tip: "greska", poruka: res.error });
        return;
      }
      prikaziToast({ tip: "uspeh", poruka: "Kreditna nota je kreirana." });
      router.push(`/dashboard/fakture/${res.id}/pregled`);
    });
  };

  const pdvProcenat = f ? Number(f.pdv_procenat) : 17;
  const popust = f ? Number(f.popust) : 0;
  const { osnovica, pdvIznos, ukupno } = useMemo(() => {
    return izracunajIznoseDokumenta(
      (payload.stavke ?? []).map((s) => ({
        kolicina: Number(s.kolicina),
        cena: Number(s.cena),
        pdvProcenat: s.pdv_procenat,
      })),
      pdvProcenat,
      popust
    );
  }, [payload, pdvProcenat, popust]);
  const placenoIznos = f ? zaokruziNovac(Number(f.placeno_iznos ?? 0)) : 0;
  const preostalo = zaokruziNovac(Math.max(0, ukupno - placenoIznos));
  const mozeUplata =
    tipDokumenta === "faktura" &&
    f != null &&
    f.status !== "nacrt" &&
    f.status !== "placeno" &&
    preostalo > 0.001;

  const primalac = payload.klijent ?? null;

  const reload = () => {
    ucitajFakturuSaStavkama(id)
      .then((next) => {
        if (next) setPayload(next);
      })
      .catch(() => {
        prikaziToast({
          tip: "greska",
          poruka: "Nije moguće osvježiti dokument.",
        });
      });
  };

  const handleIzdajFakturu = () => {
    if (
      !window.confirm(
        `Kreirati nacrt fakture od predračuna #${brojFakture}? Stavke i klijent će biti kopirani.`
      )
    ) {
      return;
    }
    startTransition(async () => {
      const res = await konvertujPredracunUFakturu(id);
      if (!res.ok) {
        prikaziToast({ tip: "greska", poruka: res.error });
        return;
      }
      prikaziToast({
        tip: "uspeh",
        poruka: res.vecPostojala
          ? "Faktura od ovog predračuna već postoji."
          : "Nacrt fakture je kreiran.",
      });
      router.push(`/dashboard/fakture/${res.id}/pregled`);
    });
  };

  const stavke = payload.stavke;
  const izvor = payload.izvor;

  const statusLabel =
    tipDokumenta === "faktura" &&
    placenoIznos > 0 &&
    f.status !== "placeno"
      ? "Djelimično"
      : STATUS_LABELS[f.status];

  const statusClass =
    tipDokumenta === "faktura" &&
    placenoIznos > 0 &&
    f.status !== "placeno"
      ? "bg-sky-50 text-sky-800 ring-sky-100"
      : STATUS_BADGE[f.status];

  return (
    <div className="min-h-screen bg-paper pb-16 print:bg-white print:pb-0">
      <header className="print:hidden sm:sticky sm:top-0 z-10 border-b border-line bg-white/95 backdrop-blur-sm">
        <div className="max-w-5xl mx-auto px-4 sm:px-6">
          {/* Red 1: navigacija + identitet */}
          <div className="flex items-center gap-3 py-3 border-b border-paper">
            <Link
              href="/dashboard/fakture"
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-ink-muted hover:bg-paper hover:text-fcrna transition-colors"
              aria-label="Nazad na listu dokumenata"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden>
                <path
                  d="M19 12H5M12 19l-7-7 7-7"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </Link>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <h1 className="min-w-0 font-display text-xl sm:text-xl font-semibold leading-tight text-ink tracking-tight">
                  {tipMeta.naziv}{" "}
                  <span className="block break-all text-base font-medium text-ink-muted sm:inline sm:text-xl">#{brojFakture}</span>
                </h1>
                <span
                  className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset ${statusClass}`}
                >
                  {statusLabel}
                </span>
              </div>
              <p className="mt-1 text-xs sm:text-sm text-ink-muted sm:truncate">
                Izdato {formatDatumKratki(f.datum_izdavanja)}
                <span className="mx-1.5 text-line">·</span>
                {tipMeta.rokLabel} {formatDatumKratki(f.datum_placanja)}
                {izvor ? (
                  <>
                    <span className="mx-1.5 text-line">·</span>
                    {tipDokumenta === "kreditna_nota"
                      ? "Storno "
                      : "Od predračuna "}
                    <Link
                      href={`/dashboard/fakture/${izvor.id}/pregled`}
                      className="font-medium text-fplava hover:underline"
                    >
                      #{izvor.broj}
                    </Link>
                  </>
                ) : null}
              </p>
            </div>
          </div>

          {/* Red 2: akcije — primarne desno, kontekstualne lijevo */}
          <div className="flex flex-col gap-3 py-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-2">
              {f?.status === "nacrt" ? (
              <Link
                href={`/dashboard/fakture/novafakturaforma?id=${id}`}
                className="inline-flex items-center rounded-lg px-3 py-2 text-sm font-medium text-ink-muted hover:bg-paper hover:text-fcrna transition-colors"
              >
                Izmijeni
              </Link>
              ) : null}
              {mozeUplata ? (
                <button
                  type="button"
                  onClick={() => setPlacanjeModal(true)}
                  className="inline-flex items-center gap-1.5 rounded-full bg-paid px-4 py-2 text-sm font-semibold text-white hover:opacity-90 transition-opacity"
                >
                  Evidentiraj uplatu
                  {preostalo > 0 ? (
                    <span className="hidden sm:inline font-normal opacity-90">
                      · {formatIznosValuta(preostalo, valutaPrikaz)}
                    </span>
                  ) : null}
                </button>
              ) : null}
              {jePredracun ? (
                <button
                  type="button"
                  disabled={isPending}
                  onClick={handleIzdajFakturu}
                  className="inline-flex items-center rounded-full bg-fplava px-3 py-2 text-sm font-semibold text-white hover:opacity-95 transition-opacity disabled:opacity-50"
                >
                  {isPending ? "Kreiranje…" : "Izdaj fakturu"}
                </button>
              ) : null}
              {mozeStorno ? (
                <button
                  type="button"
                  disabled={isPending}
                  onClick={handleStorno}
                  className="inline-flex items-center rounded-lg px-3 py-2 text-sm font-medium text-rose-700 hover:bg-rose-50 transition-colors disabled:opacity-50"
                >
                  Storniraj
                </button>
              ) : null}
            </div>

            <DokumentPdfEmailAkcije
              fakturaId={id}
              broj={brojFakture}
              tipDokumenta={tipDokumenta}
              primalacEmail={primalac?.email}
              showPrint
              onPrint={() => window.print()}
              primaryClassName="inline-flex items-center gap-2 rounded-full bg-fplava px-3.5 py-2 text-sm font-semibold text-white hover:opacity-95 transition-opacity disabled:opacity-50"
              secondaryClassName="inline-flex items-center gap-2 rounded-full border border-line bg-white px-3.5 py-2 text-sm font-medium text-fcrna hover:bg-paper transition-colors disabled:opacity-40"
            />
          </div>
        </div>
      </header>

      <EvidentirajPlacanjeModal
        open={placanjeModal}
        onClose={() => setPlacanjeModal(false)}
        brojDokumenta={brojFakture}
        ukupno={ukupno}
        placenoIznos={placenoIznos}
        onConfirm={async (uplata, detalji) => {
          const res = await evidentirajPlacanje(id, uplata, detalji);
          if (!res.ok) return res;
          prikaziToast({
            tip: "uspeh",
            poruka:
              res.preostalo <= 0.001
                ? "Faktura je u potpunosti plaćena."
                : `Uplata evidentirana. Preostalo: ${res.preostalo.toFixed(2)}.`,
          });
          reload();
          setUplateVerzija((v) => v + 1);
          return { ok: true as const };
        }}
      />

      <main className="max-w-4xl mx-auto px-3 sm:px-6 mt-4 sm:mt-8 print:mt-0 print:max-w-none print:px-8">
        {tipDokumenta !== "otpremnica" ? (
          <section className="mb-4 rounded-3xl bg-ink p-5 text-white sm:hidden print:hidden" aria-label="Sažetak dokumenta">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-accent">{tipMeta.totalLabel}</p>
            <p className="mt-2 font-display text-[34px] font-semibold leading-none tracking-[-0.5px] tabular-nums">
              {formatIznosValuta(ukupno, valutaPrikaz)}
            </p>
            <dl className="mt-5 grid grid-cols-2 gap-x-4 gap-y-3 border-t border-white/10 pt-4 text-sm">
              <div className="min-w-0">
                <dt className="text-xs text-white/50">Klijent</dt>
                <dd className="mt-0.5 truncate font-medium">{primalac?.naziv ?? "Nije povezan"}</dd>
              </div>
              <div className="min-w-0">
                <dt className="text-xs text-white/50">{tipMeta.rokLabel}</dt>
                <dd className="mt-0.5 font-medium">{formatDatumKratki(f.datum_placanja)}</dd>
              </div>
              {tipDokumenta === "faktura" && placenoIznos > 0 ? (
                <>
                  <div>
                    <dt className="text-xs text-white/50">Plaćeno</dt>
                    <dd className="mt-0.5 font-medium tabular-nums text-accent">{formatIznosValuta(placenoIznos, valutaPrikaz)}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-white/50">Preostalo</dt>
                    <dd className="mt-0.5 font-medium tabular-nums">{formatIznosValuta(preostalo, valutaPrikaz)}</dd>
                  </div>
                </>
              ) : null}
            </dl>
          </section>
        ) : null}
        <article className="bg-white rounded-3xl border border-line overflow-hidden print:shadow-none print:border-0">
          <div className="p-5 sm:p-10 print:p-6">
            <FakturaLogoZaglavlje
              izdavac={izdavac}
              brojFakture={brojFakture}
              datumTekst={formatDatumDugi(f.datum_izdavanja)}
              naslov={tipMeta.naziv}
            />

            <div className="grid sm:grid-cols-2 gap-6 py-6 sm:gap-8 sm:py-8">
              <FakturaIzdavalacKolona izdavac={izdavac} />
              <div>
                <p className="text-xs font-bold text-ink-subtle uppercase tracking-wider mb-2">
                  Primalac
                </p>
                {primalac ? (
                  <>
                    <p className="font-semibold text-fcrna">{primalac.naziv}</p>
                    {formatKlijentAdresa(primalac) ? (
                      <p className="text-sm text-ink-muted mt-1">
                        {formatKlijentAdresa(primalac)}
                      </p>
                    ) : null}
                    {primalac.email ? (
                      <p className="text-sm text-fplava mt-2">{primalac.email}</p>
                    ) : null}
                  </>
                ) : (
                  <p className="text-sm text-ink-subtle italic">Klijent nije povezan</p>
                )}
              </div>
            </div>

            {f.referenca?.trim() ? (
              <p className="text-sm text-ink-muted mb-4">
                Referenca:{" "}
                <span className="text-fcrna font-medium">{f.referenca}</span>
              </p>
            ) : null}

            <div className="border border-line rounded-2xl overflow-hidden">
              <div className="bg-fsiva px-4 py-2.5 text-xs font-bold uppercase tracking-wide text-ink-muted sm:hidden">
                Stavke ({stavke.length})
              </div>
              {tipDokumenta === "otpremnica" ? (
                <div className="hidden sm:grid grid-cols-12 gap-2 bg-fsiva px-4 py-3 text-xs font-bold text-ink-muted uppercase tracking-wide">
                  <div className="col-span-8">Opis robe / materijala</div>
                  <div className="col-span-2 text-center">Jedinica</div>
                  <div className="col-span-2 text-right">Količina</div>
                </div>
              ) : (
                <div className="hidden sm:grid grid-cols-12 gap-2 bg-fsiva px-4 py-3 text-xs font-bold text-ink-muted uppercase tracking-wide">
                  <div className="col-span-5">Opis</div>
                  <div className="col-span-2 text-center">Količina</div>
                  <div className="col-span-3 text-center">Jedinična cena</div>
                  <div className="col-span-2 text-right">Ukupno</div>
                </div>
              )}
              {stavke.map((row) => {
                const kolicina = Number(row.kolicina);
                const cena = Number(row.cena);
                if (tipDokumenta === "otpremnica") {
                  return (
                    <div key={row.id} className="border-t border-line first:border-t-0 sm:first:border-t">
                    <div className="flex items-start justify-between gap-3 px-4 py-3.5 text-sm sm:hidden">
                      <div className="min-w-0">
                        <p className="font-medium text-ink">{row.naziv || "—"}</p>
                        {row.opis ? <p className="mt-0.5 text-xs text-ink-muted">{row.opis}</p> : null}
                      </div>
                      <p className="shrink-0 font-semibold tabular-nums text-ink">
                        {kolicina} <span className="font-normal text-ink-muted">{row.jedinica || "kom"}</span>
                      </p>
                    </div>
                    <div
                      className="hidden sm:grid grid-cols-12 gap-2 px-4 py-4 text-sm items-center"
                    >
                      <div className="col-span-8">
                        <p className="font-medium text-fcrna">
                          {row.naziv || "—"}
                        </p>
                        {row.opis ? (
                          <p className="text-ink-muted text-xs mt-0.5">
                            {row.opis}
                          </p>
                        ) : null}
                      </div>
                      <div className="col-span-2 text-center">
                        <span className="inline-flex items-center rounded-md bg-brand-soft text-brand-strong border border-brand/30 px-2 py-0.5 text-xs font-semibold">
                          {row.jedinica || "kom"}
                        </span>
                      </div>
                      <div className="col-span-2 text-right font-bold tabular-nums text-fcrna">
                        {kolicina}
                      </div>
                    </div>
                    </div>
                  );
                }
                return (
                  <div key={row.id} className="border-t border-line first:border-t-0 sm:first:border-t">
                  <div className="flex items-start justify-between gap-3 px-4 py-3.5 text-sm sm:hidden">
                    <div className="min-w-0">
                      <p className="font-medium text-ink">{row.naziv || "—"}</p>
                      {row.opis ? <p className="mt-0.5 text-xs text-ink-muted">{row.opis}</p> : null}
                      <p className="mt-1.5 text-xs tabular-nums text-ink-subtle">
                        {kolicina} × {formatIznos(cena)}
                      </p>
                    </div>
                    <p className="shrink-0 whitespace-nowrap font-semibold tabular-nums text-ink">
                      {formatIznos(kolicina * cena)}
                    </p>
                  </div>
                  <div
                    className="hidden sm:grid grid-cols-12 gap-2 px-4 py-4 text-sm"
                  >
                    <div className="col-span-5">
                      <p className="font-medium text-fcrna">{row.naziv || "—"}</p>
                      {row.opis ? (
                        <p className="text-ink-muted text-xs mt-0.5">{row.opis}</p>
                      ) : null}
                    </div>
                    <div className="col-span-2 text-center tabular-nums text-fcrna">
                      {kolicina}
                    </div>
                    <div className="col-span-3 text-center tabular-nums text-fcrna">
                      {formatIznos(cena)}
                    </div>
                    <div className="col-span-2 text-right font-semibold tabular-nums text-fcrna">
                      {formatIznos(kolicina * cena)}
                    </div>
                  </div>
                  </div>
                );
              })}
            </div>

            {tipDokumenta !== "otpremnica" ? (
              <div className="flex justify-end mt-6 sm:mt-8">
                <div className="w-full sm:max-w-xs space-y-2 text-sm">
                  <div className="flex justify-between gap-4">
                    <span className="text-ink-muted">Međuzbir</span>
                    <span className="tabular-nums font-medium text-fcrna">
                      {formatIznosValuta(osnovica, valutaPrikaz)}
                    </span>
                  </div>
                  <div className="flex justify-between gap-4">
                    <span className="text-ink-muted">PDV ({pdvProcenat}%)</span>
                    <span className="tabular-nums font-medium text-fcrna">
                      {formatIznosValuta(pdvIznos, valutaPrikaz)}
                    </span>
                  </div>
                  {popust > 0 ? (
                  <div className="flex justify-between gap-4">
                    <span className="text-ink-muted">Popust</span>
                    <span className="tabular-nums font-medium text-fcrna">
                      -{formatIznosValuta(popust, valutaPrikaz)}
                    </span>
                  </div>
                  ) : null}
                  <div className="flex justify-between gap-4 items-end pt-3 border-t border-line">
                    <span className="text-fcrna font-semibold">
                      {tipMeta.totalLabel}
                    </span>
                    <span className="whitespace-nowrap font-display text-xl sm:text-2xl font-semibold text-brand tabular-nums">
                      {formatIznosValuta(ukupno, valutaPrikaz)}
                    </span>
                  </div>
                  {tipDokumenta === "faktura" && placenoIznos > 0 ? (
                    <>
                      <div className="flex justify-between gap-4 pt-2">
                        <span className="text-ink-muted">Plaćeno</span>
                        <span className="tabular-nums font-medium text-emerald-700">
                          {formatIznosValuta(placenoIznos, valutaPrikaz)}
                        </span>
                      </div>
                      <div className="flex justify-between gap-4">
                        <span className="text-ink-muted">Preostalo</span>
                        <span className="tabular-nums font-semibold text-fcrna">
                          {formatIznosValuta(preostalo, valutaPrikaz)}
                        </span>
                      </div>
                    </>
                  ) : null}
                </div>
              </div>
            ) : null}

            <div className="mt-8 pt-6 sm:mt-10 sm:pt-8 border-t border-line grid sm:grid-cols-2 gap-6 sm:gap-8 text-sm">
              {tipDokumenta === "otpremnica" ? (
                <div>
                  <p className="text-xs font-bold text-ink-subtle uppercase tracking-wider mb-2">
                    Detalji isporuke
                  </p>
                  <div className="space-y-1 text-ink-muted">
                    {f.nacin_transporta ? (
                      <p>
                        <span className="text-fcrna font-medium">Transport:</span>{" "}
                        {f.nacin_transporta}
                      </p>
                    ) : null}
                    {f.registracija_vozila ? (
                      <p>
                        <span className="text-fcrna font-medium">Vozilo:</span>{" "}
                        {f.registracija_vozila}
                      </p>
                    ) : null}
                    {f.vozac ? (
                      <p>
                        <span className="text-fcrna font-medium">Vozač:</span>{" "}
                        {f.vozac}
                      </p>
                    ) : null}
                    {f.adresa_dostave ? (
                      <p className="whitespace-pre-wrap pt-1">
                        <span className="text-fcrna font-medium">Adresa dostave:</span>
                        <br />
                        {f.adresa_dostave}
                      </p>
                    ) : null}
                    {!f.nacin_transporta &&
                    !f.registracija_vozila &&
                    !f.vozac &&
                    !f.adresa_dostave ? (
                      <p className="italic">Podaci o isporuci nisu uneti.</p>
                    ) : null}
                  </div>
                </div>
              ) : (
                <FakturaDetaljiPlacanja
                  izdavac={izdavac}
                  bankovniRacun={bankovniRacun}
                  pozivNaBroj={brojFakture}
                />
              )}
              <div>
                <p className="text-xs font-bold text-ink-subtle uppercase tracking-wider mb-2">
                  Napomena
                </p>
                <p className="text-ink-muted leading-relaxed whitespace-pre-wrap">
                  {f.napomene?.trim() || tipMeta.defaultNapomena}
                </p>
              </div>
            </div>

            {tipDokumenta === "otpremnica" ? (
              <div className="mt-10 pt-8 border-t border-line grid sm:grid-cols-2 gap-12 text-sm">
                <div>
                  <p className="text-xs font-bold text-ink-subtle uppercase tracking-wider mb-8">
                    Pošiljalac
                  </p>
                  <div className="border-t-2 border-dashed border-line pt-2 text-ink-muted text-xs">
                    Potpis odgovornog lica
                  </div>
                </div>
                <div>
                  <p className="text-xs font-bold text-ink-subtle uppercase tracking-wider mb-8">
                    Primalac
                  </p>
                  <div className="border-t-2 border-dashed border-line pt-2 text-ink-muted text-xs">
                    Potpis primaoca robe
                  </div>
                </div>
              </div>
            ) : null}
          </div>

          <p className="text-center text-xs text-ink-subtle py-4 bg-fsiva border-t border-line print:bg-transparent">
            Generisano pomoću {izdavac.naziv}
          </p>
        </article>
        {f && f.status !== "nacrt" ? <JavniLinkKartica fakturaId={id} /> : null}
        {tipDokumenta === "faktura" && f?.status !== "nacrt" ? (
          <UplateFakture
            fakturaId={id}
            valuta={valuta}
            osvjezi={uplateVerzija}
            onPromjena={reload}
          />
        ) : null}
      </main>
    </div>
  );
}
