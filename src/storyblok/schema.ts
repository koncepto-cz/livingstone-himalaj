// Definice bloků pro Storyblok. Je to jediný zdroj pravdy: do Storybloku se nahrává
// příkazem `npm run storyblok:bloky` a komponenty si z ní berou typy.
import { defineBlock, defineField, defineSchema } from '@storyblok/schema';
import type { BlockContent, Schema as InferSchema } from '@storyblok/schema';

const text = <const N extends string>(name: N, display_name: string) => defineField(name, { type: 'text', display_name });
const povinny = <const N extends string>(name: N, display_name: string) => defineField(name, { type: 'text', display_name, required: true });
const odstavec = <const N extends string>(name: N, display_name: string) => defineField(name, { type: 'textarea', display_name });
const fotka = <const N extends string>(name: N, display_name: string) => defineField(name, { type: 'asset', display_name, filetypes: ['images'], required: true });
const kotva = defineField('kotva', { type: 'text', display_name: 'Kotva', description: 'Krátké jméno bez diakritiky, na které vede odkaz z menu. Například: galerie' });
const barva = defineField('barva', {
  type: 'option',
  display_name: 'Barva pozadí',
  description: 'Barvy pěti modlitebních praporků',
  default_value: 'bila',
  options: [
    { name: 'Modrá', value: 'modra' },
    { name: 'Bílá', value: 'bila' },
    { name: 'Červená', value: 'cervena' },
    { name: 'Zelená', value: 'zelena' },
    { name: 'Žlutá', value: 'zluta' },
  ],
});

