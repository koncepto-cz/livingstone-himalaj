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
| `src/components/` | Hlavička, patička, záhlaví stránky, nadpis, fotka a další společné části |
| `src/styles/pohyb.css`, `src/pohyb.ts` | Efekty při najetí myší a odkrývání fotek při scrollu |
| `src/styles/web.css` | Barvy, písma, zlomy a vzhled |

Nová sekce: přidej její pole do `keystatic.config.ts`, soubor do `src/bloky/` a propoj je v `Sekce.astro`.

## Vzhled

Web odpovídá návrhu ve Figmě (varianta B). Zlomy: mobil do 767 px, tablet od 768, počítač od 1200, velký monitor od 1920. Obsah je široký nejvýš 1680 px, přes celou šířku jdou jen barvy a vybrané fotky, a to nejvýš 2560 px. Velikosti nadpisů a okraje jsou jako proměnné na začátku `web.css`.

Fotka novinky se ukáže přes celou šířku, jen když má aspoň 1200 px. Menší zůstane v původní velikosti, aby nebyla rozmazaná.

## Nasazení

Netlify je napojené na větev `main`. Každé nahrání do ní web znovu sestaví a zveřejní, proto rozpracované věci patří do větve `ladeni`. Nastavení je v `netlify.toml`, zatím včetně zákazu pro vyhledávače, který se před přepnutím ostré domény smaže.

Tarif Netlify zdarma má 300 kreditů měsíčně, jedno zveřejnění stojí 15 a 1 GB přenosu 20. Zdarma jde napojit jen veřejný repozitář organizace.

## Administrace na webu

Administrace je na adrese `/keystatic` a přihlašuje se do ní přes [Keystatic Cloud](https://keystatic.cloud). Uložení tam rovnou zapíše změnu do gitu. Tým a projekt určuje `keystatic.projekt.ts`, není to tajný údaj. Když ho necháš prázdný, web administraci neobsahuje.

Členové týmu vidí všechny jeho projekty, proto má mít každý klient vlastní tým. Zdarma jsou tři lidé na tým.

## Konec výstavy

Sekce „Místo konání“ na úvodní stránce má datum konce. Po tomto dni web sám ukáže text o ukončení, nic se nemusí publikovat.
