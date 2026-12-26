// Který blok ze Storybloku vykreslí která komponenta.
import { defineStoryblokBlocks } from '@storyblok/astro';
import Stranka from '../bloky/Stranka.astro';
import Uvod from '../bloky/Uvod.astro';
import TextBlok from '../bloky/TextBlok.astro';
import FotkaPresSirku from '../bloky/FotkaPresSirku.astro';
import Zastavky from '../bloky/Zastavky.astro';
import VelkaFotka from '../bloky/VelkaFotka.astro';
import Vyzva from '../bloky/Vyzva.astro';
import Galerie from '../bloky/Galerie.astro';
import Autor from '../bloky/Autor.astro';
import Navsteva from '../bloky/Navsteva.astro';

export const { StoryblokBlock } = defineStoryblokBlocks(() => ({
  components: {
    stranka: Stranka,
    uvod: Uvod,
    text_blok: TextBlok,
    fotka_pres_sirku: FotkaPresSirku,
    zastavky: Zastavky,
    velka_fotka: VelkaFotka,
    vyzva: Vyzva,
    galerie: Galerie,
    autor: Autor,
    navsteva: Navsteva,
  },
}));
