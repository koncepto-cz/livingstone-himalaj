// Čte obsah uložený ve složce src/obsah. Upravuje se v administraci na /keystatic.
import { createReader } from '@keystatic/core/reader';
import type { Entry } from '@keystatic/core/reader';
import nastaveniKeystatic from '../keystatic.config.ts';

export const obsah = createReader(process.cwd(), nastaveniKeystatic);

type Kolekce = (typeof nastaveniKeystatic)['collections'];
type Jednotlive = (typeof nastaveniKeystatic)['singletons'];
export type Sekce = Entry<Jednotlive['uvod']>['sekce'][number];
export type HodnotaSekce<N extends Sekce['discriminant']> = Extract<Sekce, { discriminant: N }>['value'];
export type Nastaveni = Entry<Jednotlive['nastaveni']>;
export type Podstranka = Entry<Kolekce['stranky']>;

export async function nastaveni(): Promise<Nastaveni> {
  const n = await obsah.singletons.nastaveni.read();
  if (!n) throw new Error('Chybí soubor src/obsah/nastaveni.yaml.');
  return n;
}

export type Polozka = { url: string; nadpis: string; datum: string; popisek: string; fotka: string | null; perex: string };

const nejnovejsi = (a: Polozka, b: Polozka) => b.datum.localeCompare(a.datum) || a.url.localeCompare(b.url);

/** Položky pro výpis, od nejnovější. */
export async function vypis(co: 'novinky' | 'akce' | 'galerie'): Promise<Polozka[]> {
  if (co === 'akce') {
    const vse = await obsah.collections.akce.all();
    return vse.map(({ slug, entry: e }) => ({ url: `/akce/${slug}/`, nadpis: e.nadpis, datum: e.od, popisek: e.kdy, fotka: e.fotka, perex: '' })).sort(nejnovejsi);
  }
  if (co === 'galerie') {
    const vse = await obsah.collections.galerie.all();
    return vse.map(({ slug, entry: e }) => ({ url: `/gallery-item/${slug}/`, nadpis: e.nadpis, datum: e.datum, popisek: '', fotka: e.nahled ?? e.fotky[0]?.fotka ?? null, perex: e.perex })).sort(nejnovejsi);
  }
  const vse = await obsah.collections.novinky.all();
  return vse.map(({ slug, entry: e }) => ({ url: `/novinka/${slug}/`, nadpis: e.nadpis, datum: e.datum, popisek: ceskeDatum(e.datum), fotka: e.fotka, perex: '' })).sort(nejnovejsi);
}

export function ceskeDatum(d?: string | null): string {
  const [r, m, den] = (d ?? '').split('-').map(Number);
  return r && m && den ? `${den}. ${m}. ${r}` : '';
}
