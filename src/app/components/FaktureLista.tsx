"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  type BrojPoStatusu,
  type FakturaListItem,
  type FakturaStatus,
  initialsFromName,
} from "@/lib/fakture";
import DokumentStatus, { statusDokumenta } from "@/app/components/DokumentStatus";
import { DATUM_PRESET_DEFAULT, type DatumPreset } from "@/lib/faktureFilter";
import FakturaAkcijeMeni from "@/app/components/FakturaAkcijeMeni";
import {
  TIP_DOKUMENTA_META,
  type TipDokumenta,
} from "@/lib/tipDokumenta";
import { formatIznosValuta } from "@/lib/dokument/format";

type FaktureListaProps = {
  fakture: FakturaListItem[];
  ukupno: number;
  strana: number;
  poStrani: number;
  q: string;
  status: FakturaStatus | "all";
  tip: TipDokumenta | "all";
  datum: DatumPreset;
  valuta?: string;
  /** Broj dokumenata po statusu (za kartice iznad tabele). */
  brojevi: BrojPoStatusu;
  /** id dokumenta -> opis zadnjeg otvaranja javnog linka (npr. "prije 4 min"). */
  pregledi?: Record<string, string>;
  /** Današnji datum (YYYY-MM-DD) po vremenu u BiH. */
  danas: string;
};

const TABOVI: { status: FakturaStatus | "all"; label: string }[] = [
  { status: "all", label: "Sve" },
  { status: "nacrt", label: "Nacrti" },
  { status: "na_cekanju", label: "Na čekanju" },
  { status: "kasni", label: "Kasni" },
  { status: "placeno", label: "Plaćeno" },
];

function kratkiDatum(iso: string): string {
  if (!iso) return "—";
  const [y, m, d] = iso.slice(0, 10).split("-");
  return `${d}.${m}.${y}.`;
}

const PILL_SELECT =
  "h-10 cursor-pointer appearance-none rounded-full border border-line bg-white pl-4 pr-9 text-sm font-medium text-ink outline-none transition hover:border-ink-subtle focus:border-brand focus:ring-4 focus:ring-brand/15";

function Strelica() {
  return (
    <span className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-ink-subtle">
      <svg width="14" height="14" viewBox="0 0 20 20" fill="none" aria-hidden>
        <path d="M5 7.5L10 12.5L15 7.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </span>
  );
}

function formatIznos(n: number, valuta: string) {
  return formatIznosValuta(n, valuta === "BAM" ? "KM" : valuta);
}

function buildQueryString(params: {
  q: string;
  status: FakturaStatus | "all";
  tip: TipDokumenta | "all";
  datum: DatumPreset;
  strana: number;
}): string {
  const sp = new URLSearchParams();
  if (params.q.trim()) sp.set("q", params.q.trim());
  if (params.status !== "all") sp.set("status", params.status);
  if (params.tip !== "all") sp.set("tip", params.tip);
  if (params.datum !== DATUM_PRESET_DEFAULT) sp.set("datum", params.datum);
  if (params.strana > 1) sp.set("strana", String(params.strana));
  return sp.toString();
}

