import type { ButtonHTMLAttributes } from 'react';

type AuthSubmitButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
    showArrow?: boolean;
};

export default function AuthSubmitButton({
    children,
    showArrow = true,
    className = '',
    type = 'submit',
    ...props
}: AuthSubmitButtonProps) {
    return (
        <button
            type={type}
            className={`group flex h-12 w-full items-center justify-center gap-2 rounded-full bg-brand text-[15px] font-medium text-white transition hover:bg-brand-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand disabled:cursor-not-allowed disabled:opacity-60 ${className}`}
            {...props}
        >
            {children}
            {showArrow ? (
                <span aria-hidden className="auth-btn-arrow leading-none">
                    →
                </span>
            ) : null}
        </button>
    );
}
