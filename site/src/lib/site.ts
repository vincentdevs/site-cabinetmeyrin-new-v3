import photosJson from '../content/photos.json';
import chromeJson from '../content/chrome.json';

export type ThemeId = 'rivage' | 'nuit' | 'lumiere';

export interface Theme {
  id: ThemeId;
  dir: string;
  name: string;
  tagline: { fr: string; en: string };
  scheme: 'light' | 'dark';
  themeColor: string;
  palette: [string, string, string];
  logo: string;        // header logo (on the header background)
  logoWhite: string;   // footer / dark bands
  fonts: { display: string; text: string };
  preload: string[];
  homeHero: string;    // full team photo, shown whole
  aboutPhoto: string;
  visitePhoto: string;
}

export const THEMES: Record<ThemeId, Theme> = {
  rivage: {
    id: 'rivage', dir: 'new-4', name: 'Rivage', scheme: 'light', themeColor: '#12263A',
    tagline: { fr: 'Éditorial et apaisé, palette 1', en: 'Editorial and calm, palette 1' },
    palette: ['#12263A', '#748FA9', '#435C75'],
    logo: 'logo-cdm-long-d.svg', logoWhite: 'logo-cdm-blanc-d.png',
    fonts: { display: 'Fraunces', text: 'Figtree' },
    preload: ['Fraunces-normal-600.woff2', 'Figtree-normal-400.woff2'],
    homeHero: 'equipe-lac', aboutPhoto: 'echange-patient', visitePhoto: 'accueil',
  },
  nuit: {
    id: 'nuit', dir: 'new-5', name: 'Nuit', scheme: 'dark', themeColor: '#12263A',
    tagline: { fr: 'Sombre, net et chaleureux, palette 2', en: 'Dark, crisp and warm, palette 2' },
    palette: ['#12263A', '#2ED9A8', '#508AA8'],
    logo: 'logo-cdm-blanc-c.png', logoWhite: 'logo-cdm-blanc-c.png',
    fonts: { display: 'Sora', text: 'Manrope' },
    preload: ['Sora-normal-700.woff2', 'Manrope-normal-400.woff2'],
    homeHero: 'equipe-lac-nuit', aboutPhoto: 'soin-duo-fenetre', visitePhoto: 'accueil',
  },
  lumiere: {
    id: 'lumiere', dir: 'new-6', name: 'Lumière', scheme: 'light', themeColor: '#2B3A67',
    tagline: { fr: 'Lumineux et moderne, palette 3', en: 'Bright and modern, palette 3' },
    palette: ['#2B3A67', '#23FFED', '#7C898B'],
    logo: 'logo-cdm-long.svg', logoWhite: 'logo-cdm-blanc.png',
    fonts: { display: 'Bricolage Grotesque', text: 'Nunito Sans' },
    preload: ['BricolageGrotesque-normal-800.woff2', 'NunitoSans-normal-400.woff2'],
    homeHero: 'equipe-groupe', aboutPhoto: 'accueil', visitePhoto: 'radio-expliquee',
  },
};

export const theme: Theme = THEMES[(process.env.THEME as ThemeId) || 'rivage'];
export const REPO = '/site-cabinetmeyrin-new-v3/';
export const BASE = `${REPO}${theme.dir}/`;
export const ASSETS = `${REPO}assets/`;
export const DOMAIN = 'https://www.cabinetdentairemeyrin.com/';
export const PHONE = { label: '022 320 19 19', href: 'tel:+41223201919' };

/** Resolve an extracted href: "@/x/" is site-relative, "@@/x" is domain-relative. */
export function u(h?: string | null): string {
  if (!h) return '#';
  if (h.startsWith('@@/')) return DOMAIN + h.slice(3);
  if (h.startsWith('@/')) return BASE + h.slice(2);
  return h;
}
export function abs(path: string): string {
  return `${DOMAIN}${theme.dir}/${path}`;
}
export function brand(file: string): string {
  return `${ASSETS}brand/${file}`;
}
export function ill(name: string): string {
  return `${ASSETS}illustrations/${name}-line.svg`;
}

export interface PhotoMeta { dir: string; w: number; h: number; sizes: number[]; ext: string }
export const photos: Record<string, PhotoMeta> = photosJson as any;

