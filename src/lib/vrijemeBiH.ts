const TZ = "Europe/Sarajevo";

/** Današnji datum (YYYY-MM-DD) i sat po vremenu u BiH; server (Vercel) radi u UTC-u. */
export function sadaUBiH(sada: Date = new Date()) {
  const d = Object.fromEntries(
    new Intl.DateTimeFormat("en-CA", {
      timeZone: TZ,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      hourCycle: "h23",
    })
      .formatToParts(sada)
      .map((p) => [p.type, p.value])
  );
  return {
    danas: `${d.year}-${d.month}-${d.day}`,
    sat: Number(d.hour),
    /** Lokalni kalendarski dan kao Date (ponoć), za dan u sedmici i dodavanje dana. */
    datum: new Date(Number(d.year), Number(d.month) - 1, Number(d.day)),
  };
}
