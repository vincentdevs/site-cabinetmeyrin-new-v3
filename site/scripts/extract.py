#!/usr/bin/env python3
"""Extract the new-3 preview (source of truth for copy) into structured JSON for the Astro site.

Copy is kept verbatim. Only internal hrefs (-> "@/path/") and image references (-> photo name)
are normalised so the Astro components can rebuild them for any version base path.
"""
import json, os, re, glob, sys
from bs4 import BeautifulSoup, NavigableString, Tag

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SRC = os.path.join(ROOT, 'new-3')
OUT = os.path.join(ROOT, 'site', 'src', 'content')
BASE = '/site-cabinetmeyrin-new-v3/new-3/'
DOMAIN = 'https://www.cabinetdentairemeyrin.com/new-3/'

def href(h):
    if not h: return h
    if h.startswith(BASE): return '@/' + h[len(BASE):]
    if h.startswith(DOMAIN): return '@/' + h[len(DOMAIN):]
    return h

def text(el):
    if el is None: return ''
    return re.sub(r'\s+', ' ', el.get_text(' ', strip=True)).replace(' ,', ',').replace(' .', '.').replace('’ ', '’').strip()

def photo_of(el):
    """Return {'name', 'dir', 'alt'} for the first <picture>/<img> inside el (or el itself)."""
    if el is None: return None
    img = el if el.name == 'img' else el.find('img')
    if img is None: return None
    src = img.get('src', '')
    m = re.search(r'/assets/img/(photos|team|stock)/([a-z0-9-]+?)-(\d+)\.(jpg|png|webp)$', src)
    if not m: return None
    return {'name': m.group(2), 'dir': m.group(1), 'alt': img.get('alt', '')}

def ill_of(el):
    if el is None: return None
    s = el.select_one('.ill')
    if not s: return None
    for c in s.get('class', []):
        if c.startswith('ill-'): return c[4:]
    return None

def rewrite_links(el):
    for a in el.select('a[href]'):
        a['href'] = href(a['href'])
        for attr in ('target', 'rel'): a.attrs.pop(attr, None)

def inner_html(el):
    if el is None: return ''
    rewrite_links(el)
    for sp in el.select('span.nw'):
        sp.unwrap()
    return ''.join(str(c) for c in el.contents).strip()

def acts_of(el):
    out = []
    if el is None: return out
    for a in el.select('a'):
        cls = a.get('class', [])
        out.append({'label': text(a), 'href': href(a.get('href')), 'kind': 'line' if 'btn-line' in cls else ('link' if 'link' in cls or 'btn' not in cls else 'primary')})
    note = el.select_one('.acts-note')
    return out, (text(note) if note else None)

def people_of(ul):
    out = []
    if ul is None: return out
    for li in ul.select('li'):
        a = li.find('a')
        out.append({'name': text(li.select_one('.person-name, .thc-name')), 'role': text(li.select_one('.person-role, .thc-role')),
                    'href': href(a.get('href')) if a else None, 'photo': photo_of(li)})
    return out

def facts_of(dl):
    out = []
    if dl is None: return out
    for d in dl.find_all('div', recursive=False):
        out.append({'dt': text(d.find('dt')), 'dd': inner_html(d.find('dd'))})
    return out

def care_items(ul):
    out = []
    if ul is None: return out
    for li in ul.select('li'):
        a = li.find('a')
        out.append({'name': text(li.select_one('.cl-n')), 'q': text(li.select_one('.cl-q')), 'href': href(a.get('href'))})
    return out

def posts_of(ul):
    out = []
    for li in ul.select('li.post'):
        a = li.find('a')
        out.append({'k': text(li.select_one('.post-k')), 'title': text(li.find(['h2', 'h3'])), 'p': text(li.find('p')),
                    'href': href(a.get('href')), 'ill': ill_of(li), 'more': text(li.select_one('.link'))})
    return out

def section_type(sec):
    cls = [c for c in sec.get('class', []) if c not in ('tint', 'dark', 'lift', 'light', 'ice', 'strip')]
    return cls[0] if cls else 'section'

