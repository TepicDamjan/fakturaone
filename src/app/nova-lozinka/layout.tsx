import type { Metadata } from "next";
import { NOINDEX_ROBOTS } from "@/lib/site";

export const metadata: Metadata = {
  title: "Nova lozinka",
  robots: NOINDEX_ROBOTS,
};

export default function NovaLozinkaLayout({ children }: { children: React.ReactNode }) {
  return children;
}
