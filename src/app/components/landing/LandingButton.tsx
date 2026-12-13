import Link from "next/link";

type Vrsta = "primary" | "dark" | "secondary" | "accent";

const VRSTE: Record<Vrsta, string> = {
  primary: "bg-brand text-white hover:bg-brand-strong",
  dark: "bg-ink text-white hover:bg-ink/90",
  secondary: "border border-line bg-white text-ink hover:border-ink-subtle",
  accent: "bg-accent text-ink hover:brightness-95",
};

export default function LandingButton({
  href,
  vrsta = "primary",
  velicina = "l",
  className = "",
  children,
}: {
  href: string;
  vrsta?: Vrsta;
  velicina?: "l" | "m";
  className?: string;
  children: React.ReactNode;
}) {
  const size = velicina === "l" ? "px-6 py-[15px] text-[15px]" : "px-4 py-2.5 text-sm";
  return (
    <Link
      href={href}
      className={`inline-flex items-center justify-center rounded-full font-medium leading-none transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand ${size} ${VRSTE[vrsta]} ${className}`}
    >
      {children}
    </Link>
  );
}
