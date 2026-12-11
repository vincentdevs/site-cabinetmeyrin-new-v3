/* Design system documentation page. Samples reuse real copy from the site so nothing new is claimed. */
import { Acts, Button, Card, CareList, Facts, Faq, Ill, People, Photo, Portrait, Posts, Section, SectionHead, Steps } from '../ds';
import { theme, pages, UI, brand } from '../lib/site';

export function UiKit({ lang }: { lang: 'fr' | 'en' }) {
  const fr = lang === 'fr';
  const home = pages.find((p) => p.lang === lang && (p.path === '' || p.path === 'en/'));
  const soin = pages.find((p) => p.lang === lang && p.template === 'article|faq|close');
  const about = home.sections.find((s: any) => s.type === 'about');
  const team = home.sections.find((s: any) => s.type === 'team-home');
  const visite = home.sections.find((s: any) => s.type === 'visite');
  const blog = home.sections.find((s: any) => s.type === 'blog-sec');
  const hfam = home.sections.find((s: any) => s.type === 'hfam');
  const faq = soin.sections.find((s: any) => s.type === 'faq');
  const facts = pages.find((p) => p.lang === lang && /cabinets\/meyrin\/$/.test(p.path)).sections.find((s: any) => s.type === 'loc-facts');
  const t = fr ? {
    intro: 'Un seul système de composants React, rendu en HTML statique par Astro. Trois thèmes partagent les mêmes composants et ne changent que les variables de marque : couleurs, polices, rayons.',
    colors: 'Couleurs', colorsNote: 'La palette de la version, plus les variables sémantiques dérivées. Tout texte posé sur un fond atteint au moins 4,5:1 de contraste.',
    type: 'Typographie', typeNote: `Titres en ${theme.fonts.display}, texte en ${theme.fonts.text}. Les polices sont hébergées sur le site, pas de requête externe.`,
    buttons: 'Boutons et liens', cards: 'Cartes et listes de soins', photos: 'Photos', photosNote: 'Règle unique : une photo est toujours montrée entière, à son propre format. Jamais de recadrage automatique, jamais de texte posé sur des visages. Les portraits gardent un format 4:5.',
    people: 'Équipe', facts: 'Informations pratiques', steps: 'Étapes', faq: 'Questions fréquentes', posts: 'Articles', tones: 'Bandes de ton', tonesNote: 'Une section peut être posée sur le fond de base, sur une teinte, ou sur une bande sombre. Les composants s’adaptent sans règle supplémentaire.',
    base: 'Fond de base', tint: 'Teinte', dark: 'Bande sombre', ill: 'Illustrations', illNote: 'Les pictogrammes au trait prennent la couleur du texte via un masque CSS, donc ils restent lisibles sur chaque fond.',
    motion: 'Mouvement', motionNote: 'Les éléments arrivent une fois en entrant dans l’écran (fondu et 12 px de montée, 500 ms), puis plus rien ne bouge. Avec la préférence « réduire les animations », rien ne bouge du tout.',
    logo: 'Logo', logoNote: 'Le logo complet sur fond clair, la version blanche sur bande sombre et en pied de page.',
  } : {
    intro: 'One React component system, rendered to static HTML by Astro. Three themes share the same components and only change brand variables: colours, typefaces, radii.',
    colors: 'Colours', colorsNote: 'The version palette plus the semantic variables derived from it. Every text on a background reaches at least 4.5:1 contrast.',
    type: 'Typography', typeNote: `Headings in ${theme.fonts.display}, text in ${theme.fonts.text}. Fonts are self-hosted, no external request.`,
    buttons: 'Buttons and links', cards: 'Cards and treatment lists', photos: 'Photos', photosNote: 'One rule: a photo is always shown whole, at its own ratio. No automatic cropping, no text laid over faces. Portraits keep a 4:5 format.',
    people: 'Team', facts: 'Practical facts', steps: 'Steps', faq: 'Frequently asked questions', posts: 'Articles', tones: 'Tone bands', tonesNote: 'A section can sit on the base background, on a tint, or on a dark band. Components adapt with no extra rules.',
    base: 'Base background', tint: 'Tint', dark: 'Dark band', ill: 'Illustrations', illNote: 'Line pictograms take the text colour through a CSS mask, so they stay legible on every background.',
    motion: 'Motion', motionNote: 'Elements arrive once as they enter the viewport (fade and a 12 px rise, 500 ms), then nothing moves. With the “reduce motion” preference nothing moves at all.',
    logo: 'Logo', logoNote: 'The full logo on light backgrounds, the white version on dark bands and in the footer.',
  };
  const sw = (bg: string, name: string, v: string) => <div className="swatch"><div style={{ background: bg }} /><p><b>{name}</b>{v}</p></div>;
  const vars = ['--bg', '--bg-2', '--surface', '--ink', '--ink-2', '--muted', '--accent', '--accent-soft', '--dark', '--btn-bg'];
  return (
    <>
      <div className="hero hero-plain hero-band">
        <div className="wrap hero-in">
          <div className="hero-txt">
            <h1>{UI[lang].uiKit}</h1>
            <p className="lead">{theme.name} · {theme.tagline[lang]}</p>
            <p className="lead">{t.intro}</p>
          </div>
        </div>
      </div>
      <Section>
        <div className="kit">
          <div>
            <h2>{t.colors}</h2>
            <p className="kit-note">{t.colorsNote}</p>
            <div className="swatches" style={{ marginTop: 20 }}>
              {theme.palette.map((c, i) => sw(c, `Palette ${i + 1}`, c))}
              {vars.map((v) => sw(`var(${v})`, v, ''))}
            </div>
          </div>
          <div>
            <h2>{t.logo}</h2>
            <p className="kit-note">{t.logoNote}</p>
            <div className="grid grid-2" style={{ marginTop: 20 }}>
              <div className="kit-demo" style={{ placeItems: 'center' }}><img src={brand(theme.logo)} alt="Cabinet Dentaire Meyrin" width="220" height="82" style={{ height: 70, width: 'auto' }} /></div>
              <div className="kit-demo tone-dark" style={{ background: 'var(--dark)', placeItems: 'center', borderStyle: 'solid' }}><img src={brand(theme.logoWhite)} alt="Cabinet Dentaire Meyrin" width="220" height="78" style={{ height: 70, width: 'auto' }} /></div>
            </div>
          </div>
          <div>
            <h2>{t.type}</h2>
            <p className="kit-note">{t.typeNote}</p>
            <div className="kit-row" style={{ marginTop: 20 }}>
              <div className="type-sample"><small>h1 · {theme.fonts.display}</small><p className="as-h1">{UI[lang].homeH1}</p></div>
              <div className="type-sample"><small>h2</small><h2>{about.h2}</h2></div>
              <div className="type-sample"><small>h3</small><h3>{about.trust[0].dt}</h3></div>
              <div className="type-sample"><small>lead · {theme.fonts.text}</small><p className="lead">{about.lead}</p></div>
              <div className="type-sample"><small>body</small><p>{about.trust[0].dd}</p><p className="muted small">{about.trust[1].dd}</p></div>
            </div>
          </div>
          <div>
            <h2>{t.buttons}</h2>
            <div className="kit-demo">
              <Acts acts={home.hero.acts} big />
              <Acts acts={home.hero.acts} />
              <div className="acts"><Button href={home.hero.acts[0].href} sm>{home.hero.acts[0].label}</Button><Button href={home.hero.acts[1].href} kind="line" sm>{home.hero.acts[1].label}</Button><Button href={team.more.href} kind="link">{team.more.label}</Button></div>
              <div className="acts"><span className="pill pill-dot">{hfam.h2}</span><span className="pill">{hfam.line}</span></div>
            </div>
          </div>
          <div>
            <h2>{t.tones}</h2>
            <p className="kit-note">{t.tonesNote}</p>
            <div className="grid grid-3" style={{ marginTop: 20 }}>
              {(['', 'tint', 'dark'] as const).map((tone) => (
                <div key={tone} className={`kit-demo ${tone ? `tone-${tone}` : ''}`} style={{ background: 'var(--bg)', color: 'var(--ink)', borderStyle: 'solid' }}>
                  <h3>{tone === 'dark' ? t.dark : tone === 'tint' ? t.tint : t.base}</h3>
                  <p style={{ color: 'var(--ink-2)' }}>{about.trust[2].dd}</p>
                  <div className="acts"><Button href={home.hero.acts[0].href} sm>{home.hero.acts[0].label}</Button><Button href={home.hero.acts[1].href} kind="line" sm>{home.hero.acts[1].label}</Button></div>
                </div>
              ))}
            </div>
          </div>
          <div>
            <h2>{t.cards}</h2>
            <div className="kit-row">
              <dl className="trust">{about.trust.slice(0, 3).map((x: any, k: number) => <div className="card" key={k}><dt>{x.dt}</dt><dd>{x.dd}</dd></div>)}</dl>
              <CareList items={hfam.items.slice(0, 3)} />
            </div>
          </div>
          <div>
            <h2>{t.photos}</h2>
            <p className="kit-note">{t.photosNote}</p>
            <div className="grid grid-2" style={{ marginTop: 20, alignItems: 'start' }}>
              <Photo name={theme.homeHero} alt={home.hero.photo.alt} sizes="(max-width: 900px) 100vw, 600px" className="photo-frame" />
              <div className="grid grid-2">
                <Photo name={blog.photo.name} alt={blog.photo.alt} sizes="300px" />
                <Portrait name={team.people[0].photo.name} alt={team.people[0].photo.alt} sizes="300px" />
              </div>
            </div>
          </div>
          <div>
            <h2>{t.people}</h2>
            <People people={team.people} />
          </div>
          <div>
            <h2>{t.facts}</h2>
            <Facts items={facts.facts.slice(0, 4)} tight />
          </div>
          <div>
            <h2>{t.steps}</h2>
            <Steps steps={visite.steps.slice(0, 3)} />
          </div>
          <div>
            <h2>{t.faq}</h2>
            <Faq items={faq.items.slice(0, 2)} />
          </div>
          <div>
            <h2>{t.posts}</h2>
            <Posts posts={blog.posts} />
          </div>
          <div>
            <h2>{t.ill}</h2>
            <p className="kit-note">{t.illNote}</p>
            <div className="acts" style={{ marginTop: 20, gap: 24 }}>{['toothbrush', 'tooth', 'implant', 'braces', 'protection', 'chair'].map((n) => <Ill key={n} name={n} />)}</div>
          </div>
          <div>
            <h2>{t.motion}</h2>
            <p className="kit-note">{t.motionNote} <code>.reveal</code> · <code>.reveal-stagger</code></p>
          </div>
        </div>
      </Section>
    </>
  );
}
