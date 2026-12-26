/** Dnešní den v Praze jako RRRR-MM-DD. */
const dnes = (ted: Date) => new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Prague' }).format(ted);

/** Výstava skončila, když je po jejím posledním dni. */
export const skoncila = (konec?: string | null, ted = new Date()) => !!konec && dnes(ted) > konec;
