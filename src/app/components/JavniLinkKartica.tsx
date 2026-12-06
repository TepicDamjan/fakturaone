"use client";

import { useEffect, useState, useTransition } from "react";
import {
  iskljuciJavniLink,
  kreirajJavniLink,
  ucitajJavniLink,
  type JavniLinkInfo,
} from "@/app/dashboard/fakture/javniLinkActions";
import { formatDatumKratki } from "@/lib/dokument/format";
import { useToast } from "@/app/components/toast/ToastContext";

/** Javni link dokumenta za klijenta + da li ga je klijent otvorio. */
export default function JavniLinkKartica({ fakturaId }: { fakturaId: string }) {
  const { prikaziToast } = useToast();
  const [info, setInfo] = useState<JavniLinkInfo | null>(null);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    let otkazano = false;
    ucitajJavniLink(fakturaId)
      .then((r) => {
        if (!otkazano) setInfo(r);
      })
      .catch(() => {});
    return () => {
      otkazano = true;
    };
  }, [fakturaId]);

  if (!info) return null;

  const kopiraj = async (url: string) => {
    try {
      await navigator.clipboard.writeText(url);
      prikaziToast({ tip: "uspeh", poruka: "Link je kopiran." });
    } catch {
      window.prompt("Kopirajte link:", url);
    }
  };

  const handleKreiraj = () => {
    startTransition(async () => {
      const res = await kreirajJavniLink(fakturaId);
      if (!res.ok) {
        prikaziToast({ tip: "greska", poruka: res.error });
        return;
      }
      setInfo((prev) => (prev ? { ...prev, url: res.url } : prev));
      await kopiraj(res.url);
    });
  };

  const handleIskljuci = () => {
    if (!window.confirm("Isključiti javni link? Klijent ga više neće moći otvoriti.")) return;
    startTransition(async () => {
      const res = await iskljuciJavniLink(fakturaId);
      if (!res.ok) {
        prikaziToast({ tip: "greska", poruka: res.error });
        return;
      }
      setInfo((prev) => (prev ? { ...prev, url: null } : prev));
    });
  };

  return (
    <section className="mt-6 bg-white rounded-xl shadow-sm border border-gray-100 p-6 print:hidden">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-fcrna">Javni link za klijenta</h2>
          <p className="mt-1 text-sm text-[#64748B]">
            Klijent otvara dokument u pregledaču, bez prijave, i može preuzeti PDF.
          </p>
        </div>
        {info.pregledanoAt ? (
          <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800 ring-1 ring-emerald-100">
            Viđeno {info.pregledanoPuta}× · prvi put {formatDatumKratki(info.pregledanoAt)}
          </span>
        ) : info.url ? (
          <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
            Još nije otvoreno
          </span>
        ) : null}
      </div>

      {info.url ? (
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <input
            readOnly
            value={info.url}
            onFocus={(e) => e.currentTarget.select()}
            className="min-w-0 flex-1 rounded-lg border border-ftsiva bg-fsiva px-3 py-2 text-sm text-fcrna"
          />
          <button
            type="button"
            onClick={() => void kopiraj(info.url!)}
            className="rounded-lg bg-fplava px-4 py-2 text-sm font-semibold text-white hover:opacity-95"
          >
            Kopiraj
          </button>
          <button
            type="button"
            disabled={isPending}
            onClick={handleIskljuci}
            className="rounded-lg border border-ftsiva px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50 disabled:opacity-50"
          >
            Isključi
          </button>
        </div>
      ) : (
        <button
          type="button"
          disabled={isPending}
          onClick={handleKreiraj}
          className="mt-4 rounded-lg bg-fplava px-4 py-2 text-sm font-semibold text-white hover:opacity-95 disabled:opacity-50"
        >
          {isPending ? "Kreiranje…" : "Kreiraj i kopiraj link"}
        </button>
      )}
    </section>
  );
}
