import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  izracunajZaNaplatu,
  fakturisanoPoMjesecima,
  prijeKoliko,
  promjenaProcenata,
  prethodniMjesec,
  zbirUplata,
  danaIzmedju,
} from "./komandnaTabla.ts";
import type { FakturaListItem } from "./fakture.ts";

const f = (o: Partial<FakturaListItem>): FakturaListItem => ({
  id: "x", broj: "FAK-1", tipDokumenta: "faktura", klijentNaziv: "K", klijentEmail: "",
  datumIzdavanja: "2027-03-01", datumPlacanja: "2027-03-30", iznos: 100, placenoIznos: 0, status: "na_cekanju", ...o,
});

describe("izracunajZaNaplatu", () => {
  it("dijeli preostali dug na u roku / ove sedmice / kasni", () => {
    const r = izracunajZaNaplatu([
      f({ iznos: 100, datumPlacanja: "2027-04-30" }),
      f({ iznos: 50, datumPlacanja: "2027-03-18" }),
      f({ iznos: 200, placenoIznos: 80, status: "kasni", datumPlacanja: "2027-03-01" }),
      f({ iznos: 999, status: "placeno", placenoIznos: 999 }),
      f({ iznos: 70, status: "nacrt" }),
      f({ iznos: 500, tipDokumenta: "predracun" }),
    ], "2027-03-15");
    assert.deepEqual(r, { ukupno: 270, brojOtvorenih: 3, uRoku: 100, oveSedmice: 50, kasni: 120, brojKasnih: 1 });
  });
  it("faktura sa prošlim rokom se broji kao kasna i prije nego što cron promijeni status", () => {
    const r = izracunajZaNaplatu([f({ datumPlacanja: "2027-03-10" })], "2027-03-15");
    assert.equal(r.kasni, 100);
  });
});

describe("fakturisanoPoMjesecima", () => {
  it("vraća 6 mjeseci, zadnji je tekući, bez nacrta i predračuna", () => {
    const m = fakturisanoPoMjesecima([
      f({ datumIzdavanja: "2027-03-02", iznos: 10 }),
      f({ datumIzdavanja: "2027-01-20", iznos: 5 }),
      f({ datumIzdavanja: "2027-03-05", iznos: 7, status: "nacrt" }),
      f({ datumIzdavanja: "2027-03-05", iznos: 9, tipDokumenta: "predracun" }),
      f({ datumIzdavanja: "2026-08-05", iznos: 3 }),
    ], "2027-03-15");
    assert.equal(m.length, 6);
    assert.equal(m[0].kljuc, "2026-10");
    assert.deepEqual(m.map((x) => x.iznos), [0, 0, 0, 5, 0, 10]);
  });
});

describe("pomoćne", () => {
  it("prethodni mjesec preko granice godine", () => assert.equal(prethodniMjesec("2027-01-10"), "2026-12"));
  it("zbir uplata za mjesec", () =>
    assert.equal(zbirUplata([{ iznos: 10, datum: "2027-03-01" }, { iznos: 5, datum: "2027-02-28" }], "2027-03"), 10));
  it("promjena procenata", () => {
    assert.equal(promjenaProcenata(118, 100), 18);
    assert.equal(promjenaProcenata(5, 0), null);
  });
  it("prije koliko", () => {
    const sada = new Date("2027-03-15T12:00:00Z");
    assert.equal(prijeKoliko("2027-03-15T11:56:00Z", sada), "prije 4 min");
    assert.equal(prijeKoliko("2027-03-15T09:00:00Z", sada), "prije 3 h");
    assert.equal(prijeKoliko("2027-03-13T12:00:00Z", sada), "prije 2 dana");
  });
  it("dana između", () => assert.equal(danaIzmedju("2027-03-04", "2027-03-15"), 11));
});
