import Link from 'next/link';
import type { ReactNode } from 'react';
import BrandLogo from '@/app/components/landing/BrandLogo';
import AuthMarketingPanel from './AuthMarketingPanel';

interface AuthPageShellProps {
    children: ReactNode;
    /** Link u gornjem desnom uglu, npr. ka registraciji sa stranice za prijavu. */
    topLink?: { pitanje: string; label: string; href: string };
    panel: 'prijava' | 'registracija' | 'lozinka';
}

export default function AuthPageShell({ children, topLink, panel }: AuthPageShellProps) {
    const year = new Date().getFullYear();

    return (
        <section className="grid min-h-dvh bg-paper font-sans text-ink lg:grid-cols-[1fr_minmax(0,1fr)]">
            <div className="flex flex-col px-5 py-5 sm:px-10 lg:px-16 lg:py-8">
                <header className="flex items-center justify-between gap-4">
                    <BrandLogo />
                    {topLink ? (
                        <p className="hidden text-sm text-ink-muted sm:block">
                            {topLink.pitanje}{' '}
                            <Link href={topLink.href} className="font-medium text-ink hover:text-brand">
                                {topLink.label}
                            </Link>
                        </p>
                    ) : null}
                </header>

                <div className="flex flex-1 items-center justify-center py-10 lg:py-12">
                    <div className="w-full max-w-[420px]">{children}</div>
                </div>

                <footer className="flex flex-wrap items-center justify-between gap-3 text-[13px] text-ink-subtle">
                    <p>&copy; {year} FakturaOne</p>
                    <nav className="flex gap-4">
                        <Link href="/uslovi-koriscenja" className="hover:text-ink">
                            Uslovi
                        </Link>
                        <Link href="/politika-privatnosti" className="hover:text-ink">
                            Privatnost
                        </Link>
                        <Link href="/pomoc" className="hover:text-ink">
                            Pomoć
                        </Link>
                    </nav>
                </footer>
            </div>

            <AuthMarketingPanel varijanta={panel} />
        </section>
    );
}
