import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import test from 'node:test';
import { createReader } from '@keystatic/core/reader';
import nastaveni from '../keystatic.config.ts';
import { skoncila } from '../src/konec.ts';
import { adresa } from '../src/odkazy.ts';

const koren = new URL('..', import.meta.url);
const obsah = createReader(process.cwd(), nastaveni);
const soubory = readdirSync(new URL('src/obsah', koren), { recursive: true, encoding: 'utf8' })
  .filter((f) => /\.(yaml|mdoc)$/.test(f))
  .map((f) => ({ f, text: readFileSync(new URL(`src/obsah/${f}`, koren), 'utf8') }));

test('veškerý obsah odpovídá formulářům v administraci', async () => {
  assert.ok(await obsah.singletons.uvod.read({ resolveLinkedFiles: true }));
  assert.ok(await obsah.singletons.nastaveni.read({ resolveLinkedFiles: true }));
  for (const k of ['novinky', 'akce', 'galerie', 'stranky'] as const) {
    const vse = await obsah.collections[k].all({ resolveLinkedFiles: true });
    assert.equal(vse.length, soubory.filter((s) => s.f.startsWith(`${k}/`)).length, k);
  }
});

test('všechny obrázky z obsahu existují', () => {
  for (const { f, text } of soubory) for (const [o] of text.matchAll(/\/src\/assets\/img\/\S+/g)) assert.ok(existsSync(new URL(`.${o}`, koren)), `${f}: ${o}`);
});

test('vnitřní odkazy vedou na existující stránky', () => {
  const slozky: Record<string, string> = { novinka: 'novinky', akce: 'akce', 'gallery-item': 'galerie' };
  const jsou = (cesta: string) => {
    const [a = '', b] = cesta.split('/').filter(Boolean);
    return !a || soubory.some((s) => s.f === (b ? `${slozky[a]}/${b}.mdoc` : `stranky/${a}.yaml`));
  };
  for (const { f, text } of soubory)
    for (const m of text.matchAll(/(?:\]\(|odkaz: )(\/(?!src)[^)\s#]*)/g)) assert.ok(jsou(m[1]!), `${f}: ${m[1]}`);
});

test('výstava končí až po posledním dni v pražském čase', () => {
  assert.equal(skoncila('2026-11-29', new Date('2026-11-29T22:59:00Z')), false);
  assert.equal(skoncila('2026-11-29', new Date('2026-11-29T23:01:00Z')), true);
  assert.equal(skoncila(null), false);
});

test('nebezpečné odkazy se nevypíšou', () => {
  assert.equal(adresa('javascript:alert(1)'), undefined);
  assert.equal(adresa('//cizi.cz'), undefined);
  assert.equal(adresa('/projekt/'), '/projekt/');
});
