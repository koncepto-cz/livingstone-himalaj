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
  defaultValue: 'bila',
  options: [{ label: 'Bílá', value: 'bila' }, { label: 'Modrá', value: 'modra' }, { label: 'Žlutá', value: 'zluta' }],
});
/** Nadpis složený z menšího řádku, velkého řádku a dalšího menšího řádku. */
const nadpisy = <S extends boolean = true>(sTretim: S = true as S) => ({
  nad: text('Menší řádek nad nadpisem'),
  nadpis: text('Velký nadpis'),
  ...((sTretim ? { pod: text('Menší řádek pod nadpisem') } : {}) as S extends true ? { pod: ReturnType<typeof text> } : {}),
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
          ...nadpisy(false), jmeno: text('Název výstavy'), text: delsi('Text pod názvem', 'Každý řádek zvlášť'),
          fotka: fotka('Klíčový vizuál'), popis: text('Popis vizuálu'),
          tlacitko: text('Text prvního tlačítka'), odkaz: adresa('Kam první tlačítko vede'),
          tlacitko2: text('Text druhého tlačítka'), odkaz2: adresa('Kam druhé tlačítko vede'),
        }),
      },
      pruh: { label: 'Žlutý pruh s oznámením', schema: fields.object({ text: vlozenyText(), odkaz_text: text('Text odkazu'), odkaz: adresa() }) },
      nadpis_fotka: {
        label: 'Velký nadpis, fotka a text',
        itemLabel: (p) => p.fields.nadpis.value,
        schema: fields.object({
          ...nadpisy(), fotka: fotka(), popis: text('Popis fotky'), odkaz_fotky: adresa('Odkaz na fotce'),
          strana: fields.select({ label: 'Fotka je', defaultValue: 'vlevo', options: [{ label: 'Vlevo', value: 'vlevo' }, { label: 'Vpravo', value: 'vpravo' }] }),
          text: vlozenyText(), kotva,
        }),
      },
      zeme: {
        label: 'Země jako schody',
        itemLabel: (p) => p.fields.nadpis.value,
        schema: fields.object({
          ...nadpisy(false), text: delsi('Text'),
          polozky: fields.array(fields.object({ nazev: text('Název'), fotka: fotka() }), { label: 'Země', itemLabel: (p) => p.fields.nazev.value, validation: { length: { max: 4 } } }),
          kotva,
        }),
      },
      zastavky: {
        label: 'Zážitky s velkým slovem',
        itemLabel: (p) => p.fields.nadpis.value,
        schema: fields.object({
          ...nadpisy(false),
          polozky: fields.array(fields.object({ fotka: fotka(), nazev: text('Velké slovo'), text: delsi('Pokračování věty') }), { label: 'Zážitky', itemLabel: (p) => p.fields.nazev.value }),
          kotva,
        }),
      },
      velka_fotka: {
        label: 'Velká fotka s nápisem',
        itemLabel: (p) => p.fields.nadpis.value,
        schema: fields.object({ ...nadpisy(false), fotka: fotka(), popis: text('Popis fotky'), kotva }),
      },
      autor: {
        label: 'Autor',
        schema: fields.object({ nadpis: text('Nadpis'), pod: text('Menší řádek pod nadpisem'), fotka: fotka(), popis: text('Popis fotky'), text: vlozenyText(), fotky: fotky('Fotky s popiskem'), kotva }),
      },
      mesta: {
        label: 'Místa výstavy na šňůře',
        schema: fields.object({
          ...nadpisy(),
          polozky: fields.array(fields.object({ mesto: text('Město'), misto: text('Místo'), roky: text('Roky') }), { label: 'Místa', itemLabel: (p) => `${p.fields.mesto.value} ${p.fields.roky.value}` }),
          dalsi: text('Text na poslední vlajce', 'Prázdné pole vlajku skryje.'), odkaz_text: text('Text odkazu'), odkaz: adresa(), kotva,
        }),
      },
      vyzva: {
        label: 'Fotka s výzvou',
        itemLabel: (p) => p.fields.nadpis.value,
        schema: fields.object({ ...nadpisy(false), fotka: fotka(), popis: text('Popis fotky'), tlacitko: text('Text tlačítka'), odkaz: adresa(), kotva }),
      },
      novinky_knihy: {
        label: 'Nejnovější aktuality a knihy',
        schema: fields.object({
          nadpis: text('Nadpis aktualit'), pocet: fields.integer({ label: 'Kolik aktualit', defaultValue: 3 }), odkaz_text: text('Text odkazu na všechny'), odkaz: adresa('Odkaz na všechny'),
          nadpis_knih: text('Nadpis knih'), odkaz_knih: adresa('Odkaz na knihy'),
          knihy: fields.array(fields.object({ nazev: text('Název'), cena: text('Cena'), obalka: fotka('Obálka') }), { label: 'Knihy', itemLabel: (p) => p.fields.nazev.value }),
        }),
      },
      pas_fotek: { label: 'Pás čtyř fotek', schema: fields.object({ nadpis: text('Nadpis'), fotky: fotky(), odkaz_text: text('Text odkazu'), odkaz: adresa() }) },
      navsteva: {
        label: 'Kde a kdy',
        schema: fields.object({
          nadpis: text('Nadpis'), misto: text('Místo výstavy'),
          od: fields.date({ label: 'Začátek' }),
          do: fields.date({ label: 'Konec', description: 'Po tomto dni web sám ukáže text o ukončení.' }),
          text_po_skonceni: delsi('Text po skončení výstavy'),
          kontakty: fields.array(fields.object({ nadpis: text('Nadpis'), text: vlozenyText() }), { label: 'Kontakty', itemLabel: (p) => p.fields.nadpis.value }),
          kotva,
        }),
      },
      text: { label: 'Text', schema: fields.object({ text: vlozenyText('Text (nadpisy druhé úrovně se ukážou vlevo)'), barva }) },
      foto_text: { label: 'Fotka vedle textu', schema: fields.object({ fotka: fotka(), popis: text('Popis fotky'), text: vlozenyText() }) },
      sloupce: {
        label: 'Texty ve dvou sloupcích',
        schema: fields.object({ polozky: fields.array(fields.object({ nadpis: text('Nadpis'), text: vlozenyText() }), { label: 'Sloupce', itemLabel: (p) => p.fields.nadpis.value }) }),
      },
      obrazek: { label: 'Obrázek', schema: fields.object({ fotka: fotka(), popis: text('Popis'), odkaz: adresa() }) },
      siroka_fotka: { label: 'Fotka přes celou šířku', schema: fields.object({ fotka: fotka(), popis: text('Popis') }) },
      citat: { label: 'Velký citát', schema: fields.object({ text: delsi('Text') }) },
      seznam: {
        label: 'Seznam zážitků',
        itemLabel: (p) => p.fields.nadpis.value,
        schema: fields.object({ nadpis: text('Nadpis'), polozky: fields.array(fields.object({ nazev: text('Velké slovo'), text: text('Pokračování věty') }), { label: 'Položky', itemLabel: (p) => p.fields.nazev.value }) }),
      },
      karty: {
        label: 'Karty zájezdů',
        itemLabel: (p) => p.fields.nadpis.value,
        schema: fields.object({
          ...nadpisy(),
          polozky: fields.array(fields.object({ fotka: fotka(), nadpis: text('Nadpis'), odkaz: adresa(), text: vlozenyText() }), { label: 'Karty', itemLabel: (p) => p.fields.nadpis.value }),
        }),
      },
      knihy: {
        label: 'Knihy a filmy',
        schema: fields.object({
          polozky: fields.array(fields.object({ fotka: fotka('Obálka'), nadpis: text('Název'), odkaz: adresa(), text: vlozenyText(), cena: text('Cena') }), { label: 'Knihy a filmy', itemLabel: (p) => p.fields.nadpis.value }),
        }),
      },
      barevny: {
        label: 'Barevný pruh',
        itemLabel: (p) => p.fields.nadpis.value,
        schema: fields.object({ ...nadpisy(false), text: vlozenyText(), velky_odkaz: text('Velký odkaz pod textem', 'Když zůstane prázdný, vede odkaz z nadpisu.'), odkaz: adresa(), barva }),
      },
      galerie: { label: 'Fotogalerie', itemLabel: (p) => p.fields.nadpis.value || 'Fotogalerie', schema: fields.object({ nadpis: text('Nadpis'), fotky: fotky() }) },
      vypis: {
        label: 'Výpis aktualit, akcí nebo galerií',
        itemLabel: (p) => p.fields.co.value,
        schema: fields.object({
          co: fields.select({
            label: 'Co vypsat', defaultValue: 'novinky',
            options: [{ label: 'Aktuality', value: 'novinky' }, { label: 'Akce', value: 'akce' }, { label: 'Fotogalerie', value: 'galerie' }],
          }),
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
      schema: { nadpis: nadpis(), fotka: obrazky('stranky').fotka('Fotka v záhlaví (nemusí být)'), sekce: sekce('stranky') },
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
