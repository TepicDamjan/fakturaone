import React from 'react';

interface DashboardHeaderProps {
    title: string;
    subtitle?: string;
    /** Mala oznaka iznad naslova (npr. datum ili sekcija). */
    eyebrow?: string;
    rightContent?: React.ReactNode;
}

export default function DashboardHeader({ title, subtitle, eyebrow, rightContent }: DashboardHeaderProps) {
    return (
        <header className="w-full shrink-0 px-5 pt-5 sm:px-8 lg:px-10 lg:pt-9">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                <div className="min-w-0">
                    {eyebrow ? (
                        <p className="mb-1.5 text-xs font-semibold tracking-[0.6px] text-brand">{eyebrow}</p>
                    ) : null}
                    <h1 className="font-display text-[30px] font-bold leading-[1.05] tracking-[-0.9px] text-ink sm:text-[36px] lg:text-[44px] lg:tracking-[-1.2px]">
                        {title}
                    </h1>
                    {subtitle ? <p className="mt-2 line-clamp-2 text-[15px] text-ink-muted">{subtitle}</p> : null}
                </div>

                {rightContent ? (
                    <div className="flex shrink-0 flex-wrap items-center gap-2 sm:justify-end sm:gap-3">{rightContent}</div>
                ) : null}
            </div>
        </header>
    );
}
