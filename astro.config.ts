import netlify from '@astrojs/netlify';
import react from '@astrojs/react';
import keystatic from '@keystatic/astro';
import { defineConfig } from 'astro/config';
import { KEYSTATIC_PROJEKT } from './keystatic.projekt.ts';

const vyvoj = process.argv.includes('dev');
const administrace = vyvoj || KEYSTATIC_PROJEKT !== '';

export default defineConfig({
  // Stránky webu jsou statické. Server potřebuje jen administrace na /keystatic.
  integrations: administrace ? [react(), keystatic()] : [],
  adapter: administrace && !vyvoj ? netlify({ imageCDN: false }) : undefined,
  // Staré adresy, které se při převodu změnily
  redirects: {
    '/gallery-item': '/fotogalerie-2/',
    '/kalendar-akci': '/nejblizsi-akce/',
    '/blog': '/novinky/',
    '/muzejni-noc': '/novinka/muzejni-noc/',
    '/prodlouzeni': '/novinka/prodlouzeni/',
    '/nove-dotisk-knihy-tamtamy-casu': '/novinka/nove-dotisk-knihy-tamtamy-casu/',
  },
});
