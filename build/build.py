#!/usr/bin/env python3
"""Build the three new versions (new-4, new-5, new-6) of the Cabinet Dentaire Meyrin site.

The copy, metadata and structured data come from new-3 (source of truth for every
patient-facing claim, see swan.md). This script re-templates the shell, the heroes and
the home page, and applies one stylesheet per version. Run from anywhere:

    python3 build/build.py
"""
from __future__ import annotations
import json, re, shutil, sys
from copy import copy
from pathlib import Path
from bs4 import BeautifulSoup, Tag
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / 'new-3'
ASSETS = ROOT / 'assets'
BASE = '/site-cabinetmeyrin-new-v3'
SITE = 'https://www.cabinetdentairemeyrin.com'

# ---------------------------------------------------------------- versions
VERSIONS = {
    'new-4': dict(
        name='Rivage', tagline_fr='Éditorial, palette 1', tagline_en='Editorial, palette 1',
        theme='#12263A', logo='logo-cdm-long-d.svg', logo_white='logo-cdm-blanc-d.png',
        fonts=['Fraunces', 'Figtree'],
        preload=['Fraunces-normal-600.woff2', 'Figtree-normal-400.woff2'],
        css='v4.css', home_hero='equipe-lac', about_photo='echange-patient', visite_photo='accueil',
        tones={'about': 'tint', 'soins-home': '', 'team-home': 'tint', 'visite': 'dark', 'locs': '', 'blog-sec': 'tint',
               'faq': 'tint', 'others': 'tint', 'philo': 'dark', 'vital': 'dark', 'cab-contact': 'dark', 'form-sec': 'tint',
               'urg-call': 'tint', 'compare': 'tint', 'gallery-sec': '', 'practice-facts': 'tint', 'cab-soins': '', 'team': ''},
        palette=['#12263A', '#748FA9', '#435C75'],
    ),
    'new-5': dict(
        name='Nuit', tagline_fr='Sombre et calme, palette 2', tagline_en='Dark and calm, palette 2',
        theme='#12263A', logo='logo-cdm-blanc-c.png', logo_white='logo-cdm-blanc-c.png',
        fonts=['Sora', 'Manrope'],
        preload=['Sora-normal-700.woff2', 'Manrope-normal-400.woff2'],
        css='v5.css', home_hero='equipe-lac-nuit', about_photo='soin-duo-fenetre', visite_photo='accueil',
        tones={'about': 'lift', 'soins-home': '', 'team-home': 'lift', 'visite': '', 'locs': 'lift', 'blog-sec': 'light',
               'faq': 'lift', 'others': 'lift', 'philo': 'lift', 'vital': 'lift', 'cab-contact': 'lift', 'form-sec': 'lift',
               'urg-call': 'lift', 'compare': 'lift', 'gallery-sec': '', 'practice-facts': 'lift', 'cab-soins': '', 'team': 'lift',
               'article': 'light', 'care-sec': 'light', 'profile-sec': 'light', 'team-sec': 'light', 'loc-facts': 'light',
               'contact': 'light', 'vsteps-sec': 'light', 'pform-sec': 'light', 'blog-list': 'light', 'fam': 'light', 'urg': 'light'},
        palette=['#12263A', '#2ED9A8', '#508AA8'],
    ),
    'new-6': dict(
        name='Lumière', tagline_fr='Moderne et chaleureux, palette 3', tagline_en='Modern and warm, palette 3',
        theme='#2B3A67', logo='logo-cdm-long.svg', logo_white='logo-cdm-blanc.png',
        fonts=['Bricolage-Grotesque', 'Nunito-Sans'],
        preload=['BricolageGrotesque-normal-800.woff2', 'NunitoSans-normal-400.woff2'],
        css='v6.css', home_hero='equipe-groupe', about_photo='accueil', visite_photo='radio-expliquee',
        tones={'about': '', 'soins-home': 'tint', 'team-home': '', 'visite': 'dark', 'locs': 'ice', 'blog-sec': '',
               'faq': 'tint', 'others': 'ice', 'philo': 'dark', 'vital': 'dark', 'cab-contact': 'dark', 'form-sec': 'tint',
               'urg-call': 'ice', 'compare': 'tint', 'gallery-sec': 'tint', 'practice-facts': '', 'cab-soins': 'ice', 'team': ''},
        palette=['#2B3A67', '#23FFED', '#7C898B'],
    ),
}

