import type { FakturaListItem } from "@/lib/fakture";

export type DokumentStatusVrsta = "placeno" | "ceka" | "kasni" | "nacrt" | "djelimicno";

const STIL: Record<DokumentStatusVrsta, { label: string; box: string; dot: string }> = {
  placeno: { label: "Plaćeno", box: "bg-paid-soft text-paid", dot: "bg-paid" },
  ceka: { label: "Na čekanju", box: "bg-pending-soft text-pending", dot: "bg-pending" },
  kasni: { label: "Kasni", box: "bg-late-soft text-late", dot: "bg-late" },
  nacrt: { label: "Nacrt", box: "bg-paper text-ink-muted", dot: "bg-ink-subtle" },
  djelimicno: { label: "Djelimično", box: "bg-brand-soft text-brand", dot: "bg-brand" },
};

/** Status za prikaz: rok koji je prošao znači "kasni" i prije nego što ga cron označi. */
export function statusDokumenta(
  f: Pick<FakturaListItem, "status" | "placenoIznos" | "datumPlacanja" | "tipDokumenta">,
  danas: string
): DokumentStatusVrsta {
  if (f.status === "placeno") return "placeno";
  if (f.status === "nacrt") return "nacrt";
  const finansijski = f.tipDokumenta === "faktura" || f.tipDokumenta === "avansna";
  if (finansijski && (f.status === "kasni" || (f.datumPlacanja && f.datumPlacanja < danas))) return "kasni";
  if (finansijski && f.placenoIznos > 0) return "djelimicno";
  return "ceka";
}

export default function DokumentStatus({ status, label }: { status: DokumentStatusVrsta; label?: string }) {
  const s = STIL[status];
  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full py-[5px] pl-2.5 pr-3 text-[13px] font-medium leading-none ${s.box}`}
    >
      <span className={`size-[7px] rounded-full ${s.dot}`} aria-hidden />
      {label ?? s.label}
    </span>
  );
}
