import type { ImageMetadata } from 'astro';

const soubory = import.meta.glob<{ default: ImageMetadata }>('/src/assets/img/**/*.{jpg,jpeg,png,webp,avif,gif,svg,JPG,JPEG,PNG}');

/** Najde soubor fotky podle cesty z administrace. */
export async function najdiFotku(cesta?: string | null): Promise<ImageMetadata | undefined> {
  if (!cesta) return undefined;
  const nacti = soubory[cesta];
  if (!nacti) throw new Error(`Obrázek ${cesta} neexistuje.`);
  return (await nacti()).default;
}

/** Na fotku přes celou šířku stránky je potřeba aspoň tolik pixelů. */
export const VELKA = 1200;
