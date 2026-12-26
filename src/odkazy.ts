/** Propustí jen bezpečné adresy. */
export function adresa(url?: string | null): string | undefined {
  const u = url?.trim();
  return u && /^(https?:\/\/|mailto:|tel:|\/(?!\/)|#)/i.test(u) ? u : undefined;
}
export const jeVnejsi = (url?: string) => !!url && /^https?:/i.test(url);
export const radky = (t?: string | null) => (t ?? '').split('\n').map((r) => r.trim()).filter(Boolean);
