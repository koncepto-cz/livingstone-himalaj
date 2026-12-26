// Odkud web bere obsah: ze Storybloku, nebo bez tokenu z ukázkových souborů ve storyblok/obsah/.
import { createApiClient } from '@storyblok/api-client';
import type { Blok } from './schema.ts';
import ukazkaHome from '../../storyblok/obsah/home.json';
import ukazkaNastaveni from '../../storyblok/obsah/nastaveni.json';

export const NASTAVENI = 'nastaveni';
export const nahled = import.meta.env.STORYBLOK_NAHLED === 'ano';

const token = import.meta.env.STORYBLOK_TOKEN;
const verze = nahled ? 'draft' : 'published';
const klient = token ? createApiClient({ accessToken: token, region: import.meta.env.STORYBLOK_REGION || 'eu' }) : undefined;

const ukazky: Record<string, unknown> = { home: ukazkaHome, [NASTAVENI]: ukazkaNastaveni };

/** Vrátí obsah stránky, nebo undefined, když neexistuje. Jiná chyba build zastaví. */
export async function nactiObsah(slug: string): Promise<unknown> {
  if (!klient) return ukazky[slug];
  const { data, error, response } = await klient.stories.get(slug, { query: { version: verze } });
  if (response?.status === 404) return undefined;
  if (error || !data) throw new Error(`Storyblok nevrátil "${slug}": ${error?.message ?? 'prázdná odpověď'}`);
  return data.story.content;
}

export async function nactiNastaveni(): Promise<Blok<'nastaveni'>> {
  const obsah = await nactiObsah(NASTAVENI);
  if (!obsah) throw new Error('Ve Storybloku chybí publikovaná položka "nastaveni".');
  return obsah as Blok<'nastaveni'>;
}

/** Adresy všech stránek webu. */
export async function vsechnyStranky(): Promise<string[]> {
  if (!klient) return Object.keys(ukazky).filter((s) => s !== NASTAVENI);
  const slugy: string[] = [];
  for await (const { data, error } of klient.stories.pages({ query: { version: verze, per_page: 100 } })) {
    if (error || !data) throw new Error(`Storyblok nevrátil seznam stránek: ${error?.message ?? 'prázdná odpověď'}`);
    for (const s of data.stories) if (s.content.component === 'stranka') slugy.push(s.full_slug);
  }
  return slugy;
}
