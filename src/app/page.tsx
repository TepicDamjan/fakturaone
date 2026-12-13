import type { Metadata } from "next";
import Link from "next/link";
import LandingNav from "@/app/components/landing/LandingNav";
import LandingFooter from "@/app/components/landing/LandingFooter";
import LandingButton from "@/app/components/landing/LandingButton";
import HeroVizual from "@/app/components/landing/HeroVizual";
import StatusPill, { type StatusPillVrsta } from "@/app/components/landing/StatusPill";
import AnimateIn from "@/app/components/landing/AnimateIn";
import { PLAN_DEFS, PLANS_ORDER, PRO_TRIAL_DAYS, type PlanTier } from "@/lib/plans";
import { DEFAULT_DESCRIPTION, getSiteUrl, SITE_NAME } from "@/lib/site";

export const metadata: Metadata = {
    title: "Online fakturisanje za preduzeća u Bosni i Hercegovini",
    description:
        "Fakturišite za minut i naplatite bez jurenja. KM, PDV po stopama, JIB, QR uplatnica, javni link i evidencija uplata.",
    openGraph: {
        title: "Online fakturisanje za preduzeća u BiH | FakturaOne",
        description: DEFAULT_DESCRIPTION,
        url: getSiteUrl(),
    },
};

const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
        {
            "@type": "Organization",
            name: SITE_NAME,
            url: getSiteUrl(),
            email: "podrska@fakturaone.app",
        },
        {
            "@type": "SoftwareApplication",
            name: SITE_NAME,
            applicationCategory: "BusinessApplication",
            operatingSystem: "Web",
            offers: {
                "@type": "Offer",
                price: "0",
                priceCurrency: "BAM",
                description: "Besplatan starter paket",
            },
        },
        {
            "@type": "WebSite",
            name: SITE_NAME,
            url: getSiteUrl(),
        },
    ],
};

const ZA_BIH = [
    "Konvertibilna marka",
    "PDV po stopama",
    "JIB / PIB",
    "QR uplatnica",
    "Avansna faktura",
    "Kreditna nota",
    "Otpremnica",
];

const KORACI: { broj: string; naslov: string; opis: string; oznaka: StatusPillVrsta | null }[] = [
    {
        broj: "01",
        naslov: "Napravite",
        opis: "Izaberite klijenta i proizvode iz kataloga. PDV, popust i ukupan iznos se računaju sami, broj dokumenta dodjeljuje se automatski.",
        oznaka: null,
    },
    {
        broj: "02",
        naslov: "Pošaljite",
        opis: "Faktura ide emailom kao PDF i kao link. Klijent je otvara na telefonu, bez prijave, i plaća preko QR koda.",
        oznaka: "videno",
    },
    {
        broj: "03",
        naslov: "Naplatite",
        opis: "Evidentirajte uplatu jednim klikom, i djelimičnu. Podsjetnik ide sam kad se rok približi.",
        oznaka: "placeno",
    },
];

const NAPLATA_PRIMJER: { klijent: string; iznos: string; status: StatusPillVrsta }[] = [
    { klijent: "Studio Neretva d.o.o.", iznos: "1.156,40 KM", status: "videno" },
    { klijent: "Pekara Kod Mire", iznos: "340,00 KM", status: "placeno" },
    { klijent: "Auto servis Brod", iznos: "2.080,00 KM", status: "kasni" },
    { klijent: "Hotel Vrbas", iznos: "5.400,00 KM", status: "ceka" },
];