export default function FaktureLista({
  fakture,
  ukupno,
  strana,
  poStrani,
  q,
  status,
  tip,
  datum,
  valuta = "BAM",
  brojevi,
  pregledi = {},
  danas,
}: FaktureListaProps) {
  const router = useRouter();
  const [, startTransition] = useTransition();
  const [search, setSearch] = useState(q);
  const searchTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);

  const navigate = (next: {
    q?: string;
    status?: FakturaStatus | "all";
    tip?: TipDokumenta | "all";
    datum?: DatumPreset;
    strana?: number;
  }) => {
    const qs = buildQueryString({
      q: next.q ?? search,
      status: next.status ?? status,
      tip: next.tip ?? tip,
      datum: next.datum ?? datum,
      // Promena bilo kog filtera vraća na prvu stranu.
      strana: next.strana ?? 1,
    });
    startTransition(() => {
      router.replace(`/dashboard/fakture${qs ? `?${qs}` : ""}`);
    });
  };

  const onSearchChange = (value: string) => {
    setSearch(value);
    if (searchTimeout.current) clearTimeout(searchTimeout.current);
    searchTimeout.current = setTimeout(() => {
      navigate({ q: value });
    }, 300);
  };

  useEffect(() => {
    return () => {
      if (searchTimeout.current) clearTimeout(searchTimeout.current);
    };
  }, []);

  useEffect(() => {
    if (!openMenuId) return;
    const onDoc = (e: MouseEvent) => {
      const t = e.target as Node;
      const wrap = document.querySelector(`[data-faktura-actions="${openMenuId}"]`);
      const dropdown = document.querySelector(`[data-faktura-dropdown="${openMenuId}"]`);
      if (wrap?.contains(t) || dropdown?.contains(t)) return;
      setOpenMenuId(null);
    };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, [openMenuId]);

  const total = ukupno;
  const totalPages = Math.max(1, Math.ceil(total / poStrani));
  const safePage = Math.min(strana, totalPages);
  const start = (safePage - 1) * poStrani;

  const izvozQs = buildQueryString({ q: search, status, tip, datum, strana: 1 });
  const izvozHref = `/api/fakture/izvoz${izvozQs ? `?${izvozQs}` : ""}`;

  const resetFilters = () => {
    setSearch("");
    navigate({ q: "", status: "all", tip: "all", datum: DATUM_PRESET_DEFAULT });
  };

  const filtriranoNesto = Boolean(search.trim()) || tip !== "all" || datum !== DATUM_PRESET_DEFAULT || status !== "all";

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-3">
        <div
          className="-mx-5 flex gap-1.5 overflow-x-auto px-5 sm:mx-0 sm:px-0"
          role="tablist"
          aria-label="Status dokumenta"
        >
          <div className="flex shrink-0 gap-1 rounded-full border border-line bg-white p-1">
            {TABOVI.map((t) => {
              const aktivan = status === t.status;
              const n = brojevi[t.status];
              return (
                <button
                  key={t.status}
                  type="button"
                  role="tab"
                  aria-selected={aktivan}
                  onClick={() => navigate({ status: t.status })}
                  className={`flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition ${
                    aktivan ? "bg-ink text-white" : "text-ink-muted hover:text-ink"
                  }`}
                >
                  {t.label}
                  <span
                    className={`text-xs tabular-nums ${
                      aktivan ? "text-accent" : t.status === "kasni" && n > 0 ? "text-late" : "text-ink-subtle"
                    }`}
                  >
                    {n}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <label className="relative w-full min-w-0 sm:w-[280px]">
            <span className="sr-only">Pretraga</span>
            <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-subtle">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden>
                <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="2" />
                <path d="M20 20L16 16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              </svg>
            </span>
            <input
              type="search"
              value={search}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Broj, klijent ili email…"
              className="h-10 w-full rounded-full border border-line bg-white pl-10 pr-4 text-sm text-ink outline-none transition placeholder:text-ink-subtle hover:border-ink-subtle focus:border-brand focus:ring-4 focus:ring-brand/15"
            />
          </label>
          <label className="relative">
            <span className="sr-only">Tip dokumenta</span>
            <select
              value={tip}
              onChange={(e) => navigate({ tip: e.target.value as TipDokumenta | "all" })}
              className={PILL_SELECT}
            >
              <option value="all">Svi tipovi</option>
              <option value="faktura">Faktura</option>
              <option value="predracun">Predračun</option>
              <option value="avansna">Avansna</option>
              <option value="otpremnica">Otpremnica</option>
              <option value="kreditna_nota">Kreditna nota</option>
            </select>
            <Strelica />
          </label>
          <label className="relative">
            <span className="sr-only">Period</span>
            <select
              value={datum}
              onChange={(e) => navigate({ datum: e.target.value as DatumPreset })}
              className={PILL_SELECT}
            >
              <option value="7">Zadnjih 7 dana</option>
              <option value="30">Zadnjih 30 dana</option>
              <option value="90">Zadnjih 90 dana</option>
              <option value="all">Sva vremena</option>
            </select>
            <Strelica />
          </label>
          <a
            href={izvozHref}
            download
            className="inline-flex h-10 items-center gap-2 rounded-full border border-line bg-white px-4 text-sm font-medium text-ink transition hover:border-ink-subtle"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden>
              <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M7 10l5 5 5-5M12 15V3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            CSV
          </a>
          {filtriranoNesto ? (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex h-10 items-center rounded-full px-3 text-sm font-medium text-brand hover:text-brand-strong"
            >
              Poništi filtere
            </button>
          ) : null}
        </div>
      </div>

      <div className="overflow-hidden rounded-3xl border border-line bg-white">
        {total === 0 ? (
          <div className="px-6 py-16 text-center">
            <p className="font-medium text-ink">Nema dokumenata za ove filtere.</p>
            <p className="mt-1 text-sm text-ink-muted">Promijenite pretragu ili period.</p>
          </div>
        ) : (
          <>
            <div className="hidden overflow-x-auto lg:block">
              <table className="w-full min-w-[900px] text-left text-sm">
                <thead className="bg-paper/60 text-[13px] text-ink-subtle">
                  <tr>
                    <th className="px-6 py-3.5 font-medium">Dokument</th>
                    <th className="py-3.5 font-medium">Klijent</th>
                    <th className="py-3.5 font-medium">Izdat</th>
                    <th className="py-3.5 font-medium">Rok</th>
                    <th className="py-3.5 font-medium">Status</th>
                    <th className="py-3.5 text-right font-medium">Iznos</th>
                    <th className="w-16 px-4 py-3.5">
                      <span className="sr-only">Akcije</span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {fakture.map((f) => (
                    <FakturaRow
                      key={f.id}
                      f={f}
                      menuOpen={openMenuId === f.id}
                      onToggleMenu={() => setOpenMenuId((cur) => (cur === f.id ? null : f.id))}
                      onCloseMenu={() => setOpenMenuId(null)}
                      routerRefresh={() => router.refresh()}
                      valuta={valuta}
                      pregledan={pregledi[f.id]}
                      danas={danas}
                    />
                  ))}
                </tbody>
              </table>
            </div>

            <ul className="divide-y divide-line lg:hidden">
              {fakture.map((f) => (
                <li key={f.id} className="flex items-center gap-2 py-1 pl-5 pr-2">
                  <Link href={`/dashboard/fakture/${f.id}/pregled`} className="flex min-w-0 flex-1 items-center justify-between gap-3 py-3">
                    <span className="min-w-0">
                      <span className="block truncate text-[15px] font-medium text-ink">{f.klijentNaziv || "—"}</span>
                      <span className="block truncate text-[13px] text-ink-subtle">
                        {f.broj} · {opisReda(f, pregledi[f.id], danas, valuta)}
                      </span>
                    </span>
                    <span className="flex shrink-0 flex-col items-end gap-1.5">
                      <span className="text-[15px] font-semibold tabular-nums text-ink">{formatIznos(f.iznos, valuta)}</span>
                      <DokumentStatus status={statusDokumenta(f, danas)} />
                    </span>
                  </Link>
                  <FakturaAkcijeMeni
                    fakturaId={f.id}
                    broj={f.broj}
                    tipDokumenta={f.tipDokumenta}
                    klijentEmail={f.klijentEmail}
                    iznos={f.iznos}
                    placenoIznos={f.placenoIznos}
                    status={f.status}
                    menuKljuc={`m:${f.id}`}
                    menuOpen={openMenuId === `m:${f.id}`}
                    onToggleMenu={() => setOpenMenuId((cur) => (cur === `m:${f.id}` ? null : `m:${f.id}`))}
                    onCloseMenu={() => setOpenMenuId(null)}
                    routerRefresh={() => router.refresh()}
                  />
                </li>
              ))}
            </ul>
          </>
        )}

        <div className="flex flex-col gap-3 border-t border-line px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-ink-muted">
            {total === 0
              ? "Prikazano 0 od 0"
              : `Prikazano ${start + 1}–${Math.min(start + fakture.length, total)} od ${total}`}
          </p>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => navigate({ strana: Math.max(1, safePage - 1) })}
              className="rounded-full border border-line px-4 py-2 text-sm font-medium text-ink transition hover:border-ink-subtle disabled:cursor-not-allowed disabled:opacity-40"
            >
              ← Prethodna
            </button>
            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => navigate({ strana: Math.min(totalPages, safePage + 1) })}
              className="rounded-full border border-line px-4 py-2 text-sm font-medium text-ink transition hover:border-ink-subtle disabled:cursor-not-allowed disabled:opacity-40"
            >
              Sljedeća →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function opisReda(f: FakturaListItem, pregledan: string | undefined, danas: string, valuta: string): string {
  const s = statusDokumenta(f, danas);
  if (s === "kasni" && f.datumPlacanja) {
    const dana = Math.max(
      1,
      Math.round((new Date(`${danas}T12:00:00`).getTime() - new Date(`${f.datumPlacanja}T12:00:00`).getTime()) / 86_400_000)
    );
    return dana === 1 ? "1 dan kasni" : `${dana} dana kasni`;
  }
  if (pregledan && s !== "placeno") return `Viđeno ${pregledan}`;
  if (s === "djelimicno") return `Plaćeno ${formatIznos(f.placenoIznos, valuta)}`;
  return f.datumPlacanja ? `rok ${kratkiDatum(f.datumPlacanja)}` : TIP_DOKUMENTA_META[f.tipDokumenta].naziv;
}

function FakturaRow({
  f,
  menuOpen,
  onToggleMenu,
  onCloseMenu,
  routerRefresh,
  valuta,
  pregledan,
  danas,
}: {
  f: FakturaListItem;
  menuOpen: boolean;
  onToggleMenu: () => void;
  onCloseMenu: () => void;
  routerRefresh: () => void;
  valuta: string;
  pregledan?: string;
  danas: string;
}) {
  const s = statusDokumenta(f, danas);
  const dodatno =
    s === "kasni" || s === "djelimicno" || (pregledan && s !== "placeno") ? opisReda(f, pregledan, danas, valuta) : null;

  return (
    <tr className="relative border-t border-line transition-colors hover:bg-paper/60">
      <td className="whitespace-nowrap px-6 py-4">
        <Link href={`/dashboard/fakture/${f.id}/pregled`} className="font-medium text-ink after:absolute after:inset-0 hover:text-brand">
          {f.broj}
        </Link>
        <span className="mt-0.5 block text-xs text-ink-subtle">{TIP_DOKUMENTA_META[f.tipDokumenta].naziv}</span>
      </td>
      <td className="max-w-[300px] py-4">
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-paper text-xs font-semibold text-ink">
            {initialsFromName(f.klijentNaziv || "?")}
          </span>
          <div className="min-w-0">
            <p className="truncate font-medium text-ink">{f.klijentNaziv || "—"}</p>
            <p className="truncate text-[13px] text-ink-subtle">{f.klijentEmail}</p>
          </div>
        </div>
      </td>
      <td className="whitespace-nowrap py-4 text-ink-muted">{kratkiDatum(f.datumIzdavanja)}</td>
      <td className={`whitespace-nowrap py-4 ${s === "kasni" ? "font-medium text-late" : "text-ink-muted"}`}>
        {kratkiDatum(f.datumPlacanja)}
      </td>
      <td className="py-4">
        <div className="flex flex-col items-start gap-1">
          <DokumentStatus status={s} />
          {dodatno ? <span className="text-xs text-ink-subtle">{dodatno}</span> : null}
        </div>
      </td>
      <td className="whitespace-nowrap py-4 text-right font-semibold tabular-nums text-ink">{formatIznos(f.iznos, valuta)}</td>
      <td className="relative z-10 px-4 py-4 text-right">
        <FakturaAkcijeMeni
          fakturaId={f.id}
          broj={f.broj}
          tipDokumenta={f.tipDokumenta}
          klijentEmail={f.klijentEmail}
          iznos={f.iznos}
          placenoIznos={f.placenoIznos}
          status={f.status}
          menuOpen={menuOpen}
          onToggleMenu={onToggleMenu}
          onCloseMenu={onCloseMenu}
          routerRefresh={routerRefresh}
        />
      </td>
    </tr>
  );
}