# Where the subject sits in each photo, so a cropped cover keeps the right scene.
FOCUS = {
    'accueil': '50% 55%', 'accueil-formulaire': '50% 50%', 'attente-dessins-large': '78% 50%',
    'comprendre-soins': '40% 50%', 'consultation': '50% 38%', 'consultation-equipe': '45% 50%',
    'controle-hygieniste': '50% 40%', 'dessins-mur': '50% 50%', 'dessins-mur-large': '58% 50%',
    'echange-patient': '38% 50%', 'equipe-fauteuil-blog': '50% 50%', 'equipe-fauteuil-large': '68% 50%',
    'equipe-groupe': '50% 42%', 'equipe-lac': '66% 48%', 'equipe-lac-nuit': '70% 50%', 'equipe-panorama': '72% 55%',
    'examen-fauteuil': '50% 45%', 'examen-loupes': '50% 40%', 'examen-loupes-large': '76% 50%',
    'examen-masque': '50% 45%', 'explication-bureau-large': '80% 55%', 'explication-dessin-large': '82% 55%',
    'fauteuil-lumiere': '50% 50%', 'fauteuil-pret': '50% 50%', 'hygiene': '50% 40%', 'hygieniste-large': '85% 50%',
    'instruments': '50% 50%', 'radio-expliquee': '50% 50%', 'radio-panoramique': '45% 50%',
    'radio-sourire-large': '82% 50%', 'radio-vue-large': '82% 50%', 'salle-attente': '50% 50%',
    'salle-bordeaux': '55% 50%', 'salle-soins-meyrin': '50% 50%', 'salle-soins-panoramique': '50% 50%',
    'salle-soins-vitre': '50% 50%', 'salle-vide-large': '70% 50%', 'soin-assistante': '50% 50%',
    'soin-duo': '50% 45%', 'soin-duo-fenetre': '50% 45%', 'soin-large': '50% 50%', 'soin-loupes': '50% 40%',
    'soin-precis': '50% 40%', 'sterilisation': '50% 50%', 'sterilisation-fenetre': '50% 50%',
    'salle-turquoise': '50% 50%',
}
POST_PHOTOS = {
    'controle-sans-douleur': 'consultation-equipe',
    'dents-de-sagesse-faut-il-les-retirer': 'radio-panoramique',
    'blanchiment-ce-qui-change': 'echange-patient',
    'premier-rendez-vous-enfant': 'dessins-mur',
}
STR = {
    'fr': dict(eyebrow='Dentiste à Meyrin, Genève',
               h1='Un cabinet dentaire à Meyrin où l’on soigne comme on aimerait être soigné',
               title='Dentiste à Meyrin, Genève et Nyon | Cabinet Dentaire Meyrin',
               facts=[('Adresse', 'Place de la Diversité 1, 1217 Meyrin'), ('Horaires', 'Lundi au vendredi, 8h à 18h30'),
                      ('Téléphone', '022 320 19 19'), ('Langues', 'Français, anglais, allemand, italien, espagnol et portugais, selon la personne qui vous reçoit')],
               soins_all='Tous les soins', see='Voir', photo_credit='Photo d’illustration', menu='Menu', close='Fermer',
               versions='Versions du site', open='Ouvrir', current='Version actuelle'),
    'en': dict(eyebrow='Dentist in Meyrin, Geneva',
               h1='A dental practice in Meyrin where we treat you the way we’d like to be treated',
               title='Dentist in Meyrin, Geneva and Nyon | Cabinet Dentaire Meyrin',
               facts=[('Address', 'Place de la Diversité 1, 1217 Meyrin'), ('Hours', 'Monday to Friday, 8am to 6.30pm'),
                      ('Phone', '022 320 19 19'), ('Languages', 'French, English, German, Italian, Spanish and Portuguese, depending on who receives you')],
               soins_all='All treatments', see='See', photo_credit='Illustration photo', menu='Menu', close='Close',
               versions='Site versions', open='Open', current='Current version'),
}

