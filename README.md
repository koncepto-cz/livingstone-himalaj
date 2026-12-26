# Magický Himálaj

Web výstavy CK Livingstone. Běží na frameworku [Astro](https://astro.build), texty a fotky se upravují v administraci [Keystatic](https://keystatic.com). Kód i obsah jsou v tomhle repozitáři, žádná databáze není potřeba.

## Spuštění

Potřebuješ Node.js 22.23.4 nebo novější.

```sh
npm install
npm run dev      # web na http://127.0.0.1:4321, administrace na http://127.0.0.1:4321/keystatic
npm run build    # hotový web do složky dist/
npm run check    # kontrola typů
npm test         # kontrola obsahu: povinná pole, existující fotky, funkční odkazy
```

## Úprava obsahu

Spusť `npm run dev` a otevři `/keystatic`. Uložení v administraci změní soubory na tvém počítači, na web se dostanou až po commitu a nahrání do gitu.

- **Aktuality**: nadpis, datum, fotka a text. Nejnovější se samy ukážou na úvodní stránce.
- **Akce, Fotogalerie**: stejný princip.
- **Úvodní stránka, Podstránky**: skládají se ze sekcí, které jde přidávat a přesouvat.
- **Menu a patička**: odkazy v menu a loga partnerů.

Texty jsou převzaté beze změny z původního webu včetně překlepů. Měnit je jde až po dohodě s klientem.

## Kde co je

| Místo | Co tam je |
| --- | --- |
| `src/obsah/` | Texty (novinky, akce, galerie, podstránky, úvodní stránka, menu a patička) |
| `src/assets/img/` | Fotky v původní velikosti, web si je při sestavení zmenší |
| `keystatic.config.ts` | Formuláře administrace |
| `src/bloky/` | Jeden soubor = jedna sekce stránky |
| `src/components/Sekce.astro` | Která sekce z administrace se vykreslí kterým souborem |
| `src/components/` | Hlavička, patička, praporky, fotka |
| `src/styles/web.css` | Barvy, písma a vzhled |

Nová sekce: přidej její pole do `keystatic.config.ts`, soubor do `src/bloky/` a propoj je v `Sekce.astro`.

## Administrace na ostrém webu

Dokud je `KEYSTATIC_PROJEKT` v `keystatic.projekt.ts` prázdný, ostrý web administraci neobsahuje. Zapnutí pro klienta (přihlašuje se e-mailem, účet na GitHubu nepotřebuje):

1. Na [keystatic.cloud](https://keystatic.cloud) založ tým a projekt a připoj k němu tenhle repozitář. Členové týmu vidí všechny jeho projekty, proto má mít každý klient vlastní tým.
2. Do `keystatic.projekt.ts` napiš `tym/projekt`. Není to tajný údaj.
3. V nastavení projektu povol adresu ostrého webu a pozvi klienta do týmu.

Se zapnutou administrací se web sestavuje pro Netlify. Pro jiný hosting je potřeba vyměnit adaptér v `astro.config.ts`.

## Konec výstavy

Sekce „Místo konání“ na úvodní stránce má datum konce. Po tomto dni web sám ukáže text o ukončení, nic se nemusí publikovat.
