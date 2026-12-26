import { collection, config, fields, singleton } from '@keystatic/core';
import { KEYSTATIC_PROJEKT } from './keystatic.projekt.ts';

const text = (label: string, description?: string) => fields.text({ label, description });
const delsi = (label: string, description?: string) => fields.text({ label, description, multiline: true });
const kotva = text('Kotva', 'Krátké jméno bez diakritiky, na které jde odkázat, například: galerie');
const adresa = (label = 'Odkaz') => text(label, 'Stránka webu začíná lomítkem, například /projekt/. Cizí web začíná https://');
const nadpis = (label = 'Nadpis') =>
  fields.slug({
    name: { label, validation: { isRequired: true } },
    slug: { label: 'Adresa stránky', description: 'Doplní se sama z nadpisu. U zveřejněné stránky ji neměň, odkazy by přestaly fungovat.' },
  });
const barva = fields.select({
  label: 'Barva pozadí',
  description: 'Barvy pěti modlitebních praporků',
  defaultValue: 'bila',
  options: [
    { label: 'Bílá', value: 'bila' },
    { label: 'Modrá', value: 'modra' },
    { label: 'Červená', value: 'cervena' },
    { label: 'Zelená', value: 'zelena' },
    { label: 'Žlutá', value: 'zluta' },
  ],
});

const formatovani = {
  bold: true, italic: true, strikethrough: false, code: false, codeBlock: false, blockquote: true,
  heading: [2, 3] as const, orderedList: true, unorderedList: true, link: true, image: false, divider: true, table: true,
};
const clanek = (label = 'Text') => fields.markdoc({ label, options: formatovani });
const vlozenyText = (label = 'Text') => fields.markdoc.inline({ label, options: formatovani });

/** Fotky patří do src/assets/img, Astro je při sestavení webu zmenší. */
function obrazky(slozka: string) {
  const kam = { directory: `src/assets/img/${slozka}`, publicPath: `/src/assets/img/${slozka}` };
  const fotka = (label = 'Fotka') => fields.image({ label, ...kam });
  const fotky = (label = 'Fotky') =>
    fields.array(fields.object({ fotka: fotka(), popis: text('Popis fotky', 'Pro nevidomé a vyhledávače. Nemusí být vyplněný.') }), {
      label,
      itemLabel: (p) => p.fields.popis.value || 'Fotka',
    });
  return { fotka, fotky };
}

/** Sekce, ze kterých se skládá úvodní stránka i podstránky. */
function sekce(slozka: string) {
  const { fotka, fotky } = obrazky(slozka);
  return fields.blocks(
    {
      uvod: {
        label: 'Úvodní vizuál',
        schema: fields.object({
          nadpis: text('Nadpis'), horni_text: text('Text nad'), podtitul: text('Podtitul'),
          fotka: fotka('Klíčový vizuál'), popis: text('Popis vizuálu'), tlacitko: text('Text tlačítka'), odkaz: adresa('Kam tlačítko vede'),
        }),
      },
      nadpis_text: {
        label: 'Velký nadpis a text',
        itemLabel: (p) => p.fields.nadpis.value,
        schema: fields.object({ nadpis: text('Nadpis'), text: vlozenyText(), barva, kotva }),
      },
      text: { label: 'Text', schema: fields.object({ text: vlozenyText() }) },
      obrazek: { label: 'Obrázek', schema: fields.object({ fotka: fotka(), popis: text('Popis'), odkaz: adresa() }) },
      fotka_text: { label: 'Obrázek vedle textu', schema: fields.object({ fotka: fotka(), odkaz: adresa('Odkaz na obrázku'), text: vlozenyText() }) },
      siroka_fotka: { label: 'Fotka přes celou šířku', schema: fields.object({ fotka: fotka(), popis: text('Popis') }) },
      zastavky: {
        label: 'Posuvný pás fotek',
        itemLabel: (p) => p.fields.nadpis.value,
        schema: fields.object({
          nadpis: text('Nadpis'),
          polozky: fields.array(fields.object({ fotka: fotka(), text: delsi('Text') }), { label: 'Fotky', itemLabel: (p) => p.fields.text.value }),
          barva, kotva,
        }),
      },
      velka_fotka: {
        label: 'Velká fotka s nápisem',
        schema: fields.object({ napis: delsi('Velký nápis', 'Každý název na vlastní řádek'), text: delsi('Text'), fotka: fotka(), popis: text('Popis fotky'), kotva }),
      },
      vyzva: {
        label: 'Fotka s výzvou',
        itemLabel: (p) => p.fields.nadpis.value,
        schema: fields.object({ nadpis: text('Nadpis'), text: delsi('Text'), fotka: fotka(), popis: text('Popis fotky'), tlacitko: text('Text tlačítka'), odkaz: adresa(), barva, kotva }),
      },
      galerie: {
        label: 'Fotogalerie',
        itemLabel: (p) => p.fields.nadpis.value || 'Fotogalerie',
        schema: fields.object({ nadpis: text('Nadpis'), fotky: fotky(), barva, kotva }),
      },
      autor: {
        label: 'Autor a knihy',
        schema: fields.object({
          nadpis: text('Nadpis'), text: vlozenyText(),
          knihy: fields.array(fields.object({ nazev: text('Název'), cena: text('Cena'), obalka: fotka('Obálka') }), { label: 'Knihy', itemLabel: (p) => p.fields.nazev.value }),
          barva, kotva,
        }),
      },
      navsteva: {
        label: 'Kde a kdy',
        schema: fields.object({
          nadpis: text('Nadpis'), misto: text('Místo výstavy'),
          od: fields.date({ label: 'Začátek' }),
          do: fields.date({ label: 'Konec', description: 'Po tomto dni web sám ukáže text o ukončení.' }),
          text_po_skonceni: delsi('Text po skončení výstavy'),
          kontakty: fields.array(fields.object({ nadpis: text('Nadpis'), text: vlozenyText() }), { label: 'Kontakty', itemLabel: (p) => p.fields.nadpis.value }),
          barva, kotva,
        }),
      },
      vypis: {
        label: 'Výpis aktualit, akcí nebo galerií',
        itemLabel: (p) => p.fields.nadpis.value || p.fields.co.value,
        schema: fields.object({
          nadpis: text('Nadpis'),
          co: fields.select({
            label: 'Co vypsat', defaultValue: 'novinky',
            options: [{ label: 'Aktuality', value: 'novinky' }, { label: 'Akce', value: 'akce' }, { label: 'Fotogalerie', value: 'galerie' }],
          }),
          pocet: fields.integer({ label: 'Kolik nejnovějších', description: 'Prázdné znamená všechny.' }),
          odkaz_text: text('Text odkazu na vše'), odkaz: adresa(), barva, kotva,
        }),
      },
    },
    { label: 'Sekce stránky' },
  );
}