def parse_section(sec):
    t = section_type(sec)
    s = {'type': t}
    h2 = sec.find('h2')
    if t == 'about':
        s.update(h2=text(sec.select_one('.about-txt h2')), lead=text(sec.select_one('.about-txt .lead')),
                 diff_h=text(sec.select_one('.about-diff-h')), trust=[{'dt': text(i.find('dt')), 'dd': text(i.find('dd'))} for i in sec.select('.trust-item')])
    elif t == 'team-home':
        s.update(h2=text(h2), p=text(sec.select_one('.sec-head > p')), people=people_of(sec.select_one('.thc-grid')),
                 more={'label': text(sec.select_one('.more a')), 'href': href(sec.select_one('.more a').get('href'))})
    elif t == 'locs':
        tiles = []
        for li in sec.select('.loc-tile'):
            a = li.find('a'); tag = li.select_one('.loc-tag')
            tiles.append({'name': text(li.select_one('.loc-tile-name')), 'place': text(li.select_one('.loc-tile-place')), 'href': href(a.get('href')),
                          'choose': a.get('data-choose'), 'photo': photo_of(li), 'tag': text(tag) if tag else None})
        s.update(h2=text(h2), p=text(sec.select_one('.locs-home-txt p, .sec-head p')), tiles=tiles)
    elif t == 'soins-head':
        s.update(h2=text(h2), p=text(sec.select_one('p')))
    elif t in ('hfam', 'fam'):
        dot = sec.select_one('.fam-dot')
        fam = None
        for c in (dot.get('class', []) if dot else []):
            if c.startswith('fam-photo-'): fam = c[10:]
        if fam is None and h2 is not None and h2.get('id'): fam = h2['id'].replace('fam-', '')
        a = h2.find('a') if h2 else None
        n = sec.select_one('.hfam-n')
        ps = [p for p in sec.select('.hfam-txt > p, .fam-txt > p') if 'fam-line' not in p.get('class', []) and 'muted' not in p.get('class', [])]
        btn = sec.select_one('a.btn'); by = sec.select_one('p.muted')
        s.update(fam=fam, n=text(n) if n else None, h2=text(h2), href=href(a.get('href')) if a else None, line=text(sec.select_one('.fam-line')),
                 p=text(ps[0]) if ps else '', items=care_items(sec.select_one('.care-list')), photo=photo_of(sec.select_one('.fam-pic')),
                 cta={'label': text(btn), 'href': href(btn.get('href'))} if btn else None, by=text(by) if by else None)
    elif t == 'visite':
        steps = [{'title': text(li.find('h3')), 'p': text(li.find('p'))} for li in sec.select('.steps > li')]
        lk = sec.select_one('a.link')
        s.update(h2=text(h2), photo=photo_of(sec.select_one('.visite-pic')), steps=steps, link={'label': text(lk), 'href': href(lk.get('href'))} if lk else None)
    elif t in ('blog-sec', 'blog-list'):
        more = sec.select_one('.more a')
        s.update(h2=text(sec.select_one('.sec-head h2')) if sec.select_one('.sec-head h2') else None, p=text(sec.select_one('.sec-head p')) if sec.select_one('.sec-head p') else None,
                 photo=photo_of(sec.select_one('.blog-lead-pic')), posts=posts_of(sec), more={'label': text(more), 'href': href(more.get('href'))} if more else None)
    elif t == 'close':
        acts, note = acts_of(sec.select_one('.acts'))
        s.update(h2=text(h2), p=text(sec.select_one('.close-in > div > p')), acts=acts, note=note)
    elif t == 'article':
        prose = sec.select_one('.prose')
        # video slot -> structured placeholder
        for vs in prose.select('.video-slot'):
            ph = photo_of(vs)
            k = text(vs.select_one('.video-k')); b = text(vs.select_one('b')); p = text(vs.select_one('.video-txt p'))
            new = BeautifulSoup('', 'lxml').new_tag('div', attrs={'class': 'video-slot', 'data-photo': ph['name'] if ph else '', 'data-dir': ph['dir'] if ph else '', 'data-alt': ph['alt'] if ph else '', 'data-k': k, 'data-b': b, 'data-p': p})
            vs.replace_with(new)
        aside = sec.select_one('aside.side')
        side = None
        if aside:
            hs = aside.select('.side-h')
            side = {'people_h': None, 'people': [], 'links_h': None, 'links': []}
            for h in hs:
                nxt = h.find_next_sibling()
                if nxt is not None and 'portraits' in nxt.get('class', []):
                    side['people_h'] = text(h); side['people'] = people_of(nxt)
                elif nxt is not None and nxt.name == 'ul':
                    side['links_h'] = text(h); side['links'] = [{'label': text(a), 'href': href(a.get('href'))} for a in nxt.select('a')]
            btn = aside.select_one('a.btn')
            if btn: side['cta'] = {'label': text(btn), 'href': href(btn.get('href'))}
        s.update(prose=inner_html(prose), side=side)
    elif t == 'faq':
        s.update(h2=text(h2), items=[{'q': text(d.find('summary')), 'a': inner_html(d.select_one('.faq-a'))} for d in sec.select('details')])
    elif t == 'profile-sec':
        prose = sec.select_one('.prose'); src = sec.select_one('p.muted.small')
        soins_h = sec.select_one('.side-h')
        s.update(prose=inner_html(prose), meta=facts_of(sec.select_one('.team-meta')), soins_h=text(soins_h) if soins_h else None,
                 soins=[{'label': text(a), 'href': href(a.get('href'))} for a in sec.select('.inline a')], source=text(src) if src else None)
    elif t == 'care-sec':
        rows = []
        for li in sec.select('.care-row'):
            a = li.find('a')
            rows.append({'title': text(li.find('h2')), 'q': text(li.find('p')), 'desc': text(li.select_one('.muted')), 'href': href(a.get('href'))})
        aside = sec.select_one('aside.side'); btn = aside.select_one('a.btn') if aside else None
        s.update(rows=rows, side={'h': text(aside.select_one('.side-h')), 'people': people_of(aside.select_one('.portraits')),
                                  'cta': {'label': text(btn), 'href': href(btn.get('href'))} if btn else None} if aside else None)
    elif t in ('others', 'cab-soins'):
        items = []
        for li in sec.select('ul > li'):
            a = li.find('a'); lab = li.find('b') or a; desc = li.find('span')
            items.append({'label': text(lab), 'href': href(a.get('href')), 'desc': text(desc) if desc else ''})
        s.update(h2=text(h2), items=items)
    elif t == 'compare':
        tbl = sec.find('table'); note = sec.select_one('p.note')
        s.update(h2=text(h2), head=[text(th) for th in tbl.select('thead th')][1:],
                 rows=[{'th': text(tr.find('th')), 'cells': [text(td) for td in tr.select('td')]} for tr in tbl.select('tbody tr')], note=text(note) if note else None)
    elif t == 'loc-facts':
        aside = sec.select_one('aside.side'); acts, _ = acts_of(aside)
        s.update(facts=facts_of(sec.select_one('dl.facts')), side={'h': text(aside.select_one('.side-h')), 'p': text(aside.select_one('p')), 'acts': acts})
    elif t == 'map-sec':
        ifr = sec.find('iframe'); s.update(src=ifr.get('src') if ifr else None, title=ifr.get('title') if ifr else None)
    elif t == 'gallery-sec':
        s.update(h2=text(h2), figures=[{'photo': photo_of(f), 'caption': text(f.find('figcaption'))} for f in sec.select('figure')])
    elif t == 'practice-facts':
        s.update(h2=text(h2), facts=facts_of(sec.select_one('dl.facts')))
    elif t == 'cab-contact':
        acts, _ = acts_of(sec.select_one('.acts'))
        s.update(h2=text(h2), p=text(sec.select_one('.cab-contact-in > div > p')), facts=facts_of(sec.select_one('dl.facts')), acts=acts)
    elif t == 'team':
        s.update(h2=text(h2), people=people_of(sec.select_one('.portraits')))
    elif t == 'contact':
        cols = []
        for c in sec.select('.ccol'):
            acts, _ = acts_of(c.select_one('.acts'))
            cols.append({'h2': text(c.find('h2')), 'facts': facts_of(c.select_one('dl.facts')), 'acts': acts})
        s.update(cols=cols)
    elif t == 'form-sec':
        side = sec.select_one('.form-side'); form = sec.select_one('form')
        lk = side.select_one('a.link')
        ps = [text(p) for p in side.select('p') if not p.find('a')]
        rewrite_links(form)
        s.update(h2=text(side.find('h2')), ps=ps, link={'label': text(lk), 'href': href(lk.get('href'))} if lk else None, form=str(form))
    elif t == 'team-sec':
        rows = []
        for li in sec.select('.team-row'):
            a = li.select_one('.team-pic')
            rows.append({'name': text(li.find('h2')), 'href': href(a.get('href')), 'role': text(li.select_one('.team-role')),
                         'p': text([p for p in li.select('.team-txt > p') if 'team-role' not in p.get('class', [])][0]), 'photo': photo_of(li), 'meta': facts_of(li.select_one('.team-meta'))})
        s.update(rows=rows)
    elif t == 'pform-sec':
        form = sec.select_one('form'); rewrite_links(form)
        s.update(steps=[re.sub(r'^\d+\s*', '', text(li)) for li in sec.select('.form-steps > li')], form=str(form))
    elif t == 'vsteps-sec':
        s.update(steps=[{'k': text(li.select_one('.vstep-k')), 'h2': text(li.find('h2')), 'p': text(li.select_one('div > p:not(.vstep-k)'))} for li in sec.select('.vstep')])
    elif t == 'philo':
        s.update(h2=text(sec.select_one('.philo-h')), p=text(sec.select_one('.philo-txt p')), photo=photo_of(sec.select_one('.philo-pic')))
    elif t == 'urg-call':
        a = sec.select_one('.urg-num')
        s.update(k=text(sec.select_one('.urg-k')), num=text(a), href=a.get('href'), p=text(sec.select_one('.urg-tel > p:not(.urg-k)')))
    elif t == 'urg':
        s.update(cols=[{'h2': text(d.find('h2')), 'items': [text(li) for li in d.select('li')]} for d in sec.select('.urg-in > div')])
    elif t == 'vital':
        s.update(cols=[{'h2': text(d.find('h2')), 'p': text(d.find('p'))} for d in sec.select('.vital-in > div')])
    else:
        s.update(html=inner_html(sec))
        print('  ! unknown section', t, file=sys.stderr)
    return s