# ---------------------------------------------------------------- helpers
_dims: dict[str, tuple[int, int]] = {}
def photo_sizes(kind: str, name: str):
    """Available widths and the intrinsic ratio of a photo."""
    d = ASSETS / 'img' / kind
    widths = sorted({int(m.group(1)) for f in d.glob(f'{name}-*.*') if (m := re.search(r'-(\d+)\.(jpg|png|webp)$', f.name))})
    exts = {f.suffix for f in d.glob(f'{name}-{widths[-1]}.*')}
    key = f'{kind}/{name}'
    if key not in _dims:
        big = next(d.glob(f'{name}-{widths[-1]}.jpg'), None) or next(d.glob(f'{name}-{widths[-1]}.png'))
        _dims[key] = Image.open(big).size
    return widths, exts, _dims[key]

def picture(kind: str, name: str, alt: str = '', sizes: str = '100vw', lazy: bool = True, cls: str = '', ratio: str | None = None) -> str:
    widths, exts, (w, h) = photo_sizes(kind, name)
    raster = '.png' if '.png' in exts and '.jpg' not in exts else '.jpg'
    src = lambda ext: ', '.join(f'{BASE}/assets/img/{kind}/{name}-{x}{ext} {x}w' for x in widths)
    webp = f'<source type="image/webp" srcset="{src(".webp")}" sizes="{sizes}">' if '.webp' in exts else ''
    load = 'loading="lazy" decoding="async"' if lazy else 'fetchpriority="high" decoding="async"'
    pos = FOCUS.get(name, '50% 50%')
    style = f' style="--pos: {pos}{"; --ratio: " + ratio if ratio else ""}"'
    return (f'<picture class="pic {cls}"{style}>{webp}<img src="{BASE}/assets/img/{kind}/{name}-{widths[-1]}{raster}" '
            f'srcset="{src(raster)}" sizes="{sizes}" alt="{alt}" width="{w}" height="{h}" {load}></picture>')

def frag(html: str) -> Tag:
    return BeautifulSoup(html, 'html.parser')

def text(el) -> str:
    return el.get_text(' ', strip=True) if el else ''

def photo_name(img_src: str) -> tuple[str, str]:
    m = re.search(r'/img/(photos|stock|team)/([a-z0-9-]+?)-\d+\.(jpg|png|webp)$', img_src)
    return (m.group(1), m.group(2)) if m else ('photos', 'equipe-panorama')

def esc(s: str) -> str:
    return s.replace('&', '&amp;').replace('"', '&quot;').replace('<', '&lt;')

# ---------------------------------------------------------------- CSS
def font_css(fonts: list[str]) -> str:
    out = []
    for f in fonts:
        css = (ASSETS / 'fonts' / f'{f}.css').read_text()
        css = re.sub(r"url\(['\"]?(?!/)([^'\")]+)['\"]?\)", lambda m: f'url("{BASE}/assets/fonts/{m.group(1)}")', css)
        out.append(css.strip())
    return '\n'.join(out)

def build_css(ver: str, cfg: dict) -> str:
    shared = (ROOT / 'build' / 'shared.css').read_text().replace('__BASE__', BASE)
    own = (ROOT / 'build' / cfg['css']).read_text().replace('__BASE__', BASE)
    return f"/* {ver} {cfg['name']}: built by build/build.py from build/shared.css and build/{cfg['css']}. Edit those, not this file. */\n" + font_css(cfg['fonts']) + '\n' + shared + '\n' + own

