'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import BrandLogo from '@/app/components/landing/BrandLogo';
import { logout } from '@/app/login/actions';
import { useAuthUser } from '@/lib/useAuthUser';
import { initialsFromFirma } from '@/lib/firma';
import type { PretplataPregled } from '@/lib/pretplata.types';
import { PRO_TRIAL_DAYS } from '@/lib/plans';

export type AktivnaFirmaPregled = {
    naziv: string;
    logoUrl: string | null;
    pib?: string | null;
} | null;

type NavStavka = { href: string; label: string; ikona: string; tacno?: boolean };

const NAV: NavStavka[] = [
    { href: '/dashboard', label: 'Komandna tabla', tacno: true, ikona: 'M4 4h6v8H4zM14 4h6v5h-6zM14 13h6v7h-6zM4 16h6v4H4z' },
    { href: '/dashboard/fakture', label: 'Fakture', ikona: 'M14 3H7a2 2 0 00-2 2v14a2 2 0 002 2h10a2 2 0 002-2V8l-5-5zM14 3v5h5M9 13h6M9 17h4' },
    { href: '/dashboard/klijenti', label: 'Klijenti', ikona: 'M16 20v-1.5a3.5 3.5 0 00-3.5-3.5h-5A3.5 3.5 0 004 18.5V20M10 11a3.5 3.5 0 100-7 3.5 3.5 0 000 7zM20 20v-1.5a3.5 3.5 0 00-2.5-3.35M15.5 4.15a3.5 3.5 0 010 6.7' },
    { href: '/dashboard/proizvodi', label: 'Proizvodi', ikona: 'M20 7.5l-8-4.5-8 4.5v9l8 4.5 8-4.5v-9zM4 7.5l8 4.5 8-4.5M12 12v9' },
    { href: '/dashboard/sabloni', label: 'Šabloni', ikona: 'M4 4h16v6H4zM4 14h7v6H4zM15 14h5v6h-5z' },
    { href: '/dashboard/ponavljajuce', label: 'Ponavljajuće', ikona: 'M17 2l3 3-3 3M4 11V9a4 4 0 014-4h12M7 22l-3-3 3-3M20 13v2a4 4 0 01-4 4H4' },
    { href: '/dashboard/izvjestaji', label: 'Izvještaji', ikona: 'M5 20V12M12 20V4M19 20v-6' },
    { href: '/dashboard/podesavanja', label: 'Podešavanja', ikona: 'M12 15a3 3 0 100-6 3 3 0 000 6zM19.4 15a1.7 1.7 0 00.3 1.8l.1.1a2 2 0 11-2.8 2.8l-.1-.1a1.7 1.7 0 00-1.8-.3 1.7 1.7 0 00-1 1.5V21a2 2 0 11-4 0v-.1a1.7 1.7 0 00-1.1-1.5 1.7 1.7 0 00-1.8.3l-.1.1a2 2 0 11-2.8-2.8l.1-.1a1.7 1.7 0 00.3-1.8 1.7 1.7 0 00-1.5-1H3a2 2 0 110-4h.1a1.7 1.7 0 001.5-1.1 1.7 1.7 0 00-.3-1.8l-.1-.1a2 2 0 112.8-2.8l.1.1a1.7 1.7 0 001.8.3H9a1.7 1.7 0 001-1.5V3a2 2 0 114 0v.1a1.7 1.7 0 001 1.5 1.7 1.7 0 001.8-.3l.1-.1a2 2 0 112.8 2.8l-.1.1a1.7 1.7 0 00-.3 1.8V9a1.7 1.7 0 001.5 1H21a2 2 0 110 4h-.1a1.7 1.7 0 00-1.5 1z' },
];

function Ikona({ d, className = '' }: { d: string; className?: string }) {
    return (
        <svg viewBox="0 0 24 24" fill="none" className={`size-[18px] shrink-0 ${className}`} aria-hidden>
            <path d={d} stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
    );
}

type DashboardSidebarProps = {
    mobileOpen?: boolean;
    onMobileClose?: () => void;
    aktivnaFirma?: AktivnaFirmaPregled;
    pretplata: PretplataPregled;
    brojKasnih?: number;
};

function PlanKartica({ pretplata, onNavigate }: { pretplata: PretplataPregled; onNavigate?: () => void }) {
    if (pretplata.isTrial) {
        const ostalo = Math.max(0, pretplata.trialDaysLeft ?? 0);
        const proslo = Math.min(100, Math.round(((PRO_TRIAL_DAYS - ostalo) / PRO_TRIAL_DAYS) * 100));
        return (
            <div className="rounded-2xl bg-brand-soft p-4">
                <p className="text-xs font-semibold tracking-[0.6px] text-brand">{pretplata.tierLabel.toUpperCase()} PROBA</p>
                <p className="mt-1 text-sm text-ink">
                    {ostalo === 1 ? 'Još 1 dan' : `Još ${ostalo} dana`} punog pristupa.
                </p>
                <div className="mt-3 h-1.5 rounded-full bg-white">
                    <div className="h-1.5 rounded-full bg-brand" style={{ width: `${proslo}%` }} />
                </div>
                <Link href="/dashboard/nadogradi" onClick={onNavigate} className="mt-3 inline-block text-sm font-medium text-brand hover:text-brand-strong">
                    Izaberite plan →
                </Link>
            </div>
        );
    }
    if (pretplata.tier === 'starter') {
        return (
            <div className="rounded-2xl bg-accent p-4">
                <p className="text-xs font-semibold tracking-[0.6px] text-ink">STARTER</p>
                <p className="mt-1 text-sm text-ink">Neograničene fakture i slanje emailom uz Professional.</p>
                <Link href="/dashboard/nadogradi" onClick={onNavigate} className="mt-3 inline-block text-sm font-medium text-ink underline-offset-2 hover:underline">
                    Nadogradite →
                </Link>
            </div>
        );
    }
    return null;
}

