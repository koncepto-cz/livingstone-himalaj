# Magický Himálaj

Web výstavy CK Livingstone. Kód je tady v gitu (framework [Astro](https://astro.build)), texty a fotky patří do [Storybloku](https://www.storyblok.com).

## Spuštění

Potřebuješ Node.js 22.23.4 nebo novější.

```sh
npm install
npm run dev      # web na http://localhost:4321
npm run build    # hotový web do složky dist/
npm run check    # kontrola typů
npm test         # kontrola bloků a ukázkového obsahu
```

Bez nastaveného Storybloku se web sestaví z ukázkového obsahu ve `storyblok/obsah/`.

## Kde co je

| Místo | Co tam je |
| --- | --- |
| `src/bloky/` | Jeden soubor = jedna sekce stránky (úvod, galerie, návštěva…) |
| `src/storyblok/schema.ts` | Jaká pole mají bloky ve Storybloku |
| `src/storyblok/bloky.ts` | Který blok vykreslí která sekce |
| `src/storyblok/obsah.ts` | Načítání obsahu ze Storybloku |
| `src/components/` | Hlavička, patička, praporky, fotka |
| `src/styles/web.css` | Barvy, písma a vzhled |
| `storyblok/obsah/` | Ukázkový obsah pro první nahrání |

Nová sekce: přidej blok do `schema.ts`, komponentu do `src/bloky/`, propoj je v `bloky.ts` a spusť `npm run storyblok:bloky`.

## Připojení Storybloku

1. Ve Storybloku založ prázdný prostor (space) v regionu EU.
2. Zkopíruj `.env.example` do `.env` a doplň do něj číslo prostoru, preview token (nastavení prostoru, Access Tokens) a osobní token (nastavení účtu). Soubor `.env` se do gitu neukládá, tokeny nikam jinam nepiš.
3. Přihlas se a nahraj bloky, potom obsah s fotkami:

```sh
npx storyblok login
npm run storyblok:bloky -- --space CISLO_PROSTORU
npm run storyblok:obsah
```

Nahrání obsahu nikdy nepřepíše položku, která už ve Storybloku je. Když spadne uprostřed, můžou v knihovně zůstat nahrané fotky navíc.

Úpravy s živým náhledem: v `.env` nastav `STORYBLOK_NAHLED=ano`, spusť `npm run dev` a ve Storybloku nastav adresu náhledu (Visual Editor) na `http://localhost:4321/`. U položky „Úvodní stránka“ nastav skutečnou cestu (real path) na `/`.

## Konec výstavy

Blok „Kde a kdy“ má pole Konec. Po tomto dni web sám ukáže text o ukončení, nic se nemusí publikovat.
