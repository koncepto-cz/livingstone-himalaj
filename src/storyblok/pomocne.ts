type Asset = { filename?: string | null; alt?: string | null };
type Odkaz = { linktype?: string; url?: string | null; cached_url?: string | null; email?: string | null; anchor?: string | null };

const jeStoryblok = (url: string) => /^https:\/\/a(-[a-z]+)?\.storyblok(china)?\.(com|cn)\//.test(url);

/** Fotky ze Storybloku se zmenší a převedou na WebP jeho obrázkovou službou, místní zůstanou, jak jsou. */
export function zdroje(asset: Asset, sirky = [480, 900, 1400, 1920]) {
  const src = asset.filename ?? '';
  if (!jeStoryblok(src) || src.endsWith('.svg')) return { src, srcset: undefined };
  const v = (w: number) => `${src}/m/${w}x0`;
  return { src: v(sirky[sirky.length - 1]!), srcset: sirky.map((w) => `${v(w)} ${w}w`).join(', ') };
}

export function adresa(o?: Odkaz | null): string | undefined {
  if (!o) return undefined;
  if (o.linktype === 'email') return o.email ? `mailto:${o.email}` : undefined;
  const url = o.linktype === 'story' ? `/${(o.cached_url ?? '').replace(/^\/|\/$/g, '').replace(/^home$/, '')}` : o.url || o.cached_url;
  if (!url || /^\s*(javascript|data|vbscript):/i.test(url)) return undefined;
  return url + (o.anchor ? `#${o.anchor}` : '');
}

export const jeVnejsi = (url?: string) => !!url && /^https?:/.test(url);
export const barva = (b?: unknown) => `b-${b || 'bila'}`;
export const odstavce = (t?: string | null) => (t ?? '').split(/\n\s*\n/).filter(Boolean);
export const radky = (t?: string | null) => (t ?? '').split('\n').map((r) => r.trim()).filter(Boolean);

/** Storyblok ukládá datum jako "2026-11-29 00:00". */
export const den = (d?: string | null) => d?.slice(0, 10) || undefined;
export function ceskeDatum(d?: string | null): string {
  const [r, m, dd] = (den(d) ?? '').split('-').map(Number);
  return r && m && dd ? `${dd}. ${m}. ${r}` : '';
}
/** Dnešní den v Praze jako RRRR-MM-DD. */
export const dnes = (ted = new Date()) => new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Prague' }).format(ted);
export const skoncila = (konec?: string | null, ted?: Date) => !!den(konec) && dnes(ted) > den(konec)!;
