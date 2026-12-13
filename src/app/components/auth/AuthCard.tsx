import type { ReactNode } from 'react';

interface AuthCardProps {
    eyebrow?: string;
    title: string;
    subtitle: string;
    children: ReactNode;
}

export default function AuthCard({ eyebrow, title, subtitle, children }: AuthCardProps) {
    return (
        <div className="w-full">
            <div className="auth-reveal auth-reveal-delay-1 flex flex-col gap-3">
                {eyebrow ? <p className="text-xs font-semibold tracking-[0.6px] text-brand">{eyebrow}</p> : null}
                <h1 className="font-display text-[34px] font-bold leading-[1.08] tracking-[-1px] text-ink sm:text-[40px]">
                    {title}
                </h1>
                <p className="text-[15px] leading-relaxed text-ink-muted sm:text-base">{subtitle}</p>
            </div>
            <div className="mt-8">{children}</div>
        </div>
    );
}
