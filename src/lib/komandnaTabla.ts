import type { FakturaListItem } from "./fakture.ts";
import type { TipDokumenta } from "./tipDokumenta.ts";

// Isto kao jeFinansijskiDokument u tipDokumenta.ts (ovdje bez runtime importa, zbog node testova).
function jeFinansijskiDokument(tip: TipDokumenta): boolean {
  return tip === "faktura" || tip === "kreditna_nota" || tip === "avansna";
}

/** Datum u obliku YYYY-MM-DD po lokalnom vremenu. */
export function isoDatum(d: Date): string {
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${m}-${day}`;
}

function dodajDane(iso: string, dana: number): string {
  const d = new Date(`${iso}T12:00:00`);
  d.setDate(d.getDate() + dana);
  return isoDatum(d);
}

export function danaIzmedju(odIso: string, doIso: string): number {
  const a = new Date(`${odIso}T12:00:00`).getTime();
  const b = new Date(`${doIso}T12:00:00`).getTime();
  return Math.round((b - a) / 86_400_000);
}

export function preostaloZaFakturu(f: FakturaListItem): number {
  return Math.max(0, Math.round((f.iznos - f.placenoIznos) * 100) / 100);
}

/** Otvorena = finansijski dokument koji nije plaćen ni nacrt, i ima šta za naplatu. */
export function jeOtvorena(f: FakturaListItem): boolean {
  return (
    jeFinansijskiDokument(f.tipDokumenta) &&
    f.tipDokumenta !== "kreditna_nota" &&
    (f.status === "na_cekanju" || f.status === "kasni") &&
    preostaloZaFakturu(f) > 0.001
  );
}

export function jeUKasnjenju(f: FakturaListItem, danas: string): boolean {
  if (f.status === "kasni") return true;
  return Boolean(f.datumPlacanja) && f.datumPlacanja < danas;
}

export type ZaNaplatu = {
  ukupno: number;
  brojOtvorenih: number;
  uRoku: number;
  oveSedmice: number;
  kasni: number;
  brojKasnih: number;
};

export function izracunajZaNaplatu(fakture: FakturaListItem[], danas: string): ZaNaplatu {
  const zaSedmicu = dodajDane(danas, 7);
  const r: ZaNaplatu = { ukupno: 0, brojOtvorenih: 0, uRoku: 0, oveSedmice: 0, kasni: 0, brojKasnih: 0 };
  for (const f of fakture) {
    if (!jeOtvorena(f)) continue;
    const p = preostaloZaFakturu(f);
    r.ukupno += p;
    r.brojOtvorenih += 1;
    if (jeUKasnjenju(f, danas)) {
      r.kasni += p;
      r.brojKasnih += 1;
    } else if (f.datumPlacanja && f.datumPlacanja <= zaSedmicu) {
      r.oveSedmice += p;
    } else {
      r.uRoku += p;
    }
  }
  return r;
}

export type MjesecniIznos = { kljuc: string; oznaka: string; iznos: number };

const MJ = ["Jan", "Feb", "Mar", "Apr", "Maj", "Jun", "Jul", "Avg", "Sep", "Okt", "Nov", "Dec"];

/** Fakturisano po mjesecima (posljednjih `broj` mjeseci, uključujući tekući). */
export function fakturisanoPoMjesecima(
  fakture: FakturaListItem[],
  danas: string,
  broj = 6
): MjesecniIznos[] {
  const [y, m] = danas.split("-").map(Number);
  const out: MjesecniIznos[] = [];
  for (let i = broj - 1; i >= 0; i--) {
    const d = new Date(y, m - 1 - i, 1);
    const kljuc = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    out.push({ kljuc, oznaka: MJ[d.getMonth()], iznos: 0 });
  }
  const idx = new Map(out.map((o, i) => [o.kljuc, i]));
  for (const f of fakture) {
    if (!jeFinansijskiDokument(f.tipDokumenta) || f.status === "nacrt") continue;
    const i = idx.get(f.datumIzdavanja?.slice(0, 7));
    if (i !== undefined) out[i].iznos += f.iznos;
  }
  return out;
}

export function zbirUplata(
  uplate: { iznos: number; datum: string }[],
  mjesec: string
): number {
  return uplate.filter((u) => u.datum?.startsWith(mjesec)).reduce((s, u) => s + Number(u.iznos), 0);
}

export function prethodniMjesec(danas: string): string {
  const [y, m] = danas.split("-").map(Number);
  const d = new Date(y, m - 2, 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

/** Procentualna promjena; null kad nema osnove za poređenje. */
export function promjenaProcenata(sada: number, prije: number): number | null {
  if (prije <= 0) return null;
  return Math.round(((sada - prije) / prije) * 100);
}

/** "prije 4 min", "prije 3 h", "prije 2 dana". */
export function prijeKoliko(isoVrijeme: string, sada: Date): string {
  const min = Math.max(0, Math.round((sada.getTime() - new Date(isoVrijeme).getTime()) / 60_000));
  if (min < 1) return "upravo";
  if (min < 60) return `prije ${min} min`;
  const h = Math.round(min / 60);
  if (h < 24) return `prije ${h} h`;
  const d = Math.round(h / 24);
  return d === 1 ? "prije 1 dan" : `prije ${d} dana`;
}

export function danaKasniTekst(dana: number): string {
  return dana === 1 ? "1 dan kasni" : `${dana} dana kasni`;
}

const DANI = ["NEDJELJA", "PONEDJELJAK", "UTORAK", "SRIJEDA", "ČETVRTAK", "PETAK", "SUBOTA"];
const MJESECI = ["JANUAR", "FEBRUAR", "MART", "APRIL", "MAJ", "JUN", "JUL", "AVGUST", "SEPTEMBAR", "OKTOBAR", "NOVEMBAR", "DECEMBAR"];

export function danasOznaka(d: Date): string {
  return `${DANI[d.getDay()]}, ${d.getDate()}. ${MJESECI[d.getMonth()]}`;
}

export function pozdrav(sat: number): string {
  if (sat < 5) return "Dobro veče";
  if (sat < 11) return "Dobro jutro";
  if (sat < 18) return "Dobar dan";
  return "Dobro veče";
}