const uvod = defineBlock({
  name: 'uvod', display_name: 'Úvod', icon: 'monitor', preview_field: 'nadpis',
  fields: [povinny('nadpis', 'Nadpis'), odstavec('podtitul', 'Podtitul'), fotka('fotka', 'Fotka na pozadí'), text('tlacitko', 'Text tlačítka'), text('tlacitko_kotva', 'Kam tlačítko vede (kotva)')],
});
const text_blok = defineBlock({
  name: 'text_blok', display_name: 'Nadpis a text', icon: 'columns-2', preview_field: 'nadpis',
  fields: [povinny('nadpis', 'Nadpis'), odstavec('text', 'Text'), barva, kotva],
});
const fotka_pres_sirku = defineBlock({
  name: 'fotka_pres_sirku', display_name: 'Fotka přes celou šířku', icon: 'image',
  fields: [fotka('fotka', 'Fotka')],
});
const zastavka = defineBlock({
  name: 'zastavka', display_name: 'Zastávka', icon: 'map-pin', preview_field: 'nadpis',
  fields: [povinny('nadpis', 'Nadpis'), odstavec('text', 'Text'), fotka('fotka', 'Fotka')],
});
const zastavky = defineBlock({
  name: 'zastavky', display_name: 'Zastávky výstavy', icon: 'gallery-horizontal', preview_field: 'nadpis',
  fields: [povinny('nadpis', 'Nadpis'), defineField('polozky', { type: 'bloks', display_name: 'Zastávky', allow: [zastavka] }), barva, kotva],
});
const velka_fotka = defineBlock({
  name: 'velka_fotka', display_name: 'Velká fotka s nápisem', icon: 'gallery-vertical-end', preview_field: 'napis',
  fields: [
    defineField('napis', { type: 'textarea', display_name: 'Velký nápis', description: 'Každé slovo nebo název na vlastní řádek', required: true }),
    odstavec('text', 'Text'), fotka('fotka', 'Fotka'), kotva,
  ],
});
const vyzva = defineBlock({
  name: 'vyzva', display_name: 'Fotka s výzvou', icon: 'layout-panel-left', preview_field: 'nadpis',
  fields: [povinny('nadpis', 'Nadpis'), odstavec('text', 'Text'), fotka('fotka', 'Fotka'), text('tlacitko', 'Text tlačítka'), defineField('odkaz', { type: 'multilink', display_name: 'Odkaz' }), barva, kotva],
});
const galerie = defineBlock({
  name: 'galerie', display_name: 'Fotogalerie', icon: 'layout-panel-top', preview_field: 'nadpis',
  fields: [
    povinny('nadpis', 'Nadpis'),
    defineField('fotky', { type: 'multiasset', display_name: 'Fotky', description: 'Rozložení mozaiky se skládá samo. Nejlépe vychází 10 fotek.', filetypes: ['images'] }),
    barva, kotva,
  ],
});
const kniha = defineBlock({
  name: 'kniha', display_name: 'Kniha', icon: 'file', preview_field: 'nazev',
  fields: [povinny('nazev', 'Název'), text('cena', 'Cena'), fotka('obalka', 'Obálka')],
});
const autor = defineBlock({
  name: 'autor', display_name: 'Autor a knihy', icon: 'at-sign', preview_field: 'jmeno',
  fields: [povinny('jmeno', 'Jméno'), odstavec('text', 'O autorovi'), defineField('knihy', { type: 'bloks', display_name: 'Knihy', allow: [kniha] }), barva, kotva],
});
const kontakt = defineBlock({
  name: 'kontakt', display_name: 'Kontakt', icon: 'mail', preview_field: 'nadpis',
  fields: [povinny('nadpis', 'Nadpis'), odstavec('text', 'Text'), text('odkaz_text', 'Text odkazu'), defineField('odkaz', { type: 'multilink', display_name: 'Odkaz', email_link_type: true })],
});
const navsteva = defineBlock({
  name: 'navsteva', display_name: 'Kde a kdy', icon: 'map-pin', preview_field: 'misto',
  fields: [
    povinny('nadpis', 'Nadpis'),
    povinny('misto', 'Místo výstavy'),
    defineField('od', { type: 'datetime', display_name: 'Začátek', disable_time: true }),
    defineField('do', { type: 'datetime', display_name: 'Konec', disable_time: true, description: 'Po tomto dni web sám ukáže text o ukončení.' }),
    odstavec('text_po_skonceni', 'Text po skončení výstavy'),
    defineField('kontakty', { type: 'bloks', display_name: 'Kontakty', allow: [kontakt] }),
    barva, kotva,
  ],
});
const stranka = defineBlock({
  name: 'stranka', display_name: 'Stránka', is_root: true, is_nestable: false,
  fields: [
    defineField('obsah', { type: 'bloks', display_name: 'Obsah stránky', allow: [uvod, text_blok, fotka_pres_sirku, zastavky, velka_fotka, vyzva, galerie, autor, navsteva] }),
    text('seo_titulek', 'Titulek pro vyhledávače'),
    odstavec('seo_popis', 'Popis pro vyhledávače'),
  ],
});
const odkaz_menu = defineBlock({
  name: 'odkaz_menu', display_name: 'Odkaz v menu', icon: 'mouse-pointer', preview_field: 'text',
  fields: [povinny('text', 'Text'), povinny('kotva', 'Kotva')],
});
const nastaveni = defineBlock({
  name: 'nastaveni', display_name: 'Nastavení webu', is_root: true, is_nestable: false,
  fields: [
    povinny('nazev', 'Název webu'),
    defineField('menu', { type: 'bloks', display_name: 'Menu', allow: [odkaz_menu] }),
    fotka('logo_poradatele', 'Logo pořadatele'),
    text('paticka', 'Text v patičce'),
    defineField('partneri', { type: 'multiasset', display_name: 'Loga partnerů', filetypes: ['images'] }),
  ],
});

export const schema = defineSchema({
  blocks: { stranka, nastaveni, odkaz_menu, uvod, text_blok, fotka_pres_sirku, zastavky, zastavka, velka_fotka, vyzva, galerie, autor, kniha, navsteva, kontakt },
});

export type Schema = InferSchema<typeof schema>;
type Bloky = Schema['blocks'];
/** Obsah bloku podle jeho jména, například `Blok<'galerie'>`. */
export type Blok<N extends Bloky['name']> = BlockContent<Extract<Bloky, { name: N }>, Bloky>;
