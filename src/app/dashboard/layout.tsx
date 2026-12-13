import type { Metadata } from "next";
import DashboardShell from "@/app/components/DashboardShell";
import { NOINDEX_ROBOTS } from "@/lib/site";
import { fetchPodesavanjaFirme } from "@/lib/firma.server";
import {
  defaultPretplataPregled,
  fetchPretplataPregled,
  type PretplataPregled,
} from "@/lib/pretplata.server";
import { getAktivnaFirmaId } from "@/lib/aktivnaFirma.server";
import { createClient } from "@/utils/supabase/server";
import type { AktivnaFirmaPregled } from "@/app/components/DashboardSidebar";

export const metadata: Metadata = {
  robots: NOINDEX_ROBOTS,
};

export default async function DashboardLayout({
    children,
}: {
    children: React.ReactNode
}) {
    let aktivnaFirma: AktivnaFirmaPregled = null;
    let pretplata: PretplataPregled = defaultPretplataPregled();
    let brojKasnih = 0;

    try {
        const supabase = await createClient();
        const {
          data: { user },
        } = await supabase.auth.getUser();

        const { firma } = await fetchPodesavanjaFirme(supabase);
        if (firma?.naziv?.trim()) {
            aktivnaFirma = {
                naziv: firma.naziv.trim(),
                logoUrl: firma.logo_url,
                pib: firma.pib,
            };
        }

        const firmaId = await getAktivnaFirmaId();
        if (firmaId) {
          const { count } = await supabase
            .from("fakture_lista")
            .select("id", { count: "exact", head: true })
            .eq("firma_id", firmaId)
            .eq("status", "kasni");
          brojKasnih = count ?? 0;
        }

        if (user) {
          try {
            pretplata = await fetchPretplataPregled(supabase, user.id);
          } catch {
            /* tabela pretplate možda nije migrirana */
          }
        }
    } catch {
        aktivnaFirma = null;
    }

    return (
      <DashboardShell aktivnaFirma={aktivnaFirma} pretplata={pretplata} brojKasnih={brojKasnih}>
        {children}
      </DashboardShell>
    );
}