# ---------------------------------------------------------------- page transform
class Page:
    def __init__(self, path: Path, ver: str, cfg: dict):
        self.path = path
        self.rel = path.relative_to(SRC).as_posix()
        self.ver, self.cfg = ver, cfg
        self.en = self.rel.startswith('en/')
        self.lang = 'en' if self.en else 'fr'
        self.s = STR[self.lang]
        self.soup = BeautifulSoup(path.read_text(), 'html.parser')
        self.home = self.rel in ('index.html', 'en/index.html')
        self.prefix = f'{BASE}/{ver}/' + ('en/' if self.en else '')

    # ---- head
    def head(self, hero_img: str | None) -> str:
        so = self.soup
        title = text(so.title)
        if self.home:
            title = self.s['title']
        elif len(title) <= 34 and 'Cabinet Dentaire Meyrin' not in title:
            title += ' | Cabinet Dentaire Meyrin'
        desc = so.find('meta', attrs={'name': 'description'})['content']
        canonical = so.find('link', rel='canonical')['href']
        alts = ''.join(str(l) for l in so.find_all('link', rel='alternate'))
        fr_alt = so.find('link', rel='alternate', hreflang='fr')
        xdef = f'<link rel="alternate" hreflang="x-default" href="{fr_alt["href"]}">' if fr_alt else ''
        og_img = f'{SITE}/assets/img/{hero_img}' if hero_img else f'{SITE}/assets/img/photos/equipe-groupe-1600.jpg'
        ld = ''.join(str(s) for s in so.find_all('script', type='application/ld+json'))
        ld += self.extra_ld(canonical)
        pre = ''.join(f'<link rel="preload" href="{BASE}/assets/fonts/{f}" as="font" type="font/woff2" crossorigin>' for f in self.cfg['preload'])
        return f'''<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="robots" content="noindex, nofollow">
<title>{esc(title)}</title>
<meta name="description" content="{esc(desc)}">
<link rel="canonical" href="{canonical}">
{alts}{xdef}
<meta name="theme-color" content="{self.cfg['theme']}">
<meta property="og:type" content="website">
<meta property="og:locale" content="{'en_GB' if self.en else 'fr_CH'}">
<meta property="og:site_name" content="Cabinet Dentaire Meyrin">
<meta property="og:title" content="{esc(title)}">
<meta property="og:description" content="{esc(desc)}">
<meta property="og:url" content="{canonical}">
<meta property="og:image" content="{og_img}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="{BASE}/{self.ver}/favicon.svg" type="image/svg+xml">
{pre}
<link rel="stylesheet" href="{BASE}/{self.ver}/styles.css">
{ld}
</head>'''

    def extra_ld(self, canonical: str) -> str:
        out = []
        crumbs = self.soup.select('.crumbs ol li')
        if crumbs:
            items = []
            for i, li in enumerate(crumbs, 1):
                a = li.find('a')
                url = canonical if not a else re.sub(r'^' + re.escape(BASE) + r'/new-3/', SITE + '/new-3/', a['href'])
                items.append({'@type': 'ListItem', 'position': i, 'name': text(li), 'item': url})
            out.append({'@context': 'https://schema.org', '@type': 'BreadcrumbList', 'itemListElement': items})
        faqs = self.soup.select('.faq details')
        if faqs:
            out.append({'@context': 'https://schema.org', '@type': 'FAQPage', 'mainEntity': [
                {'@type': 'Question', 'name': text(d.find('summary')), 'acceptedAnswer': {'@type': 'Answer', 'text': text(d.select_one('.faq-a'))}}
                for d in faqs]})
        return ''.join(f'<script type="application/ld+json">{json.dumps(o, ensure_ascii=False)}</script>' for o in out)

    # ---- shell
    def header(self) -> str:
        so = self.soup
        nav = so.select_one('header.top nav.nav ul')
        cta = so.select_one('.top-cta')
        urg = cta.select_one('.btn-urg'); book = cta.select_one('a.btn:not(.btn-urg)'); lang = cta.select_one('.lang-switch')
        burger = so.select_one('.burger'); search = so.select_one('.search'); menu = so.select_one('.menu')
        home = self.prefix
        skip = text(so.select_one('.skip'))
        srch_btn = so.select_one('.search-btn')
        return f'''<a class="skip" href="#contenu">{skip}</a>
<header class="top" id="top">
  <div class="wrap top-in">
    <a class="mark" href="{home}" aria-label="Cabinet Dentaire Meyrin"><img src="{BASE}/assets/brand/{self.cfg['logo']}" alt="Cabinet Dentaire Meyrin" width="150" height="56"></a>
    <nav class="nav" aria-label="Navigation">{nav}</nav>
    <div class="top-cta">
      {srch_btn}
      <a class="urg-link" href="{urg['href']}">{text(urg)}</a>
      <a class="btn btn-top" href="{book['href']}" target="_blank" rel="noopener">{text(book)}</a>
      {lang}
    </div>
    {burger}
  </div>
  <div class="menu" id="menu" hidden>
    <div class="wrap menu-in">
      <nav aria-label="Navigation">{nav}</nav>
      <div class="menu-side">
        {menu.select_one('.menu-acts')}
        {menu.select_one('.menu-links')}
        {menu.select_one('.menu-info')}
      </div>
    </div>
  </div>
  {search}
</header>
{so.select_one('nav.dock')}'''

    def footer(self) -> str:
        so = self.soup
        f = so.select_one('footer.foot')
        cols = f.select('.foot-grid > div:not(.foot-about)')
        hook = f.select_one('.foot-hook'); about = f.select_one('.foot-about-p'); legal = f.select_one('.foot-legal')
        return f'''<footer class="foot">
  <div class="wrap">
    <div class="foot-grid">
      <div class="foot-about">
        <img class="foot-logo" src="{BASE}/assets/brand/{self.cfg['logo_white']}" alt="Cabinet Dentaire Meyrin" width="200" height="71" loading="lazy">
        {hook}{about}
      </div>
      {''.join(str(c) for c in cols)}
    </div>
    {legal}
  </div>
</footer>'''

    # ---- hero
    def hero(self, main: Tag) -> tuple[str, str | None]:
        h = main.select_one('.hero')
        crumbs = h.select_one('.crumbs'); h1 = h.select_one('h1'); lead = h.select_one('.lead'); acts = h.select_one('.acts')
        img = h.select_one('.hero-bg img')
        kind, name = photo_name(img['src']) if img else ('photos', 'equipe-panorama')
        alt = img.get('alt', '') if img is not None else ''
        person = 'hx-person' in h.get('class', [])
        for el in (crumbs, h1, lead, acts):
            if el is not None:
                el.extract()
        h.decompose()
        if self.home:
            kind, name = 'photos', self.cfg['home_hero']
            h1.string = self.s['h1']
            # the team photo is described once, in the picture's alt
            alt = text(h1)
            facts = ''.join(f'<div class="fact"><dt>{k}</dt><dd>{v}</dd></div>' for k, v in self.s['facts'])
            html = f'''<header class="ph ph-home">
  <div class="ph-wrap">
  <div class="ph-media">{picture(kind, name, alt, '100vw', lazy=False)}</div>
  <div class="wrap ph-in">
    <div class="ph-txt">
      <p class="eyebrow">{self.s['eyebrow']}</p>
      {h1}{lead}{acts}
    </div>
  </div>
  </div>
</header>
<section class="strip" aria-label="{self.s['facts'][0][0]}, {self.s['facts'][1][0]}, {self.s['facts'][2][0]}"><div class="wrap"><dl class="strip-in">{facts}</dl></div></section>'''
            return html, f'{kind}/{name}-1600.jpg'
        if person:
            html = f'''<header class="ph ph-person">
  <div class="wrap ph-in">
    <div class="ph-txt">{crumbs}{h1}{lead}{acts}</div>
    <div class="ph-fig">{picture(kind, name, alt, '(max-width: 900px) 60vw, 420px', lazy=False)}</div>
  </div>
</header>'''
            return html, f'{kind}/{name}-960.png'
        html = f'''<header class="ph ph-page">
  <div class="ph-media">{picture(kind, name, alt, '100vw', lazy=False)}</div>
  <div class="wrap ph-in">
    <div class="ph-txt">{crumbs}{h1}{lead}{acts}</div>
  </div>
</header>'''
        return html, f'{kind}/{name}-1600.jpg'

    # ---- home body
    def home_body(self, main: Tag) -> str:
        cfg, s = self.cfg, self.s
        about = main.select_one('section.about')
        about_h = about.select_one('.about-txt h2'); about_lead = about.select_one('.about-txt .lead')
        diff_h = about.select_one('.about-diff-h')
        trust = ''.join(f'<li><span class="n" aria-hidden="true">{i:02d}</span><h3>{text(d.dt)}</h3><p>{text(d.dd)}</p></li>'
                        for i, d in enumerate(about.select('.trust-item'), 1))
        about_html = f'''<section class="about {cfg['tones']['about']}" aria-labelledby="about-h">
  <div class="wrap about-in">
    <div class="about-media">{picture('photos', cfg['about_photo'], '', '(max-width: 900px) 100vw, 46vw', cls='r-l')}</div>
    <div class="about-txt">{about_h}{about_lead}</div>
  </div>
  <div class="wrap trust-wrap"><h3 class="trust-h">{text(diff_h)}</h3><ol class="trust">{trust}</ol></div>
</section>'''
        # care families
        head = main.select_one('.soins-head .sec-head')
        fams = []
        for i, sec in enumerate(main.select('section.hfam'), 1):
            fam = sec['aria-labelledby'].replace('hfam-', '')
            vis = sec.select_one('.fam-dot'); alt = vis.get('aria-label', '') if vis else ''
            h2 = sec.select_one('h2'); line = sec.select_one('.fam-line'); p = sec.select_one('.hfam-txt > p:not(.fam-line)')
            cl = sec.select_one('.care-list')
            for a in cl.select('li > a'):
                a.append(frag('<span class="arr" aria-hidden="true"></span>'))
            href = f'{self.prefix}soins/{fam}/'
            h2_html = f'<h2 id="hfam-{fam}"><a href="{href}">{h2.decode_contents()}</a></h2>'
            fams.append(f'''<article class="hfam {'hfam-flip' if i % 2 == 0 else ''}" aria-labelledby="hfam-{fam}">
  <div class="wrap hfam-in">
    <div class="hfam-media">{picture('photos', f'famille-{fam}', alt, '(max-width: 900px) 100vw, 34vw', cls='r-l')}<span class="hfam-n" aria-hidden="true">{i:02d}</span></div>
    <div class="hfam-txt">{h2_html}{line}{p}{cl}<a class="link" href="{href}">{s['soins_all']} · {text(h2)}</a></div>
  </div>
</article>''')
        soins_html = f'''<section class="soins-home {cfg['tones']['soins-home']}" aria-labelledby="soins-h">
  <div class="wrap sec-head">{head.select_one('h2')}{head.select_one('p')}</div>
  {''.join(fams)}
</section>'''
        # team
        team = main.select_one('section.team-home')
        th = team.select_one('.sec-head')
        cards = ''.join(str(li) for li in team.select('.thc-grid > li'))
        more = team.select_one('.more')
        team_html = f'''<section class="team-home {cfg['tones']['team-home']}" aria-labelledby="team-home-h">
  <div class="wrap">
    <div class="sec-head sec-split"><div>{th.select_one('.team-home-label')}{th.select_one('h2')}</div>{th.select_one('p')}</div>
    <ul class="thc-grid">{cards}</ul>{more or ''}
  </div>
</section>'''
        # first visit
        vis = main.select_one('section.visite')
        vh = vis.select_one('h2'); steps = vis.select_one('.steps'); link = vis.select_one('a.link')
        visite_html = f'''<section class="visite {cfg['tones']['visite']}" aria-labelledby="visite-h">
  <div class="wrap visite-in">
    <div class="visite-txt">{vh}{steps}{link}</div>
    <div class="visite-pic">{picture('photos', cfg['visite_photo'], '', '(max-width: 900px) 100vw, 42vw', cls='r-l')}</div>
  </div>
</section>'''
        # practices
        locs = main.select_one('section.locs')
        lt = locs.select_one('.locs-home-txt')
        tiles = []
        for li in locs.select('.loc-tile'):
            a = li.select_one('a'); img = a.select_one('img'); kind, name = photo_name(img['src'])
            body = a.select_one('.loc-tile-body') or a
            parts = [str(x) for x in a.select(".loc-tile-name, .loc-tile-place")]
            if not parts:  # fall back to any spans after the picture
                parts = [str(x) for x in a.find_all('span', recursive=False) if 'loc-tile-pic' not in x.get('class', [])]
            tag = a.select_one('.loc-tag')
            tiles.append(f'''<li class="loc-tile"><a href="{a['href']}" data-choose="{a.get('data-choose', '')}">
  <span class="loc-tile-pic">{picture(kind, name, img.get('alt', ''), '(max-width: 900px) 100vw, 40vw', cls='r-l')}{tag or ''}</span>
  <span class="loc-tile-body">{''.join(parts)}</span></a></li>''')
        locs_html = f'''<section class="locs {cfg['tones']['locs']}" aria-labelledby="locs-h">
  <div class="wrap locs-in">
    <div class="locs-txt">{lt.select_one('h2')}{lt.select_one('p')}</div>
    <ul class="loc-tiles">{''.join(tiles)}</ul>
  </div>
</section>'''
        # blog
        blog = main.select_one('section.blog-sec')
        bh = blog.select_one('.sec-head')
        posts = self.posts(blog.select('.post'), 'h3')
        blog_html = f'''<section class="blog-sec {cfg['tones']['blog-sec']}" aria-labelledby="blog-h">
  <div class="wrap">
    <div class="sec-head sec-split">{bh.select_one('h2')}{bh.select_one('p')}</div>
    <ul class="posts">{posts}</ul>{blog.select_one('.more') or ''}
  </div>
</section>'''
        close = main.select_one('section.close')
        return about_html + soins_html + team_html + visite_html + locs_html + blog_html + str(close)

    def posts(self, items, htag: str) -> str:
        out = []
        for li in items:
            a = li.select_one('a'); slug = a['href'].rstrip('/').rsplit('/', 1)[-1]
            k = a.select_one('.post-k'); h = a.select_one(htag); p = a.select_one('p'); link = a.select_one('.link')
            out.append(f'''<li class="post"><a href="{a['href']}"><span class="post-pic">{picture('photos', POST_PHOTOS.get(slug, 'dessins-mur'), '', '(max-width: 900px) 100vw, 33vw', cls='r-m')}</span>
<span class="post-body">{k}{h}{p}{link}</span></a></li>''')
        return ''.join(out)

    # ---- generic interior body
    def interior_body(self, main: Tag) -> str:
        tones = self.cfg['tones']
        for sec in main.find_all(['section', 'div'], recursive=False):
            cls = sec.get('class', [])
            for c in cls:
                if c in tones and tones[c]:
                    sec['class'] = cls + [tones[c]]
                    break
        # blog listing gets photos
        bl = main.select_one('.blog-list')
        if bl:
            ul = bl.select_one('.posts')
            ul.replace_with(frag(f'<ul class="posts posts-big">{self.posts(ul.select(".post"), "h2")}</ul>'))
        # arrows on care lists and rows
        for a in main.select('.care-list li > a, .care-rows li > a, .others-list li > a, .fam-list li > a, .side-links li > a'):
            a.append(frag('<span class="arr" aria-hidden="true"></span>'))
        # focal points on remaining photos
        for img in main.select('img'):
            kind, name = photo_name(img.get('src', ''))
            if name in FOCUS and img.parent.name == 'picture':
                img.parent['style'] = f'--pos: {FOCUS[name]}'
                img.parent['class'] = img.parent.get('class', []) + ['pic']
        for pic in main.select('.video-slot > picture, .loc-pic picture, .fam-pic picture, .philo-pic picture, .gallery picture, .visite-pic picture'):
            pic['class'] = pic.get('class', []) + ['pic']
        return ''.join(str(c) for c in main.contents)

    # ---- assemble
    def build(self) -> str:
        main = self.soup.select_one('main')
        hero_html, hero_img = self.hero(main)
        body = self.home_body(main) if self.home else self.interior_body(main)
        html = f'''<!doctype html>
<html lang="{self.soup.html.get('lang', 'fr-CH')}" data-v="{self.ver}">
{self.head(hero_img)}
<body class="{'is-home' if self.home else 'is-page'}">
{self.header()}
<main id="contenu">
{hero_html}
{body}
</main>
{self.footer()}
<script src="{BASE}/{self.ver}/script.js" defer></script>
</body>
</html>
'''
        html = html.replace(f'{BASE}/new-3/', f'{BASE}/{self.ver}/').replace(f'{SITE}/new-3/', f'{SITE}/{self.ver}/')
        return html

