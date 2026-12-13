import AuthPageShell from "@/app/components/auth/AuthPageShell";
import ZaboravljenaLozinkaForma from "./ZaboravljenaLozinkaForma";

export default async function ZaboravljenaLozinkaPage({
  searchParams,
}: {
  searchParams: Promise<{ greska?: string }>;
}) {
  const { greska } = await searchParams;
  return (
    <AuthPageShell panel="lozinka" topLink={{ pitanje: "Sjetili ste se?", label: "Prijavite se", href: "/login" }}>
      <ZaboravljenaLozinkaForma linkIstekao={greska === "link"} />
    </AuthPageShell>
  );
}