const PITANJA = [
    {
        pitanje: "Da li fakture zadovoljavaju propise u BiH?",
        odgovor:
            "Faktura sadrži sve obavezne podatke: JIB/PIB izdavaoca i kupca, PDV po stopama, rok plaćanja i podatke za uplatu. Za obveznike fiskalizacije u RS integracija sa fiskalnim sistemom je u pripremi.",
    },
    {
        pitanje: "Mogu li prenijeti klijente i proizvode iz Excela?",
        odgovor: "Da. Uvezite CSV fajl i za par minuta imate cijeli katalog i spisak klijenata.",
    },
    {
        pitanje: "Šta vidi moj klijent?",
        odgovor:
            "Dobija email sa PDF-om i linkom. Na linku vidi fakturu, preostali iznos i QR kod za plaćanje, bez registracije.",
    },
    {
        pitanje: `Šta se dešava nakon ${PRO_TRIAL_DAYS} dana probe?`,
        odgovor: "Ako ne izaberete plan, nalog prelazi na besplatni Starter. Ništa se ne briše.",
    },
    {
        pitanje: "Mogu li voditi više firmi?",
        odgovor:
            "Da, Business plan podržava do 5 preduzeća, svako sa svojim brojevima dokumenata, računima i logom.",
    },
];

const PLAN_CTA: Record<PlanTier, { label: string; href: string }> = {
    starter: { label: "Počnite besplatno", href: "/registracija" },
    professional: { label: `Probajte ${PRO_TRIAL_DAYS} dana`, href: "/registracija" },
    business: { label: "Izaberite Business", href: "/registracija" },
    enterprise: { label: "Kontaktirajte nas", href: "mailto:podrska@fakturaone.app" },
};

function Oznaka({ children, tamno = false }: { children: React.ReactNode; tamno?: boolean }) {
    return (
        <p className={`text-xs font-semibold tracking-[0.6px] ${tamno ? "text-accent" : "text-brand"}`}>{children}</p>
    );
}

function NaslovSekcije({ oznaka, naslov, podnaslov }: { oznaka: string; naslov: string; podnaslov?: string }) {
    return (
        <AnimateIn className="flex flex-col gap-3 lg:items-center lg:gap-4 lg:text-center">
            <Oznaka>{oznaka}</Oznaka>
            <h2 className="max-w-[1100px] font-display text-[32px] font-bold leading-[1.1] tracking-[-0.8px] text-ink lg:text-[52px] lg:leading-[1.06] lg:tracking-[-1.5px]">
                {naslov}
            </h2>
            {podnaslov ? (
                <p className="max-w-[620px] text-base leading-relaxed text-ink-muted lg:text-xl">{podnaslov}</p>
            ) : null}
        </AnimateIn>
    );
}

const KONTEJNER = "mx-auto max-w-[1440px] px-5 lg:px-20";

