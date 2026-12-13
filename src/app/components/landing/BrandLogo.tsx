import Link from "next/link";

/** FakturaOne logo: tamni znak sa "1" u akcent boji + wordmark. */
export default function BrandLogo({ className = "" }: { className?: string }) {
  return (
    <Link href="/" className={`inline-flex items-center gap-2.5 ${className}`} aria-label="FakturaOne početna">
      <span className="flex size-[34px] items-center justify-center rounded-[10px] bg-ink font-display text-[22px] font-semibold leading-none text-accent">
        1
      </span>
      <span className="font-display text-[22px] font-bold tracking-[-0.6px] text-ink">FakturaOne</span>
    </Link>
  );
}
