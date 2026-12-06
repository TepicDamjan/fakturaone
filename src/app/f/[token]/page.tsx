import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { NOINDEX_ROBOTS, SITE_NAME } from "@/lib/site";
import {
  ucitajJavniDokument,
  zabiljeziPregledJavnogLinka,
} from "@/lib/javniLink/javniDokument.server";
import { izracunajDokumentIznose } from "@/lib/dokument/dokumentModel";
import { formatDokumentDatum, formatIznosValuta } from "@/lib/dokument/format";
import { generatePaymentQrDataUrl } from "@/lib/pdf/paymentQr";
import { metaZaTip } from "@/lib/tipDokumenta";
import { createClient } from "@/utils/supabase/server";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ token: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { token } = await params;
  const dok = await ucitajJavniDokument(token).catch(() => null);
  const naslov = dok
    ? `${metaZaTip(dok.model.tipDokumenta).naziv} ${dok.model.broj} — ${dok.model.izdavac.naziv}`
    : `Dokument — ${SITE_NAME}`;
  return { title: naslov, robots: NOINDEX_ROBOTS };
}

export default async function JavniDokumentPage({ params }: Props) {
  const { token } = await params;
  const dok = await ucitajJavniDokument(token).catch(() => null);
  if (!dok) notFound();

  // Ne brojimo preglede vlasnika (kad sam provjerava link).
  let jeVlasnik = false;
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (user) {
      const { data } = await supabase
        .from("fakture")
        .select("id")
        .eq("id", dok.fakturaId)
        .maybeSingle();
      jeVlasnik = Boolean(data);
    }
  } catch {
    jeVlasnik = false;
  }
  if (!jeVlasnik) await zabiljeziPregledJavnogLinka(token);

  const { model } = dok;
  const tipMeta = metaZaTip(model.tipDokumenta);
  const { osnovica, pdvIznos, ukupno, poStopi } = izracunajDokumentIznose(model);
  const jeFaktura = model.tipDokumenta === "faktura";
  const jeOtpremnica = model.tipDokumenta === "otpremnica";
  const qr = jeFaktura && dok.preostalo > 0 ? await generatePaymentQrDataUrl(model) : null;
  const v = (n: number) => formatIznosValuta(n, model.valuta);

  return (
    <div className="min-h-screen bg-fsiva py-6 sm:py-10 px-4">
      <div className="max-w-3xl mx-auto space-y-4">
        {jeFaktura ? (
          <div
            className={`rounded-xl px-5 py-4 flex flex-wrap items-center gap-3 justify-between ring-1 ${
              dok.status === "placeno"
                ? "bg-emerald-50 ring-emerald-100 text-emerald-900"
                : dok.status === "kasni"
                  ? "bg-red-50 ring-red-100 text-red-900"
                  : "bg-white ring-gray-100 text-fcrna"
            }`}
          >
            <div>
              <p className="text-sm font-semibold">
                {dok.status === "placeno"
                  ? "Faktura je plaćena. Hvala!"
                  : dok.status === "kasni"
                    ? "Rok za plaćanje je istekao"
                    : `Rok plaćanja: ${formatDokumentDatum(model.datumPlacanja)}`}
              </p>
              {dok.status !== "placeno" ? (
                <p className="text-sm opacity-80">
                  Za uplatu: <strong className="tabular-nums">{v(dok.preostalo)}</strong>
                  {dok.placeno > 0 ? ` (već uplaćeno ${v(dok.placeno)})` : null}
                </p>
              ) : null}
            </div>
            <a
              href={`/f/${token}/pdf`}
              className="rounded-lg bg-fplava px-4 py-2.5 text-sm font-semibold text-white hover:opacity-95"
            >
              Preuzmi PDF
            </a>
          </div>
        ) : (
          <div className="flex justify-end">
            <a
              href={`/f/${token}/pdf`}
              className="rounded-lg bg-fplava px-4 py-2.5 text-sm font-semibold text-white hover:opacity-95"
            >
              Preuzmi PDF
            </a>
          </div>
        )}

        <article className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 sm:p-10">
          <header className="flex flex-col sm:flex-row sm:justify-between gap-6 border-b border-gray-100 pb-6">
            <div className="flex items-center gap-4">
              {model.izdavac.logoUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={model.izdavac.logoUrl}
                  alt={`Logo ${model.izdavac.naziv}`}
                  className="w-16 h-16 rounded-xl object-contain border border-gray-100"
                />
              ) : null}
              <div>
                <p className="text-lg font-bold text-fcrna">{model.izdavac.naziv}</p>
                {model.izdavac.adresa && model.izdavac.adresa !== "—" ? (
                  <p className="text-sm text-[#64748B] whitespace-pre-wrap">{model.izdavac.adresa}</p>
                ) : null}
                {model.izdavac.pib ? (
                  <p className="text-sm text-[#64748B]">JIB/PIB: {model.izdavac.pib}</p>
                ) : null}
              </div>
            </div>
            <div className="sm:text-right">
              <p className="text-2xl font-bold text-gray-300 uppercase tracking-tight">
                {tipMeta.naziv}
              </p>
              <p className="font-semibold text-fcrna">#{model.broj}</p>
              <p className="text-sm text-[#64748B]">
                Datum: {formatDokumentDatum(model.datumIzdavanja)}
              </p>
              {model.datumPlacanja ? (
                <p className="text-sm text-[#64748B]">
                  {tipMeta.rokLabel}: {formatDokumentDatum(model.datumPlacanja)}
                </p>
              ) : null}
            </div>
          </header>

          {model.primalac ? (
            <section className="py-6 border-b border-gray-100">
              <p className="text-xs font-bold text-[#94A3B8] uppercase tracking-wider mb-2">
                Primalac
              </p>
              <p className="font-semibold text-fcrna">{model.primalac.naziv}</p>
              {model.primalac.adresa ? (
                <p className="text-sm text-[#64748B]">{model.primalac.adresa}</p>
              ) : null}
              {model.primalac.pib ? (
                <p className="text-sm text-[#64748B]">JIB/PIB: {model.primalac.pib}</p>
              ) : null}
            </section>
          ) : null}

          <div className="py-6 overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs uppercase tracking-wider text-[#94A3B8]">
                  <th className="pb-2 font-semibold">Opis</th>
                  <th className="pb-2 font-semibold text-right">Kol.</th>
                  {!jeOtpremnica ? (
                    <>
                      <th className="pb-2 font-semibold text-right">Cijena</th>
                      <th className="pb-2 font-semibold text-right">PDV</th>
                      <th className="pb-2 font-semibold text-right">Iznos</th>
                    </>
                  ) : null}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {model.stavke.map((s, i) => (
                  <tr key={i}>
                    <td className="py-2.5 pr-3">
                      <p className="text-fcrna font-medium">{s.naziv}</p>
                      {s.opis ? <p className="text-xs text-[#64748B]">{s.opis}</p> : null}
                    </td>
                    <td className="py-2.5 text-right tabular-nums whitespace-nowrap">
                      {s.kolicina} {s.jedinica}
                    </td>
                    {!jeOtpremnica ? (
                      <>
                        <td className="py-2.5 text-right tabular-nums">{v(s.cena)}</td>
                        <td className="py-2.5 text-right tabular-nums">{s.pdvProcenat}%</td>
                        <td className="py-2.5 text-right tabular-nums font-medium">
                          {v(s.kolicina * s.cena)}
                        </td>
                      </>
                    ) : null}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {!jeOtpremnica ? (
          <section className="flex flex-col sm:flex-row gap-6 sm:justify-between border-t border-gray-100 pt-6">
            <div className="text-sm space-y-1">
              {model.bankovniRacun && jeFaktura ? (
                <>
                  <p className="text-xs font-bold text-[#94A3B8] uppercase tracking-wider mb-2">
                    Detalji plaćanja
                  </p>
                  <p className="text-fcrna">{model.bankovniRacun.naziv_banke}</p>
                  <p className="text-[#64748B]">
                    Račun: <span className="tabular-nums">{model.bankovniRacun.broj_racuna}</span>
                  </p>
                  <p className="text-[#64748B]">
                    Primalac: {model.bankovniRacun.na_ime?.trim() || model.izdavac.naziv}
                  </p>
                  <p className="text-[#64748B]">Poziv na broj: {model.broj}</p>
                </>
              ) : null}
              {qr ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={qr} alt="QR kod za plaćanje" className="mt-3 w-32 h-32" />
              ) : null}
            </div>
            <dl className="text-sm min-w-[16rem] space-y-1.5">
              <div className="flex justify-between gap-6">
                <dt className="text-[#64748B]">Osnovica</dt>
                <dd className="tabular-nums">{v(osnovica)}</dd>
              </div>
              {poStopi.length > 1 ? (
                poStopi.map((p) => (
                  <div key={p.stopa} className="flex justify-between gap-6">
                    <dt className="text-[#64748B]">PDV {p.stopa}%</dt>
                    <dd className="tabular-nums">{v(p.pdvIznos)}</dd>
                  </div>
                ))
              ) : (
                <div className="flex justify-between gap-6">
                  <dt className="text-[#64748B]">PDV</dt>
                  <dd className="tabular-nums">{v(pdvIznos)}</dd>
                </div>
              )}
              {model.popust > 0 ? (
                <div className="flex justify-between gap-6">
                  <dt className="text-[#64748B]">Popust</dt>
                  <dd className="tabular-nums">−{v(model.popust)}</dd>
                </div>
              ) : null}
              <div className="flex justify-between gap-6 border-t border-gray-100 pt-2 text-base font-bold text-fcrna">
                <dt>{tipMeta.totalLabel}</dt>
                <dd className="tabular-nums text-fplava">{v(ukupno)}</dd>
              </div>
            </dl>
          </section>
          ) : null}

          {model.pdvOslobodjenjeNapomena ? (
            <p className="mt-6 text-xs text-[#64748B]">{model.pdvOslobodjenjeNapomena}</p>
          ) : null}
          {model.napomene ? (
            <p className="mt-4 text-sm text-[#64748B] whitespace-pre-wrap">{model.napomene}</p>
          ) : null}
        </article>

        <p className="text-center text-xs text-[#94A3B8]">
          Dokument izdat putem {SITE_NAME}
        </p>
      </div>
    </div>
  );
}