export default function LandingPage() {
    return (
        <div className="bg-paper font-sans text-ink">
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
            <LandingNav />

            <main>
                {/* HERO */}
                <section className={`${KONTEJNER} grid items-center gap-10 pb-14 pt-6 lg:grid-cols-[620px_1fr] lg:gap-16 lg:pb-[120px] lg:pt-[72px]`}>
                    <div className="landing-reveal landing-reveal-delay-1 flex flex-col gap-5 lg:gap-7">
                        <p className="inline-flex w-fit items-center gap-2 rounded-full border border-line bg-white py-1.5 pl-1.5 pr-3 text-[13px] font-medium text-ink lg:pr-3.5 lg:text-sm">
                            <span className="rounded-full bg-accent px-2 py-0.5 text-[11px] font-semibold tracking-[0.6px] lg:text-xs">NOVO</span>
                            <span className="lg:hidden">Znate kad je klijent otvorio fakturu</span>
                            <span className="hidden lg:inline">Javni link: znate kad je klijent otvorio fakturu</span>
                        </p>
                        <h1 className="font-display text-[40px] font-bold leading-[1.05] tracking-[-1.2px] lg:text-[64px] lg:leading-[1.02] lg:tracking-[-2px]">
                            Fakturišite za minut. <br className="hidden lg:block" />
                            Naplatite bez jurenja.
                        </h1>
                        <p className="max-w-[540px] text-[17px] leading-relaxed text-ink-muted lg:text-xl">
                            FakturaOne je fakturisanje napravljeno za firme u BiH: KM, PDV po stopama, JIB i QR uplatnica.
                            Pošaljite fakturu linkom, vidite kad je otvorena i evidentirajte uplate na jednom mjestu.
                        </p>
                        <div className="flex flex-col gap-2.5 sm:flex-row sm:gap-3">
                            <LandingButton href="/registracija">Počnite besplatno</LandingButton>
                            <LandingButton href="#kako-radi" vrsta="secondary">
                                Pogledajte kako radi
                            </LandingButton>
                        </div>
                        <ul className="flex flex-wrap justify-center gap-x-5 gap-y-1 text-[13px] text-ink-muted sm:justify-start lg:text-sm">
                            <li>✓ {PRO_TRIAL_DAYS} dana Pro besplatno</li>
                            <li>✓ Bez kartice</li>
                            <li>✓ Otkažite bilo kad</li>
                        </ul>
                    </div>
                    <div className="landing-reveal landing-reveal-delay-2">
                        <HeroVizual />
                    </div>
                </section>

                {/* NAPRAVLJENO ZA BIH */}
                <section className="bg-white" aria-label="Napravljeno za BiH">
                    <div className={`${KONTEJNER} flex flex-col gap-3.5 py-7 lg:flex-row lg:items-center lg:justify-center lg:gap-3`}>
                        <p className="text-xs font-semibold tracking-[0.6px] text-brand lg:text-[15px] lg:font-medium lg:tracking-normal lg:text-ink">
                            <span className="lg:hidden">NAPRAVLJENO ZA BIH</span>
                            <span className="hidden lg:inline">Napravljeno za BiH:</span>
                        </p>
                        <ul className="flex flex-wrap gap-2 lg:gap-3">
                            {ZA_BIH.map((z) => (
                                <li key={z} className="rounded-full bg-paper px-3 py-[7px] text-[13px] font-medium lg:px-3.5 lg:py-2 lg:text-sm">
                                    {z}
                                </li>
                            ))}
                        </ul>
                    </div>
                </section>

                {/* KAKO RADI */}
                <section id="kako-radi" className={`${KONTEJNER} flex scroll-mt-6 flex-col gap-7 py-16 lg:gap-14 lg:py-28`}>
                    <NaslovSekcije
                        oznaka="KAKO RADI"
                        naslov="Od ponude do uplate u tri koraka"
                        podnaslov='Bez Excela, bez Word šablona i bez pitanja "jesi li dobio fakturu?".'
                    />
                    <ol className="grid gap-3 lg:grid-cols-3 lg:gap-5">
                        {KORACI.map((k, i) => (
                            <li key={k.broj}>
                                <AnimateIn delay={i * 100} className="flex h-full flex-col gap-2.5 rounded-[20px] border border-line bg-white p-[22px] lg:gap-4 lg:rounded-3xl lg:p-8">
                                    <div className="flex items-center justify-between gap-3">
                                        <div className="flex items-center gap-3 lg:flex-col lg:items-start lg:gap-4">
                                            <span className="font-display text-[28px] font-bold leading-none text-brand lg:text-[44px]">{k.broj}</span>
                                            <h3 className="font-display text-[22px] font-semibold tracking-[-0.3px] lg:hidden">{k.naslov}</h3>
                                        </div>
                                        {k.oznaka ? (
                                            <StatusPill vrsta={k.oznaka} />
                                        ) : (
                                            <span className="rounded-full bg-paper px-2.5 py-[5px] text-[13px] font-medium">FAK-2027-0142</span>
                                        )}
                                    </div>
                                    <h3 className="hidden font-display text-[32px] font-semibold leading-tight tracking-[-0.8px] lg:block">{k.naslov}</h3>
                                    <p className="text-[15px] leading-relaxed text-ink-muted lg:text-base">{k.opis}</p>
                                </AnimateIn>
                            </li>
                        ))}
                    </ol>
                </section>

                {/* FUNKCIJE */}
                <section id="funkcije" className={`${KONTEJNER} flex scroll-mt-6 flex-col gap-7 pb-16 lg:gap-14 lg:pb-28 lg:pt-6`}>
                    <NaslovSekcije oznaka="FUNKCIJE" naslov="Sve što mala firma treba. Ništa što ne treba." />
                    <div className="grid grid-cols-2 gap-3 lg:grid-cols-3 lg:gap-5">
                        <article className="col-span-2 flex flex-col gap-2.5 rounded-[20px] bg-ink p-6 lg:gap-3.5 lg:rounded-3xl lg:p-9">
                            <Oznaka tamno>NAPLATA</Oznaka>
                            <h3 className="font-display text-[22px] font-semibold leading-tight tracking-[-0.3px] text-white lg:text-[32px] lg:tracking-[-0.8px]">
                                Znate ko je otvorio fakturu i ko kasni sa uplatom
                            </h3>
                            <p className="text-sm leading-relaxed text-ink-subtle lg:text-base">
                                Javni link sa statusom i QR kodom, evidencija djelimičnih uplata, automatski podsjetnici prije i poslije roka.
                            </p>
                            <ul className="mt-1.5 flex flex-col gap-2 lg:mt-3 lg:gap-2.5">
                                {NAPLATA_PRIMJER.map((r, i) => (
                                    <li
                                        key={r.klijent}
                                        className={`items-center justify-between gap-3 rounded-[10px] bg-white/[0.06] py-2.5 pl-3.5 pr-2.5 lg:rounded-xl lg:px-4 lg:py-3 ${i === 3 ? "hidden lg:flex" : "flex"}`}
                                    >
                                        <span className="truncate text-[13px] font-medium text-white lg:text-sm">{r.klijent}</span>
                                        <span className="flex items-center gap-3">
                                            <span className="hidden text-sm tabular-nums text-white sm:inline">{r.iznos}</span>
                                            <StatusPill vrsta={r.status} />
                                        </span>
                                    </li>
                                ))}
                            </ul>
                        </article>

                        <article className="col-span-2 flex flex-col gap-2.5 rounded-[20px] border border-line bg-white p-6 lg:col-span-1 lg:gap-3.5 lg:rounded-3xl lg:p-9">
                            <Oznaka>IZDAVANJE</Oznaka>
                            <h3 className="font-display text-[22px] font-semibold leading-tight tracking-[-0.3px] lg:text-[32px] lg:tracking-[-0.8px]">
                                Faktura, predračun, avans, otpremnica
                            </h3>
                            <p className="text-sm leading-relaxed text-ink-muted lg:text-base">
                                Predračun u fakturu jednim klikom. Šabloni i ponavljajuće fakture za mjesečne usluge.
                            </p>
                            <ul className="mt-1 flex flex-wrap gap-2">
                                {["FAK", "PRE", "AVA", "OTP", "KRE"].map((p) => (
                                    <li key={p} className="rounded-[10px] bg-brand-soft px-3 py-2 text-xs font-semibold text-brand">
                                        {p}-2027-0001
                                    </li>
                                ))}
                            </ul>
                        </article>

                        <article className="col-span-2 flex flex-col gap-2.5 rounded-[20px] bg-brand-soft p-6 lg:col-span-1 lg:gap-3.5 lg:rounded-3xl lg:p-9">
                            <Oznaka>IZVJEŠTAJI</Oznaka>
                            <h3 className="font-display text-[22px] font-semibold leading-tight tracking-[-0.3px] lg:text-[32px] lg:tracking-[-0.8px]">
                                PDV po stopama i KIF bez računanja
                            </h3>
                            <p className="text-sm leading-relaxed text-ink-muted lg:text-base">
                                Prihod po mjesecima, top klijenti, starenje potraživanja. Izvoz u CSV i PDF za knjigovođu.
                            </p>
                            <div className="mt-1.5 flex items-end gap-2 lg:mt-3 lg:gap-2.5" aria-hidden>
                                {[36, 58, 47, 80, 65, 100].map((h, i) => (
                                    <span
                                        key={i}
                                        className={`w-[22px] rounded-[5px] lg:w-7 lg:rounded-md ${i === 5 ? "bg-brand" : "bg-white"}`}
                                        style={{ height: `${h}px` }}
                                    />
                                ))}
                            </div>
                        </article>

                        <article className="flex flex-col gap-2 rounded-[20px] border border-line bg-white p-5 lg:gap-3.5 lg:rounded-3xl lg:p-9">
                            <Oznaka>KATALOG I KLIJENTI</Oznaka>
                            <h3 className="font-display text-[19px] font-semibold leading-tight tracking-[-0.3px] lg:text-[32px] lg:tracking-[-0.8px]">
                                Uvoz iz Excela za par minuta
                            </h3>
                            <p className="hidden text-base leading-relaxed text-ink-muted lg:block">
                                Klijenti i proizvodi preko CSV-a, brza pretraga pri unosu stavki.
                            </p>
                        </article>

                        <article className="flex flex-col gap-2 rounded-[20px] bg-accent p-5 lg:gap-3.5 lg:rounded-3xl lg:p-9">
                            <p className="text-xs font-semibold tracking-[0.6px] text-ink">VIŠE FIRMI</p>
                            <h3 className="font-display text-[19px] font-semibold leading-tight tracking-[-0.3px] lg:text-[32px] lg:tracking-[-0.8px]">
                                Jedan nalog, više preduzeća
                            </h3>
                            <p className="hidden text-base leading-relaxed text-ink-muted lg:block">
                                Za vlasnike sa više firmi i knjigovođe. Svaka firma ima svoje brojeve, račune i logo.
                            </p>
                        </article>
                    </div>
                </section>

                {/* CIJENE */}
                <section id="cijene" className="scroll-mt-6 bg-white">
                    <div className={`${KONTEJNER} flex flex-col gap-7 py-16 lg:gap-14 lg:py-28`}>
                        <NaslovSekcije
                            oznaka="CIJENE"
                            naslov="Počnite besplatno. Platite kad porastete."
                            podnaslov={`Svaki nalog dobija ${PRO_TRIAL_DAYS} dana Professional plana. Nakon toga birate plan ili ostajete na besplatnom.`}
                        />
                        <div className="grid items-start gap-3 md:grid-cols-2 lg:gap-5 xl:grid-cols-4">
                            {PLANS_ORDER.map((tier) => {
                                const plan = PLAN_DEFS[tier];
                                const istaknut = Boolean(plan.istaknuto);
                                const period =
                                    plan.cenaMesecno == null ? null : plan.cenaMesecno === 0 ? "zauvijek" : "/ mjesečno";
                                const cta = PLAN_CTA[tier];
                                return (
                                    <article
                                        key={tier}
                                        className={`flex flex-col gap-5 rounded-3xl px-7 py-8 ${
                                            istaknut ? "order-first bg-ink text-white md:order-none" : "border border-line bg-white"
                                        } ${tier === "enterprise" ? "hidden md:flex" : ""}`}
                                    >
                                        <h3 className="font-display text-[22px] font-semibold tracking-[-0.3px]">{plan.naziv}</h3>
                                        <p className="flex items-baseline gap-1.5">
                                            <span className="font-display text-[52px] font-bold leading-none tracking-[-1.5px]">{plan.cenaTekst}</span>
                                            {period ? (
                                                <span className={`text-sm ${istaknut ? "text-ink-subtle" : "text-ink-muted"}`}>{period}</span>
                                            ) : null}
                                        </p>
                                        <p className={`text-sm ${istaknut ? "text-ink-subtle" : "text-ink-muted"}`}>
                                            {istaknut ? `Najpopularniji. ${plan.opis}` : plan.opis}
                                        </p>
                                        <LandingButton href={cta.href} vrsta={istaknut ? "accent" : "secondary"} velicina="m">
                                            {cta.label}
                                        </LandingButton>
                                        <ul className="flex flex-col gap-2.5 text-sm">
                                            {plan.features.map((f) => (
                                                <li key={f} className="flex gap-2.5">
                                                    <span aria-hidden className={istaknut ? "text-accent" : "text-brand"}>
                                                        ✓
                                                    </span>
                                                    {f}
                                                </li>
                                            ))}
                                        </ul>
                                    </article>
                                );
                            })}
                        </div>
                        <Link href="mailto:podrska@fakturaone.app" className="text-center text-[15px] font-medium text-brand md:hidden">
                            Enterprise i agencije: kontaktirajte nas →
                        </Link>
                    </div>
                </section>

                {/* PITANJA */}
                <section id="pitanja" className={`${KONTEJNER} grid scroll-mt-6 gap-5 pb-12 pt-16 lg:grid-cols-[380px_1fr] lg:gap-20 lg:py-28`}>
                    <div className="flex flex-col gap-3 lg:gap-4">
                        <Oznaka>ČESTA PITANJA</Oznaka>
                        <h2 className="font-display text-[32px] font-bold leading-[1.1] tracking-[-0.8px] lg:text-[52px] lg:leading-[1.06] lg:tracking-[-1.5px]">
                            Pitanja koja čujemo najčešće
                        </h2>
                        <p className="hidden max-w-[360px] text-base text-ink-muted lg:block">
                            Niste našli odgovor? Pišite nam na{" "}
                            <a href="mailto:podrska@fakturaone.app" className="text-brand hover:underline">
                                podrska@fakturaone.app
                            </a>
                        </p>
                    </div>
                    <div>
                        {PITANJA.map((p, i) => (
                            <details key={p.pitanje} open={i === 0} className="group border-b border-line py-[18px] lg:py-6">
                                <summary className="flex cursor-pointer list-none items-start justify-between gap-3 [&::-webkit-details-marker]:hidden">
                                    <span className="text-base font-medium lg:font-display lg:text-xl lg:font-semibold lg:tracking-[-0.3px]">
                                        {p.pitanje}
                                    </span>
                                    <span aria-hidden className="font-display text-xl font-semibold leading-none text-brand">
                                        <span className="group-open:hidden">+</span>
                                        <span className="hidden group-open:inline">–</span>
                                    </span>
                                </summary>
                                <p className="mt-2.5 text-[15px] leading-relaxed text-ink-muted lg:text-base">{p.odgovor}</p>
                            </details>
                        ))}
                    </div>
                </section>

                {/* CTA */}
                <section className={`${KONTEJNER} pb-12 lg:pb-28`}>
                    <div className="flex flex-col gap-3.5 rounded-3xl bg-ink px-7 py-9 lg:flex-row lg:items-center lg:justify-between lg:rounded-[32px] lg:p-[72px]">
                        <div className="flex flex-col gap-3.5 lg:gap-4">
                            <h2 className="max-w-[620px] font-display text-[32px] font-bold leading-[1.1] tracking-[-0.8px] text-white lg:text-[52px] lg:leading-[1.06] lg:tracking-[-1.5px]">
                                Prva faktura za manje od minute.
                            </h2>
                            <p className="max-w-[560px] text-base text-ink-subtle lg:text-xl">
                                Registracija traje 30 sekundi. {PRO_TRIAL_DAYS} dana Professional plana je na nama.
                            </p>
                        </div>
                        <LandingButton href="/registracija" vrsta="accent" className="mt-1 lg:mt-0 lg:shrink-0">
                            Počnite besplatno
                        </LandingButton>
                    </div>
                </section>
            </main>

            <LandingFooter />
        </div>
    );
}
