import StatusPill, { type StatusPillVrsta } from '@/app/components/landing/StatusPill';
import { PRO_TRIAL_DAYS } from '@/lib/plans';

const PRIMJER: { klijent: string; broj: string; iznos: string; status: StatusPillVrsta }[] = [
    { klijent: 'Studio Neretva d.o.o.', broj: 'FAK-2027-0142', iznos: '1.156,40 KM', status: 'videno' },
    { klijent: 'Pekara Kod Mire', broj: 'FAK-2027-0141', iznos: '340,00 KM', status: 'placeno' },
    { klijent: 'Hotel Vrbas', broj: 'FAK-2027-0139', iznos: '5.400,00 KM', status: 'ceka' },
];

const TEKST = {
    prijava: {
        oznaka: 'DOBRO DOŠLI NAZAD',
        naslov: 'Vaše fakture vas čekaju.',
        opis: 'Pogledajte ko je otvorio fakturu, ko je platio i kome treba poslati podsjetnik.',
    },
    lozinka: {
        oznaka: 'SIGURNOST NALOGA',
        naslov: 'Nova lozinka za par sekundi.',
        opis: 'Link stiže na vaš email i važi samo jednom. Vaše fakture i podaci ostaju netaknuti.',
    },
    registracija: {
        oznaka: `${PRO_TRIAL_DAYS} DANA PRO BESPLATNO`,
        naslov: 'Prva faktura za manje od minute.',
        opis: 'KM, PDV po stopama, JIB i QR uplatnica, spremno od prvog dana.',
    },
} as const;

/** Desni brend panel na stranicama za prijavu i registraciju (vidljiv od lg). */
export default function AuthMarketingPanel({ varijanta }: { varijanta: 'prijava' | 'registracija' | 'lozinka' }) {
    const t = TEKST[varijanta];
    return (
        <aside className="hidden p-3 lg:block" aria-hidden>
            <div className="relative flex h-full min-h-[640px] flex-col justify-between overflow-hidden rounded-[28px] bg-ink p-12 xl:p-16">
                <div className="pointer-events-none absolute -right-24 -top-24 size-[360px] rounded-full bg-brand/40 blur-3xl" />
                <div className="pointer-events-none absolute -bottom-20 -left-10 size-[220px] rounded-[48px] bg-accent/20 blur-2xl" />

                <div className="relative flex flex-col gap-4">
                    <p className="text-xs font-semibold tracking-[0.6px] text-accent">{t.oznaka}</p>
                    <h2 className="max-w-[480px] font-display text-[44px] font-bold leading-[1.05] tracking-[-1.4px] text-white xl:text-[52px]">
                        {t.naslov}
                    </h2>
                    <p className="max-w-[440px] text-lg leading-relaxed text-ink-subtle">{t.opis}</p>
                </div>

                <div className="relative mt-10 flex flex-col gap-2.5">
                    {PRIMJER.map((r) => (
                        <div
                            key={r.broj}
                            className="flex items-center justify-between gap-4 rounded-2xl bg-white/[0.06] px-5 py-4 ring-1 ring-white/10"
                        >
                            <div className="min-w-0">
                                <p className="truncate text-[15px] font-medium text-white">{r.klijent}</p>
                                <p className="text-[13px] text-ink-subtle">{r.broj}</p>
                            </div>
                            <div className="flex items-center gap-4">
                                <span className="text-[15px] font-medium tabular-nums text-white">{r.iznos}</span>
                                <StatusPill vrsta={r.status} />
                            </div>
                        </div>
                    ))}
                </div>

                <ul className="relative mt-10 flex flex-wrap gap-x-6 gap-y-2 text-sm text-ink-subtle">
                    <li>✓ Bez kartice</li>
                    <li>✓ Otkažite bilo kad</li>
                    <li>✓ Napravljeno u BiH</li>
                </ul>
            </div>
        </aside>
    );
}