export default config({
  storage: import.meta.env?.PROD && KEYSTATIC_PROJEKT ? { kind: 'cloud' } : { kind: 'local' },
  cloud: { project: KEYSTATIC_PROJEKT || 'nenastaveno/nenastaveno' },
  locale: 'cs-CZ',
  ui: {
    brand: { name: 'Magický Himálaj' },
    navigation: { Aktuality: ['novinky'], 'Další obsah': ['akce', 'galerie'], 'Správa webu': ['uvod', 'stranky', 'nastaveni'] },
  },
  collections: {
    novinky: collection({
      label: 'Aktuality',
      path: 'src/obsah/novinky/*',
      slugField: 'nadpis',
      columns: ['datum'],
      previewUrl: '/novinka/{slug}/',
      format: { contentField: 'text' },
      schema: {
        nadpis: nadpis(),
        datum: fields.date({ label: 'Datum', defaultValue: { kind: 'today' }, validation: { isRequired: true } }),
        fotka: obrazky('novinky').fotka(),
        text: clanek(),
      },
    }),
    akce: collection({
      label: 'Akce',
      path: 'src/obsah/akce/*',
      slugField: 'nadpis',
      columns: ['od'],
      previewUrl: '/akce/{slug}/',
      format: { contentField: 'text' },
      schema: {
        nadpis: nadpis('Název akce'),
        od: fields.date({ label: 'Den konání', description: 'Podle něj se akce řadí.', validation: { isRequired: true } }),
        kdy: text('Termín, jak se vypíše', 'Například: 20.5.2017 - 18:00 - 23:00'),
        cena: text('Vstupné'),
        misto: text('Místo konání'),
        fotka: obrazky('akce').fotka(),
        text: clanek(),
      },
    }),
    galerie: collection({
      label: 'Fotogalerie',
      path: 'src/obsah/galerie/*',
      slugField: 'nadpis',
      columns: ['datum'],
      previewUrl: '/gallery-item/{slug}/',
      format: { contentField: 'text' },
      schema: {
        nadpis: nadpis(),
        datum: fields.date({ label: 'Datum', validation: { isRequired: true } }),
        nahled: obrazky('galerie').fotka('Úvodní fotka'),
        perex: delsi('Krátký popis do výpisu'),
        fotky: obrazky('galerie').fotky(),
        text: clanek(),
      },
    }),
    stranky: collection({
      label: 'Podstránky',
      path: 'src/obsah/stranky/*',
      slugField: 'nadpis',
      previewUrl: '/{slug}/',
      schema: { nadpis: nadpis(), barva, sekce: sekce('stranky') },
    }),
  },
  singletons: {
    uvod: singleton({
      label: 'Úvodní stránka',
      path: 'src/obsah/uvod',
      previewUrl: '/',
      schema: { seo_popis: delsi('Popis pro vyhledávače'), sekce: sekce('uvod') },
    }),
    nastaveni: singleton({
      label: 'Menu a patička',
      path: 'src/obsah/nastaveni',
      schema: {
        nazev: text('Název webu'),
        menu: fields.array(
          fields.object({
            text: text('Text'), odkaz: adresa(),
            podmenu: fields.array(fields.object({ text: text('Text'), odkaz: adresa() }), { label: 'Podmenu', itemLabel: (p) => p.fields.text.value }),
          }),
          { label: 'Menu', itemLabel: (p) => p.fields.text.value },
        ),
        logo_poradatele: obrazky('nastaveni').fotka('Logo pořadatele'),
        poradatel_odkaz: adresa('Odkaz na pořadatele'),
        paticka: vlozenyText('Text v patičce'),
        partneri: fields.array(fields.object({ logo: obrazky('nastaveni').fotka('Logo'), nazev: text('Název') }), { label: 'Partneři', itemLabel: (p) => p.fields.nazev.value }),
      },
    }),
  },
});
