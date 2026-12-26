// Fotky a nadpisy se odkryjí, až když k nim návštěvník doscrolluje. Vzhled je v styles/pohyb.css.
const html = document.documentElement;
html.dataset.pohyb = 'ano';

const odkryj = async (el: Element, poradi: number) => {
  // Podklad v barvě sekce drží, dokud se fotka nestáhne.
  if (el instanceof HTMLImageElement && !el.complete) await new Promise((hotovo) => { el.onload = el.onerror = hotovo; });
  (el as HTMLElement).style.setProperty('--d', `${Math.min(poradi, 5) * 0.09}s`);
  el.classList.add('je');
};

if (html.classList.contains('pohyb')) {
  const hlidac = new IntersectionObserver((zaznamy) => {
    zaznamy
      .filter((z) => z.isIntersecting)
      .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top || a.boundingClientRect.left - b.boundingClientRect.left)
      .forEach((z, i) => { hlidac.unobserve(z.target); void odkryj(z.target, i); });
  }, { rootMargin: '0px 0px -80px' });
  document.querySelectorAll('main section:not(.hero) img:not(dialog img), main :is(.slozeny, .titulek h1, section > h2, section > div > h2, .den)').forEach((el) => hlidac.observe(el));
}
