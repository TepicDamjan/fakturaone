import type { Metadata } from "next";
import { NOINDEX_ROBOTS } from "@/lib/site";

export const metadata: Metadata = {
  title: "Zaboravljena lozinka",
  robots: NOINDEX_ROBOTS,
};

export default function ZaboravljenaLozinkaLayout({ children }: { children: React.ReactNode }) {
  return children;
}