export function photoAttrs(name: string, sizes = '100vw') {
  const m = photos[name];
  if (!m) throw new Error(`Unknown photo ${name}`);
  const dir = `${ASSETS}img/${m.dir}/`;
  const set = (ext: string) => m.sizes.map((s) => `${dir}${name}-${s}.${ext} ${s}w`).join(', ');
  const largest = m.sizes[m.sizes.length - 1];
  return { src: `${dir}${name}-${Math.min(largest, 1600)}.${m.ext}`, srcSet: set(m.ext), webp: set('webp'), width: m.w, height: m.h, sizes, ratio: `${m.w} / ${m.h}` };
}

export const chrome = chromeJson as Record<'fr' | 'en', any>;

/** Strings that the design adds and that do not exist in the source copy (UI labels only, no clinical claims). */
export const UI = {
  fr: {
    homeH1: 'Votre dentiste à Meyrin, Genève et Nyon',
    hours: 'Lundi au vendredi, 8h à 18h30',
    address: 'Place de la Diversité 1, 1217 Meyrin',
    bookNote: 'Agenda en ligne, à toute heure',
    menu: 'Menu', close: 'Fermer', search: 'Rechercher', readMore: 'Lire', seeAll: 'Voir', step: 'Étape',
    photoTeam: 'La photo de l’équipe au complet',
    uiKit: 'Design system et kit d’interface', versionOf: 'Version',
  },
  en: {
    homeH1: 'Your dentist in Meyrin, Geneva and Nyon',
    hours: 'Monday to Friday, 8am to 6.30pm',
    address: 'Place de la Diversité 1, 1217 Meyrin',
    bookNote: 'Online diary, any time',
    menu: 'Menu', close: 'Close', search: 'Search', readMore: 'Read', seeAll: 'See', step: 'Step',
    photoTeam: 'The whole team, in one photo',
    uiKit: 'Design system and UI kit', versionOf: 'Version',
  },
};

export function fontFaces(): string {
  const f = `${ASSETS}fonts/`;
  const latin = 'U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD';
  const ext = 'U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+0304, U+0308, U+0329, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C4, U+2113, U+2C60-2C7F, U+A720-A7FF';
  const face = (family: string, file: string, weight: number, range?: string) =>
    `@font-face{font-family:"${family}";font-style:normal;font-weight:${weight};font-display:swap;src:url("${f}${file}.woff2") format("woff2");${range ? `unicode-range:${range};` : ''}}`;
  const sets: Record<ThemeId, string[]> = {
    rivage: [
      ...[400, 500, 600].flatMap((w) => [face('Fraunces', `Fraunces-normal-${w}-ext`, w, ext), face('Fraunces', `Fraunces-normal-${w}`, w, latin)]),
      ...[400, 500, 700].flatMap((w) => [face('Figtree', `Figtree-normal-${w}-ext`, w, ext), face('Figtree', `Figtree-normal-${w}`, w, latin)]),
    ],
    nuit: [
      ...[500, 700].flatMap((w) => [face('Sora', `Sora-normal-${w}-ext`, w, ext), face('Sora', `Sora-normal-${w}`, w, latin)]),
      ...[400, 500, 700].flatMap((w) => [face('Manrope', `Manrope-normal-${w}-ext`, w, ext), face('Manrope', `Manrope-normal-${w}`, w, latin)]),
    ],
    lumiere: [
      ...[500, 700, 800].map((w) => face('Bricolage Grotesque', `BricolageGrotesque-normal-${w}`, w)),
      ...[400, 600, 700].flatMap((w) => [face('Nunito Sans', `NunitoSans-normal-${w}-ext`, w, ext), face('Nunito Sans', `NunitoSans-normal-${w}`, w, latin)]),
    ],
  };
  return sets[theme.id].join('\n');
}

import pagesJson from '../content/pages.json';
export const pages: any[] = pagesJson as any;
/** Alt text for a photo, taken from the source site in the same language. */
const ALT: Record<string, Record<string, string>> = { fr: {}, en: {} };
function walk(o: any, lang: string) {
  if (!o || typeof o !== 'object') return;
  if (Array.isArray(o)) { o.forEach((x) => walk(x, lang)); return; }
  if (o.name && o.dir && typeof o.alt === 'string' && o.alt) ALT[lang][o.name] = ALT[lang][o.name] || o.alt;
  Object.values(o).forEach((v) => walk(v, lang));
}
pages.forEach((p) => walk(p, p.lang));
export function photoAlt(lang: 'fr' | 'en', name: string): string | null { return ALT[lang][name] || ALT.fr[name] || null; }