# ---------------------------------------------------------------- root chooser
def root_index():
    cards = ''
    for ver, cfg in [('new-3', None)] + list(VERSIONS.items()):
        if cfg is None:
            cards += f'<li><a href="./new-3/"><span class="sw"><i style="background:#2B3A67"></i><i style="background:#23FFED"></i><i style="background:#7C898B"></i></span><b>new-3</b><span>Version actuelle, Bricolage Grotesque et DM Sans</span></a></li>'
            continue
        sw = ''.join(f'<i style="background:{c}"></i>' for c in cfg['palette'])
        cards += f'<li><a href="./{ver}/"><span class="sw">{sw}</span><b>{ver} · {cfg["name"]}</b><span>{cfg["tagline_fr"]}, {cfg["fonts"][0].replace("-", " ")} et {cfg["fonts"][1].replace("-", " ")}</span></a></li>'
    (ROOT / 'index.html').write_text(f'''<!doctype html>
<html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex, nofollow">
<title>Cabinet Dentaire Meyrin, versions du site</title>
<style>body{{margin:0;font:17px/1.5 system-ui,sans-serif;background:#F4F6F8;color:#12263A;display:grid;place-items:center;min-height:100vh;padding:24px}}
h1{{font-size:22px;margin:0 0 20px}}ul{{list-style:none;padding:0;margin:0;display:grid;gap:14px;width:min(640px,100%)}}
a{{display:grid;grid-template-columns:auto 1fr;gap:4px 18px;align-items:center;padding:18px 22px;background:#fff;border-radius:14px;color:inherit;text-decoration:none;box-shadow:0 1px 2px rgba(18,38,58,.08)}}
a:hover{{box-shadow:0 8px 24px -12px rgba(18,38,58,.35)}}.sw{{grid-row:1/3;display:flex;gap:4px}}.sw i{{width:18px;height:40px;border-radius:6px;display:block}}
b{{font-size:18px}}a>span:last-child{{font-size:15px;color:#435C75}}</style></head>
<body><div><h1>Cabinet Dentaire Meyrin, versions du site</h1><ul>{cards}</ul></div></body></html>
''')