def parse_page(fp):
    rel = os.path.relpath(fp, SRC).replace(os.sep, '/')
    soup = BeautifulSoup(open(fp, encoding='utf-8').read(), 'lxml')
    lang = 'en' if rel.startswith('en/') or soup.html.get('lang', '').startswith('en') else 'fr'
    path = rel[:-len('index.html')] if rel.endswith('index.html') else rel  # '' | 'soins/x/' | '404.html' | 'en/404.html'
    head = soup.head
    alts = {l.get('hreflang'): href(l.get('href')).replace('en/404.html', 'en/404/') for l in head.select('link[rel=alternate][hreflang]')}
    if path == 'en/404.html': path = 'en/404/'
    canonical = head.select_one('link[rel=canonical]')
    ogi = head.select_one('meta[property="og:image"]')
    og_photo = None
    if ogi:
        m = re.search(r'/photos/([a-z0-9-]+?)-\d+\.jpg', ogi.get('content', ''))
        og_photo = m.group(1) if m else None
    jsonld = [sc.string.strip() for sc in head.select('script[type="application/ld+json"]') if sc.string]
    jsonld = [j.replace(DOMAIN, '@/').replace('https://www.cabinetdentairemeyrin.com/', '@@/') for j in jsonld]
    hero = soup.select_one('.hero')
    hd = {}
    if hero:
        h1 = hero.find('h1'); lead = hero.select_one('.lead')
        acts, _ = acts_of(hero.select_one('.acts'))
        cls = hero.get('class', [])
        hd = {'h1': text(h1), 'lead': text(lead) if lead else None, 'acts': acts, 'photo': photo_of(hero.select_one('.hero-bg')),
              'person': 'hx-person' in cls, 'dark': 'hx-band-dark' in cls}
    main = soup.find('main')
    sections = [parse_section(sec) for sec in main.find_all('section', recursive=False)]
    page = {'lang': lang, 'path': path, 'alt': alts, 'title': text(head.title), 'description': head.select_one('meta[name=description]').get('content', ''),
            'canonical': href(canonical.get('href')) if canonical else None, 'og_photo': og_photo, 'jsonld': jsonld, 'hero': hd, 'sections': sections,
            'template': '|'.join(s['type'] for s in sections)}
    return page