function SidebarContent({
    onNavigate,
    aktivnaFirma,
    pretplata,
    brojKasnih = 0,
}: {
    onNavigate?: () => void;
    aktivnaFirma?: AktivnaFirmaPregled;
    pretplata: PretplataPregled;
    brojKasnih?: number;
}) {
    const pathname = usePathname();
    const { ime, email, loading } = useAuthUser();
    const inicijali = initialsFromFirma(ime ?? email ?? '?');

    return (
        <div className="flex h-full w-full flex-col justify-between gap-8">
            <div className="flex flex-col gap-7">
                <div className="px-2">
                    <BrandLogo />
                </div>

                <Link
                    href="/izbor-firme"
                    onClick={onNavigate}
                    className="group flex items-center gap-3 rounded-2xl bg-paper p-3 transition hover:bg-line/60"
                    title="Promijeni preduzeće"
                >
                    {aktivnaFirma?.logoUrl ? (
                        <span className="flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-[10px] border border-line bg-white">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={aktivnaFirma.logoUrl} alt="" className="h-full w-full object-cover" />
                        </span>
                    ) : (
                        <span className="flex size-9 shrink-0 items-center justify-center rounded-[10px] bg-ink text-xs font-semibold text-accent">
                            {aktivnaFirma ? initialsFromFirma(aktivnaFirma.naziv) : '+'}
                        </span>
                    )}
                    <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-semibold text-ink">
                            {aktivnaFirma?.naziv ?? 'Izaberite preduzeće'}
                        </span>
                        <span className="block truncate text-xs text-ink-subtle">
                            {aktivnaFirma?.pib ? `PIB ${aktivnaFirma.pib}` : 'Promijeni preduzeće'}
                        </span>
                    </span>
                    <Ikona d="M8 9l4-4 4 4M16 15l-4 4-4-4" className="size-4 text-ink-subtle group-hover:text-ink" />
                </Link>

                <nav className="flex flex-col gap-1" aria-label="Glavna navigacija">
                    {NAV.map((n) => {
                        const aktivno = n.tacno ? pathname === n.href : pathname.startsWith(n.href);
                        const kasni = n.href === '/dashboard/fakture' && brojKasnih > 0;
                        return (
                            <Link
                                key={n.href}
                                href={n.href}
                                onClick={onNavigate}
                                aria-current={aktivno ? 'page' : undefined}
                                className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-[15px] font-medium transition-colors ${
                                    aktivno ? 'bg-ink text-white' : 'text-ink-muted hover:bg-paper hover:text-ink'
                                }`}
                            >
                                <Ikona d={n.ikona} className={aktivno ? 'text-accent' : ''} />
                                {n.label}
                                {kasni ? (
                                    <span
                                        className={`ml-auto rounded-full px-2 py-0.5 text-xs font-semibold ${
                                            aktivno ? 'bg-white/15 text-white' : 'bg-late-soft text-late'
                                        }`}
                                        title={`${brojKasnih} faktura kasni`}
                                    >
                                        {brojKasnih}
                                    </span>
                                ) : null}
                            </Link>
                        );
                    })}
                </nav>
            </div>

            <div className="flex flex-col gap-3">
                <PlanKartica pretplata={pretplata} onNavigate={onNavigate} />
                <div className="flex items-center gap-3 px-2">
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-accent text-sm font-semibold text-ink">
                        {loading ? '' : inicijali}
                    </span>
                    <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-ink">{loading ? '…' : (ime ?? 'Korisnik')}</p>
                        <p className="truncate text-xs text-ink-subtle">{loading ? '' : (email ?? '')}</p>
                    </div>
                    <form action={logout}>
                        <button
                            type="submit"
                            className="rounded-full p-2 text-ink-subtle transition hover:bg-paper hover:text-ink"
                            aria-label="Odjava"
                            title="Odjava"
                        >
                            <Ikona d="M15 4h3a2 2 0 012 2v12a2 2 0 01-2 2h-3M10 17l-5-5 5-5M5 12h11" />
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
}

export default function DashboardSidebar({
    mobileOpen = false,
    onMobileClose,
    aktivnaFirma = null,
    pretplata,
    brojKasnih = 0,
}: DashboardSidebarProps) {
    const close = onMobileClose ?? (() => {});
    const panelClass = 'w-[264px] max-w-[85vw] h-full bg-white border-r border-line px-4 py-6';

    return (
        <>
            <aside className={`sticky top-0 hidden h-dvh shrink-0 overflow-y-auto lg:flex ${panelClass}`}>
                <SidebarContent aktivnaFirma={aktivnaFirma} pretplata={pretplata} brojKasnih={brojKasnih} />
            </aside>

            {mobileOpen ? (
                <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Navigacija">
                    <button type="button" className="absolute inset-0 bg-ink/40" aria-label="Zatvori meni" onClick={close} />
                    <aside className={`relative z-10 flex max-h-full flex-col overflow-y-auto shadow-xl ${panelClass}`}>
                        <button
                            type="button"
                            onClick={close}
                            className="absolute right-3 top-5 rounded-full p-2 text-ink-muted hover:bg-paper hover:text-ink"
                            aria-label="Zatvori meni"
                        >
                            <Ikona d="M18 6L6 18M6 6l12 12" />
                        </button>
                        <SidebarContent
                            onNavigate={close}
                            aktivnaFirma={aktivnaFirma}
                            pretplata={pretplata}
                            brojKasnih={brojKasnih}
                        />
                    </aside>
                </div>
            ) : null}
        </>
    );
}
