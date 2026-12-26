import Markdoc, { type Config, type Node } from '@markdoc/markdoc';
import { adresa, jeVnejsi } from './odkazy.ts';

// Samostatné pole s textem se načítá až na vyžádání, text uvnitř sekcí přijde rovnou.
export type Obsah = { node: Node } | (() => Promise<{ node: Node }>);
export const uzly = async (o: Obsah): Promise<Node[]> => (typeof o === 'function' ? await o() : o).node.children;

const config: Config = {
  nodes: {
    link: {
      ...Markdoc.nodes.link,
      transform(uzel, cfg) {
        const href = adresa(uzel.attributes.href);
        return new Markdoc.Tag('a', { href, ...(jeVnejsi(href) && { target: '_blank', rel: 'noopener' }) }, uzel.transformChildren(cfg));
      },
    },
  },
};
export const html = (u: Node[]): string => Markdoc.renderers.html(Markdoc.transform(u, config));

/** Text bez formátování. */
export const cisty = (u: Node): string =>
  u.type === 'text' ? String(u.attributes.content) : u.type === 'softbreak' || u.type === 'hardbreak' ? ' ' : u.children.map(cisty).join('');

export type Cast = { nadpis?: Node; uzly: Node[] };
/** Rozdělí text na části podle nadpisů dané úrovně. */
export function casti(vse: Node[], uroven: number): Cast[] {
  const ven: Cast[] = [];
  for (const u of vse) {
    if (u.type === 'heading' && u.attributes.level === uroven) ven.push({ nadpis: u, uzly: [] });
    else if (ven.length) ven.at(-1)!.uzly.push(u);
    else ven.push({ uzly: [u] });
  }
  return ven;
}

export type Den = { datum: string; polozky: { cas: string; nadpis: string; uzly: Node[] }[] };
/** Program akce po dnech, když ho text obsahuje: nadpis s datem a pod ním nadpisy, které začínají časem. */
export function program(vse: Node[]): { uvod: Node[]; dny: Den[] } | undefined {
  const uvod: Node[] = [];
  const dny: Den[] = [];
  for (const u of vse) {
    if (u.type === 'hr') continue;
    const t = u.type === 'heading' ? cisty(u).trim() : '';
    if (/^\d{1,2}\.\s?\d{1,2}\.\s?\d{4}/.test(t)) { dny.push({ datum: t, polozky: [] }); continue; }
    const den = dny.at(-1);
    if (!den) { uvod.push(u); continue; }
    const cas = /^(\d{1,2}[.:]\d{2})\s+(.*)$/s.exec(t);
    if (t) den.polozky.push({ cas: cas?.[1] ?? '', nadpis: cas?.[2] ?? t, uzly: [] });
    else if (den.polozky.length) den.polozky.at(-1)!.uzly.push(u);
    else den.polozky.push({ cas: '', nadpis: '', uzly: [u] });
  }
  return dny.length ? { uvod, dny } : undefined;
}

const klic = (t: string) => t.toLocaleLowerCase('cs').replace(/[\s:.]+/g, '');
/** Vynechá nadpis, který jen opakuje název stránky. */
export const bezOpakovani = (vse: Node[], nazev?: string): Node[] =>
  nazev ? vse.filter((u) => !(u.type === 'heading' && klic(cisty(u)) === klic(nazev))) : vse;
