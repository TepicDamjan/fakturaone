import QRCode from "qrcode";
import StatusPill from "@/app/components/landing/StatusPill";
import { getSiteUrl } from "@/lib/site";

const STAVKE = [
  { naziv: "Izrada web stranice", iznos: "800,00", pdv: "17%" },
  { naziv: "Hosting (12 mj.)", iznos: "120,00", pdv: "17%" },
  { naziv: "Konsultacije", iznos: "80,00", pdv: "0%" },
];

const SJENA = "shadow-[0_24px_48px_-8px_rgba(14,23,38,0.14),0_2px_6px_rgba(14,23,38,0.06)]";

/** Prikaz proizvoda u hero sekciji: faktura + obavještenja (bez slika, sve u HTML-u). */
export default async function HeroVizual() {
  let qrSvg = "";
  try {
    qrSvg = await QRCode.toString(getSiteUrl(), {
      type: "svg",
      margin: 0,
      color: { dark: "#0E1726", light: "#00000000" },
    });
  } catch {
    qrSvg = "";
  }

  return (
    <div className="relative mx-auto w-full max-w-[600px] pb-14 pt-12 lg:pb-20 lg:pt-14" aria-hidden>
      <div className="absolute inset-y-0 left-10 right-0 rounded-[28px] bg-brand lg:left-24 lg:rounded-[32px]" />
      <div className="absolute right-0 top-0 size-28 rounded-[28px] bg-accent lg:size-44 lg:rounded-[32px]" />

      <div className={`relative mr-12 rounded-[18px] bg-white p-5 sm:mr-28 lg:ml-10 lg:mr-40 lg:rounded-[20px] lg:p-7 ${SJENA}`}>
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-[11px] font-semibold tracking-[0.6px] text-ink-subtle lg:text-xs">FAKTURA</p>
            <p className="font-display text-lg font-semibold tracking-[-0.3px] text-ink lg:text-[22px]">FAK-2027-0142</p>
          </div>
          <StatusPill vrsta="ceka" />
        </div>

        <div className="mt-4 hidden justify-between text-sm sm:flex lg:mt-5">
          <div>
            <p className="text-ink-subtle">Kupac</p>
            <p className="font-medium text-ink">Studio Neretva d.o.o.</p>
          </div>
          <div className="text-right">
            <p className="text-ink-subtle">Rok plaćanja</p>
            <p className="font-medium text-ink">20. jan 2027.</p>
          </div>
        </div>

        <div className="my-4 h-px bg-line lg:my-5" />
        <ul className="space-y-2.5 lg:space-y-3.5">
          {STAVKE.map((s) => (
            <li key={s.naziv} className="flex items-center justify-between gap-3 text-[13px] lg:text-sm">
              <span className="flex items-center gap-2 text-ink">
                {s.naziv}
                <span className="hidden rounded-md bg-paper px-1.5 py-px text-[11px] text-ink-muted sm:inline">PDV {s.pdv}</span>
              </span>
              <span className="font-medium tabular-nums text-ink">{s.iznos} KM</span>
            </li>
          ))}
        </ul>
        <div className="my-4 h-px bg-line lg:my-5" />
        <div className="flex items-center justify-between">
          <span className="text-sm text-ink-muted lg:text-base">Ukupno za uplatu</span>
          <span className="font-display text-xl font-semibold tabular-nums tracking-[-0.3px] text-ink lg:text-[22px]">1.156,40 KM</span>
        </div>
        <div className="mt-4 hidden items-center gap-3 rounded-xl bg-paper p-3 sm:flex lg:mt-5">
          {qrSvg ? (
            <span className="block size-11 shrink-0 [&>svg]:size-full" dangerouslySetInnerHTML={{ __html: qrSvg }} />
          ) : (
            <span className="block size-11 shrink-0 rounded-md bg-ink" />
          )}
          <span>
            <span className="block text-sm font-medium text-ink">Skenirajte i platite</span>
            <span className="block text-xs text-ink-muted">UniCredit · 3389 0022 0000 0142</span>
          </span>
        </div>
      </div>

      <div className={`hero-toast-1 absolute right-2 top-1 flex items-center gap-3 rounded-2xl bg-white py-2.5 pl-3 pr-4 lg:right-4 lg:top-5 lg:py-3 lg:pl-3.5 lg:pr-[18px] ${SJENA}`}>
        <span className="flex size-9 items-center justify-center rounded-[10px] bg-brand-soft text-brand">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
            <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
            <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="1.8" />
          </svg>
        </span>
        <span>
          <span className="block text-sm font-medium text-ink">Klijent je otvorio fakturu</span>
          <span className="block text-xs text-ink-muted">Studio Neretva · prije 4 min</span>
        </span>
      </div>

      <div className={`hero-toast-2 absolute bottom-2 right-6 flex items-center gap-3 rounded-2xl bg-ink py-3 pl-3 pr-4 lg:bottom-6 lg:right-14 lg:py-3.5 lg:pl-3.5 lg:pr-5 ${SJENA}`}>
        <span className="flex size-9 items-center justify-center rounded-[10px] bg-accent text-ink">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
            <path d="M5 12.5l4.5 4.5L19 7.5" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
        <span>
          <span className="block text-sm font-medium text-white">Uplata evidentirana</span>
          <span className="block text-xs text-accent">+1.156,40 KM · faktura zatvorena</span>
        </span>
      </div>
    </div>
  );
}
