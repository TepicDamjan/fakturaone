import DashboardHeader from "@/app/components/DashboardHeader";
import IzvjestajiFilter from "@/app/dashboard/izvjestaji/IzvjestajiFilter";
import IzvjestajiKpi from "@/app/dashboard/izvjestaji/IzvjestajiKpi";
import IzvjestajiNeplacene from "@/app/dashboard/izvjestaji/IzvjestajiNeplacene";
import IzvjestajiPlanGate from "@/app/dashboard/izvjestaji/IzvjestajiPlanGate";
import IzvjestajiPrihodChart from "@/app/dashboard/izvjestaji/IzvjestajiPrihodChart";
import IzvjestajiTopKlijenti from "@/app/dashboard/izvjestaji/IzvjestajiTopKlijenti";
import IzvjestajiPdv from "@/app/dashboard/izvjestaji/IzvjestajiPdv";
import IzvjestajiAging from "@/app/dashboard/izvjestaji/IzvjestajiAging";
import IzvjestajiKif from "@/app/dashboard/izvjestaji/IzvjestajiKif";
import IzvjestajiExport from "@/app/dashboard/izvjestaji/IzvjestajiExport";
import { fetchIzvjestajSnapshot } from "@/lib/izvjestaji.server";
import { formatIzvjestajIznos, parseIzvjestajPeriod } from "@/lib/izvjestaji";
import { proveriPristupIzvestajima } from "@/lib/pretplata.server";
import { createClient } from "@/utils/supabase/server";
import { redirect } from "next/navigation";

type PageProps = {
  searchParams: Promise<{ period?: string; od?: string; do?: string }>;
};

export default async function IzvjestajiPage({ searchParams }: PageProps) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const pristup = await proveriPristupIzvestajima(supabase, user.id);

  if (!pristup.ok) {
    return (
      <>
        <DashboardHeader
          title="Izvještaji"
          subtitle="Finansijski pregled fakturisanja i naplate"
        />
        <IzvjestajiPlanGate pretplata={pristup.pregled} />
      </>
    );
  }

  const sp = await searchParams;
  const period = parseIzvjestajPeriod(sp.period);
  const snapshot = await fetchIzvjestajSnapshot(sp.period, sp.od, sp.do);

  return (
    <>
      <DashboardHeader
        title="Izvještaji"
        subtitle="Finansijski pregled fakturisanja i naplate"
        rightContent={
          <IzvjestajiExport period={period} od={sp.od} doo={sp.do} />
        }
      />

      <main className="flex-1 px-5 pb-12 pt-6 sm:px-8 lg:px-10 lg:pt-8 overflow-y-auto w-full max-w-[1600px] mx-auto">
        <IzvjestajiFilter
          aktivni={period}
          periodLabel={snapshot.range.label}
          od={sp.od}
          doo={sp.do}
        />

        <IzvjestajiKpi kpi={snapshot.kpi} valuta={snapshot.valuta} />

        <div className="mt-6">
          <IzvjestajiPdv pdv={snapshot.pdv} valuta={snapshot.valuta} />
        </div>

        {snapshot.pdvPoStopi.length > 0 ? (
          <p className="text-sm text-ink-muted mt-3">
            PDV po stopi:{" "}
            {snapshot.pdvPoStopi
              .map(
                (s) =>
                  `${s.stopa}% → ${formatIzvjestajIznos(s.pdvIznos, snapshot.valuta)}`
              )
              .join(" · ")}
          </p>
        ) : null}

        <div className="mt-6">
          <IzvjestajiAging buckets={snapshot.aging} valuta={snapshot.valuta} />
        </div>

        <p className="text-sm text-ink-muted mt-6 mb-4">
          Broj faktura u periodu:{" "}
          <span className="font-semibold text-fcrna">
            {snapshot.kpi.brojFaktura}
          </span>
        </p>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-2">
          <div className="lg:col-span-2">
            <IzvjestajiPrihodChart
              poMesecu={snapshot.poMesecu}
              valuta={snapshot.valuta}
            />
          </div>
          <div>
            <IzvjestajiTopKlijenti
              redovi={snapshot.topKlijenti}
              valuta={snapshot.valuta}
            />
          </div>
        </div>

        <div className="mt-8">
          <IzvjestajiNeplacene
            fakture={snapshot.neplacene}
            valuta={snapshot.valuta}
          />
        </div>

        <div className="mt-8">
          <IzvjestajiKif redovi={snapshot.kif} valuta={snapshot.valuta} />
        </div>
      </main>
    </>
  );
}
