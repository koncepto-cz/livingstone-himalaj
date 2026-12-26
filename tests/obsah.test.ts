import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import test from 'node:test';
import { validateSchema, validateStory } from '@storyblok/schema';
import { schema } from '../src/storyblok/schema.ts';
import { adresa, ceskeDatum, skoncila, zdroje } from '../src/storyblok/pomocne.ts';

const obsah = (s: string) => JSON.parse(readFileSync(new URL(`../storyblok/obsah/${s}.json`, import.meta.url), 'utf8'));

test('definice bloků jsou platné', () => assert.deepEqual(validateSchema(schema).issues, []));

for (const s of ['home', 'nastaveni']) {
  test(`ukázkový obsah "${s}" odpovídá blokům`, () => assert.deepEqual(validateStory({ name: s, slug: s, content: obsah(s) }, schema).issues, []));
  test(`fotky pro "${s}" existují`, () => {
    for (const [, f] of JSON.stringify(obsah(s)).matchAll(/"filename":"(\/img\/[^"]+)"/g)) assert.ok(existsSync(new URL(`../public${f}`, import.meta.url)), f);
  });
}

test('odkazy z menu vedou na existující kotvy', () => {
  const kotvy = obsah('home').obsah.map((b: { kotva?: string }) => b.kotva);
  for (const o of obsah('nastaveni').menu) assert.ok(kotvy.includes(o.kotva), o.kotva);
});

test('výstava končí až po posledním dni v pražském čase', () => {
  assert.equal(skoncila('2026-11-29 00:00', new Date('2026-11-29T22:59:00Z')), false);
  assert.equal(skoncila('2026-11-29 00:00', new Date('2026-11-29T23:01:00Z')), true);
  assert.equal(skoncila(undefined), false);
  assert.equal(ceskeDatum('2025-03-07 00:00'), '7. 3. 2025');
});

test('odkazy a fotky', () => {
  assert.equal(adresa({ linktype: 'url', url: 'javascript:alert(1)' }), undefined);
  assert.equal(adresa({ linktype: 'story', cached_url: 'home' }), '/');
  assert.equal(adresa({ linktype: 'email', email: 'a@b.cz' }), 'mailto:a@b.cz');
  assert.equal(zdroje({ filename: '/img/x.jpg' }).srcset, undefined);
  assert.match(zdroje({ filename: 'https://a.storyblok.com/f/1/2x3/a/x.jpg' }).srcset!, /\/m\/480x0 480w/);
});