# ---------------------------------------------------------------- main
def main():
    only = set(sys.argv[1:])
    for ver, cfg in VERSIONS.items():
        if only and ver not in only:
            continue
        out = ROOT / ver
        if out.exists():
            shutil.rmtree(out)
        out.mkdir()
        (out / 'styles.css').write_text(build_css(ver, cfg))
        (out / 'script.js').write_text((ROOT / 'build' / 'script.js').read_text())
        for f in ('AGENTS.md', 'swan.md'):
            shutil.copy(ROOT / f, out / f)
        fav = (SRC / 'favicon.svg').read_text().replace('#2B3A67', cfg['theme'])
        (out / 'favicon.svg').write_text(fav)
        for sj in SRC.rglob('search.json'):
            dst = out / sj.relative_to(SRC); dst.parent.mkdir(parents=True, exist_ok=True)
            dst.write_text(sj.read_text().replace(f'{BASE}/new-3/', f'{BASE}/{ver}/'))
        n = 0
        for p in sorted(SRC.rglob('*.html')):
            page = Page(p, ver, cfg)
            dst = out / page.rel; dst.parent.mkdir(parents=True, exist_ok=True)
            dst.write_text(page.build()); n += 1
        print(f'{ver}: {n} pages, css {len(build_css(ver, cfg)) // 1024} KB')
    root_index()

if __name__ == '__main__':
    main()
