import Link from "next/link";
import BrandLogo from "@/app/components/landing/BrandLogo";

const KOLONE = [
  { naslov: "Proizvod", linkovi: [["Funkcije", "#funkcije"], ["Cijene", "#cijene"], ["Sigurnost", "/bezbednost"]] },
  { naslov: "Podrška", linkovi: [["Pomoć", "/pomoc"], ["Kontakt", "mailto:podrska@fakturaone.app"]] },
  { naslov: "Pravno", linkovi: [["Uslovi korištenja", "/uslovi-koriscenja"], ["Politika privatnosti", "/politika-privatnosti"]] },
] as const;

export default function LandingFooter() {
  const godina = new Date().getFullYear();
  return (
    <footer id="kontakt" className="bg-white">
      <div className="mx-auto max-w-[1440px] px-5 pb-7 pt-9 lg:px-20 lg:pb-10 lg:pt-14">
        <div className="flex flex-col gap-6 lg:flex-row lg:justify-between">
          <div className="space-y-3">
            <BrandLogo />
            <p className="max-w-[280px] text-sm text-ink-muted">Online fakturisanje za firme u Bosni i Hercegovini.</p>
          </div>
          <div className="grid grid-cols-3 gap-4 lg:flex lg:gap-[72px]">
            {KOLONE.map((k) => (
              <div key={k.naslov} className="space-y-2.5 lg:space-y-3">
                <p className="text-sm font-medium text-ink lg:text-[15px]">{k.naslov}</p>
                <ul className="space-y-2.5 lg:space-y-3">
                  {k.linkovi.map(([label, href]) => (
                    <li key={label}>
                      <Link href={href} className="text-sm text-ink-muted hover:text-ink">
                        {label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
        <div className="mt-6 flex flex-col gap-1 border-t border-line pt-6 text-xs text-ink-subtle sm:flex-row sm:justify-between lg:mt-10 lg:text-sm">
          <p>© {godina} FakturaOne</p>
          <p>Napravljeno u BiH</p>
        </div>
      </div>
    </footer>
  );
}
