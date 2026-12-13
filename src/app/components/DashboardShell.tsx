"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import DashboardSidebar from "@/app/components/DashboardSidebar";
import BrandLogo from "@/app/components/landing/BrandLogo";
import PlanUsageBanner from "@/app/components/PlanUsageBanner";
import { DashboardNavContext } from "@/app/components/DashboardNavContext";
import { shouldHideDashboardSidebar } from "@/lib/dashboardNav";
import { ToastProvider } from "@/app/components/toast/ToastContext";
import type { AktivnaFirmaPregled } from "@/app/components/DashboardSidebar";
import type { PretplataPregled } from "@/lib/pretplata.types";

export default function DashboardShell({
  children,
  aktivnaFirma = null,
  pretplata,
  brojKasnih = 0,
}: {
  children: React.ReactNode;
  aktivnaFirma?: AktivnaFirmaPregled;
  pretplata: PretplataPregled;
  brojKasnih?: number;
}) {
  const pathname = usePathname();
  const sidebarHidden = shouldHideDashboardSidebar(pathname);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!mobileOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [mobileOpen]);

  return (
    <ToastProvider>
    <DashboardNavContext.Provider
      value={{
        sidebarHidden,
        mobileOpen,
        openMobileMenu: () => setMobileOpen(true),
        closeMobileMenu: () => setMobileOpen(false),
      }}
    >
      <div className="flex h-dvh min-h-0 w-full bg-paper font-sans text-ink">
        {!sidebarHidden ? (
          <DashboardSidebar
            mobileOpen={mobileOpen}
            onMobileClose={() => setMobileOpen(false)}
            aktivnaFirma={aktivnaFirma}
            pretplata={pretplata}
            brojKasnih={brojKasnih}
          />
        ) : null}
        <div className="flex min-w-0 flex-1 flex-col overflow-y-auto">
          {!sidebarHidden ? (
            <div className="flex items-center justify-between px-5 pt-5 sm:px-8 lg:hidden">
              <BrandLogo />
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                className="rounded-full border border-line bg-white px-4 py-2 text-sm font-medium text-ink"
                aria-label="Otvori meni"
                aria-expanded={mobileOpen}
              >
                Meni
              </button>
            </div>
          ) : null}
          {!sidebarHidden ? <PlanUsageBanner pretplata={pretplata} /> : null}
          {children}
        </div>
      </div>
    </DashboardNavContext.Provider>
    </ToastProvider>
  );
}
