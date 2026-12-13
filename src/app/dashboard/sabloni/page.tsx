import Link from "next/link";
import DashboardHeader from "@/app/components/DashboardHeader";
import { ucitajSabloneList } from "@/app/dashboard/sabloni/actions";
import SabloniLista from "@/app/dashboard/sabloni/SabloniLista";
import { TIP_DOKUMENTA_META } from "@/lib/tipDokumenta";

export default async function SabloniPage() {
  let sabloni: Awaited<ReturnType<typeof ucitajSabloneList>> = [];
  try {
    sabloni = await ucitajSabloneList();
  } catch {
    sabloni = [];
  }

  return (
    <>
      <DashboardHeader
        title="Šabloni"
        subtitle="Sačuvajte česte dokumente i koristite ih jednim klikom"
        rightContent={
          <Link
            href="/dashboard/sabloni/novi"
            className="bg-brand hover:bg-brand-strong text-white text-sm font-medium py-2 px-3 sm:px-4 rounded-full transition-colors shadow-sm"
          >
            Novi šablon
          </Link>
        }
      />
      <main className="flex-1 px-5 pb-12 pt-6 sm:px-8 lg:px-10 lg:pt-8 overflow-y-auto min-w-0">
        {sabloni.length === 0 ? (
          <div className="rounded-xl border border-dashed border-line bg-white p-10 text-center">
            <p className="text-fcrna font-medium">Nema šablona</p>
            <p className="text-sm text-ink-muted mt-1">
              Kreirajte šablon za ponavljajuće usluge (npr. mjesečni najam).
            </p>
            <Link
              href="/dashboard/sabloni/novi"
              className="inline-flex mt-4 text-sm font-semibold text-fplava hover:underline"
            >
              Kreiraj prvi šablon
            </Link>
          </div>
        ) : (
          <SabloniLista
            sabloni={sabloni.map((s) => ({
              ...s,
              tipNaziv: TIP_DOKUMENTA_META[s.tipDokumenta].naziv,
            }))}
          />
        )}
      </main>
    </>
  );
}
