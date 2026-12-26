import { defineConfig } from 'astro/config';
import { loadEnv } from 'vite';

const env = loadEnv(process.env.NODE_ENV ?? 'development', process.cwd(), 'STORYBLOK_');
const nahled = env.STORYBLOK_NAHLED === 'ano';

// Ostrý web je čistě statický. Živý náhled ve Visual Editoru potřebuje vykreslovat na serveru.
export default defineConfig({
  output: nahled ? 'server' : 'static',
});