def chrome(fp, lang):
    soup = BeautifulSoup(open(fp, encoding='utf-8').read(), 'lxml')
    nav = []
    for li in soup.select('header .nav > ul > li'):
        a = li.find('a', recursive=False)
        item = {'label': text(a), 'href': href(a.get('href'))}
        sub = li.select_one('ul.sub')
        if sub: item['sub'] = [{'label': text(x), 'href': href(x.get('href'))} for x in sub.select('a')]
        nav.append(item)
    top = soup.select_one('.top-cta')
    urg = top.select_one('.btn-urg'); book = top.select_one('a.btn:not(.btn-urg)')
    sb = top.select_one('.search-btn'); burger = soup.select_one('.burger')
    menu_links = [{'label': text(a), 'href': href(a.get('href'))} for a in soup.select('.menu-links a')]
    menu_info = inner_html(soup.select_one('.menu-info'))
    q = soup.select_one('#q'); res = soup.select_one('#search-results')
    dock = [{'label': text(a), 'href': href(a.get('href')), 'main': 'dock-main' in a.get('class', [])} for a in soup.select('.dock a')]
    foot = soup.select_one('footer')
    cols = []
    for d in foot.select('.foot-grid > div'):
        if 'foot-about' in d.get('class', []): continue
        items = []
        for li in d.select('li'):
            a = li.find('a')
            items.append({'label': text(li), 'href': href(a.get('href')) if a else None})
        cols.append({'h': text(d.select_one('.foot-h')), 'items': items})
    legal = foot.select_one('.foot-legal p')
    return {'lang': lang, 'skip': text(soup.select_one('.skip')), 'home_label': soup.select_one('.mark').get('aria-label'),
            'logo_alt': soup.select_one('.mark img').get('alt'), 'nav': nav, 'nav_label': soup.select_one('header .nav').get('aria-label'),
            'urg': {'label': text(urg), 'href': href(urg.get('href'))}, 'book': {'label': text(book), 'href': book.get('href')},
            'search_label': sb.get('aria-label'), 'burger_label': burger.get('aria-label'), 'lang_label': soup.select_one('.lang-switch').get('aria-label'),
            'other_lang': {'code': text(soup.select_one('.lang-other')), 'href': href(soup.select_one('.lang-other').get('href')), 'name': [a for a in menu_links if a['href'].startswith('@/en') or a['href'] == '@/'][-1]['label'] if menu_links else ''},
            'menu_links': menu_links, 'menu_info': menu_info,
            'search': {'title': text(soup.select_one('.search-label')), 'placeholder': q.get('placeholder'), 'hint': text(soup.select_one('.search-hint')), 'none': res.get('data-none'), 'close': soup.select_one('.search-close').get('aria-label')},
            'dock': dock, 'dock_label': soup.select_one('.dock').get('aria-label'),
            'foot': {'hook': text(foot.select_one('.foot-hook')), 'about': text(foot.select_one('.foot-about-p')), 'cols': cols, 'legal': inner_html(legal)},
            'main_id': soup.find('main').get('id')}

