import Link from "next/link";
import type { PretplataPregled } from "@/lib/pretplata.types";
import { PRO_TRIAL_DAYS, isUnlimited } from "@/lib/plans";

type Props = {
  pretplata: PretplataPregled;
};

function usagePercent(used: number, max: number): number {
  if (isUnlimited(max) || max === 0) return 0;
  return Math.min(100, Math.round((used / max) * 100));
}

export default function PlanUsageBanner({ pretplata }: Props) {
  const { limits, usage, isTrial, trialDaysLeft, tierLabel } = pretplata;
  const docMax = limits.dokumentiMesecno;
  const docUsed = usage.dokumentiMesecno;
  const docLimited = !isUnlimited(docMax);
  const docNearLimit = docLimited && docUsed >= docMax - 2;
  const docAtLimit = docLimited && docUsed >= docMax;

  const showTrial = isTrial && trialDaysLeft != null;
  const showDocWarning = docNearLimit || docAtLimit;

  if (!showTrial && !showDocWarning && pretplata.tier !== "starter") {
    return null;
  }

  return (
    <div className="mx-5 mt-4 space-y-2 sm:mx-8 lg:mx-10">
      {showTrial ? (
        <div className="rounded-2xl bg-brand-soft px-5 py-3.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <p className="text-sm text-brand-strong">
            <span className="font-semibold">Besplatan {tierLabel} plan</span>
            {" · "}
            {trialDaysLeft === 0
              ? "Ističe danas"
              : `Još ${trialDaysLeft} od ${PRO_TRIAL_DAYS} ${trialDaysLeft === 1 ? "dana" : "dana"} besplatno`}
          </p>
          <Link
            href="/dashboard/nadogradi"
            className="text-sm font-semibold text-fplava hover:text-brand-strong shrink-0"
          >
            Izaberi plan →
          </Link>
        </div>
      ) : null}

      {showDocWarning ? (
        <div
          className={`rounded-2xl border px-5 py-3.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 ${
            docAtLimit
              ? "border-amber-300 bg-amber-50"
              : "border-line bg-white"
          }`}
        >
          <div className="min-w-0 flex-1">
            <p className="text-sm text-fcrna">
              {docAtLimit ? (
                <>
                  <span className="font-semibold">Dostigli ste mesečni limit</span> —{" "}
                  {docUsed}/{docMax} dokumenata na {tierLabel} planu.
                </>
              ) : (
                <>
                  Iskoristili ste{" "}
                  <span className="font-semibold">
                    {docUsed}/{docMax}
                  </span>{" "}
                  dokumenata ovog meseca.
                </>
              )}
            </p>
            {docLimited ? (
              <div className="mt-2 h-1.5 rounded-full bg-line overflow-hidden max-w-xs">
                <div
                  className={`h-full rounded-full transition-all ${
                    docAtLimit ? "bg-amber-500" : "bg-fplava"
                  }`}
                  style={{ width: `${usagePercent(docUsed, docMax)}%` }}
                />
              </div>
            ) : null}
          </div>
          <Link
            href="/dashboard/nadogradi"
            className="text-sm font-semibold text-fplava hover:text-brand-strong shrink-0"
          >
            Nadogradi plan →
          </Link>
        </div>
      ) : null}

      {pretplata.tier === "starter" && !showDocWarning && !showTrial ? (
        <div className="rounded-2xl border border-line bg-white px-5 py-3.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <p className="text-sm text-ink-muted">
            Koristite <span className="font-semibold text-fcrna">Starter</span> plan
            sa ograničenjima. Nadogradite za pun pristup.
          </p>
          <Link
            href="/dashboard/nadogradi"
            className="text-sm font-semibold text-fplava hover:text-brand-strong shrink-0"
          >
            Pogledaj planove →
          </Link>
        </div>
      ) : null}
    </div>
  );
}
