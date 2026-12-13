export type StatusPillVrsta = "placeno" | "ceka" | "kasni" | "videno";

const STIL: Record<StatusPillVrsta, { label: string; box: string; dot: string }> = {
  placeno: { label: "Plaćeno", box: "bg-paid-soft text-paid", dot: "bg-paid" },
  ceka: { label: "Na čekanju", box: "bg-pending-soft text-pending", dot: "bg-pending" },
  kasni: { label: "Kasni", box: "bg-late-soft text-late", dot: "bg-late" },
  videno: { label: "Viđeno 2×", box: "bg-brand-soft text-brand", dot: "bg-brand" },
};

export default function StatusPill({ vrsta, label }: { vrsta: StatusPillVrsta; label?: string }) {
  const s = STIL[vrsta];
  return (
    <span className={`inline-flex shrink-0 items-center gap-1.5 rounded-full py-[5px] pl-2.5 pr-3 text-[13px] font-medium leading-none ${s.box}`}>
      <span className={`size-[7px] rounded-full ${s.dot}`} aria-hidden />
      {label ?? s.label}
    </span>
  );
}