def main():
    pages = []
    files = sorted(glob.glob(os.path.join(SRC, '**', '*.html'), recursive=True))
    for fp in files:
        pages.append(parse_page(fp))
    os.makedirs(OUT, exist_ok=True)
    json.dump(pages, open(os.path.join(OUT, 'pages.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    json.dump({'fr': chrome(os.path.join(SRC, 'index.html'), 'fr'), 'en': chrome(os.path.join(SRC, 'en', 'index.html'), 'en')},
              open(os.path.join(OUT, 'chrome.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    for lang, f in (('fr', 'search.json'), ('en', 'en/search.json')):
        data = json.load(open(os.path.join(SRC, f), encoding='utf-8'))
        for i in data: i['u'] = href(i['u'])
        json.dump(data, open(os.path.join(OUT, f'search.{lang}.json'), 'w', encoding='utf-8'), ensure_ascii=False)
    # photo manifest
    from PIL import Image
    m = {}
    for d in ['photos', 'stock', 'team']:
        groups = {}
        for f in glob.glob(os.path.join(ROOT, 'assets', 'img', d, '*.*')):
            b = os.path.basename(f)
            mm = re.match(r'(.+)-(\d+)\.(jpg|png)$', b)
            if not mm: continue
            groups.setdefault(mm.group(1), []).append((int(mm.group(2)), mm.group(3), f))
        for n, lst in groups.items():
            lst.sort()
            size, ext, f = lst[-1]
            w, h = Image.open(f).size
            m[n] = {'dir': d, 'w': w, 'h': h, 'sizes': [x[0] for x in lst], 'ext': ext}
    json.dump(m, open(os.path.join(OUT, 'photos.json'), 'w'), indent=0)
    from collections import Counter
    print(len(pages), 'pages;', Counter(p['template'] for p in pages).most_common())

if __name__ == '__main__':
    main()
