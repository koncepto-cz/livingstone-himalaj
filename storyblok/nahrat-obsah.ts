// Jednorázově nahraje ukázkový obsah a fotky do prázdného prostoru ve Storybloku.
// Existující položky nikdy nepřepisuje. Nejdřív spusť `npm run storyblok:bloky`.
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { createManagementApiClient } from '@storyblok/management-api-client';

try { process.loadEnvFile(); } catch { /* .env není povinný, hodnoty můžou být v prostředí */ }
const { STORYBLOK_SPACE_ID, STORYBLOK_OSOBNI_TOKEN, STORYBLOK_REGION } = process.env;
if (!STORYBLOK_SPACE_ID || !STORYBLOK_OSOBNI_TOKEN) {
  console.error('Doplň STORYBLOK_SPACE_ID a STORYBLOK_OSOBNI_TOKEN do souboru .env.');
  process.exit(1);
}
const api = createManagementApiClient({
  personalAccessToken: STORYBLOK_OSOBNI_TOKEN,
  spaceId: Number(STORYBLOK_SPACE_ID),
  region: (STORYBLOK_REGION || 'eu') as 'eu' | 'us' | 'ap' | 'ca' | 'cn',
  throwOnError: true,
});

const koren = fileURLToPath(new URL('..', import.meta.url));
const nahrane = new Map<string, { id: number; filename: string }>();

type Uzel = Record<string, unknown>;
async function sFotkami(uzel: unknown): Promise<unknown> {
  if (Array.isArray(uzel)) {
    const out = [];
    for (const u of uzel) out.push(await sFotkami(u));
    return out;
  }
  if (!uzel || typeof uzel !== 'object') return uzel;
  const o = uzel as Uzel;
  if (o.fieldtype === 'asset' && typeof o.filename === 'string' && o.filename.startsWith('/img/')) {
    let asset = nahrane.get(o.filename);
    if (!asset) {
      const data = await readFile(`${koren}public${o.filename}`);
      const novy = await api.assets.create({ body: { short_filename: o.filename.slice(5), alt: String(o.alt ?? '') }, file: new Blob([new Uint8Array(data)]) });
      asset = { id: novy.id, filename: novy.filename.replace('https://s3.amazonaws.com/', 'https://') };
      nahrane.set(o.filename, asset);
      console.log('Fotka', o.filename);
    }
    return { ...o, ...asset };
  }
  const out: Uzel = {};
  for (const [k, v] of Object.entries(o)) out[k] = await sFotkami(v);
  return out;
}

for (const [slug, name] of [['nastaveni', 'Nastavení webu'], ['home', 'Úvodní stránka']] as const) {
  const { data } = await api.stories.list({ query: { with_slug: slug } });
  if (data?.stories?.length) {
    console.log(`"${slug}" už ve Storybloku je, přeskakuji.`);
    continue;
  }
  const content = await sFotkami(JSON.parse(await readFile(`${koren}storyblok/obsah/${slug}.json`, 'utf8')));
  const { data: nova } = await api.stories.create({ body: { story: { name, slug, content: content as Uzel } } });
  if (!nova?.story?.id) throw new Error(`Storyblok nevrátil id položky "${slug}".`);
  await api.stories.publish(nova.story.id);
  console.log(`Hotovo: ${name}`);
}
