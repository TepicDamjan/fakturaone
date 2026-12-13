/**
 * Dozvoljava samo relativne putanje unutar aplikacije, da `next` iz linka
 * ne može odvesti korisnika na drugi domen (npr. "//zlo.com" ili "@zlo.com").
 */
export function bezbjedanNext(next: string | null | undefined, fallback: string): string {
  if (!next || !next.startsWith("/") || next.startsWith("//") || next.startsWith("/\\")) {
    return fallback;
  }
  return next;
}

export const NOVA_LOZINKA_PATH = "/nova-lozinka";
