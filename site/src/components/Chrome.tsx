/* Header, mobile menu, search overlay, quick-action dock and footer. */
import { chrome, u, brand, theme, BASE } from '../lib/site';
import { Button } from '../ds';

const SearchIcon = () => <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" strokeWidth="2" /><path d="M16.5 16.5 21 21" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>;

function Nav({ c, current, label }: { c: any; current: string; label: string }) {
  return (
    <nav className="nav" aria-label={label}>
      <ul>
        {c.nav.map((n: any, i: number) => (
          <li key={i} className={n.sub ? 'has-sub' : undefined}>
            <a href={u(n.href)} {...(u(n.href) === current ? { 'aria-current': 'page' } : {})}>{n.label}</a>
            {n.sub ? (<>
              <button type="button" className="sub-btn" aria-expanded="false" aria-label={n.label} />
              <ul className="sub">{n.sub.map((s: any, k: number) => <li key={k}><a href={u(s.href)}>{s.label}</a></li>)}</ul>
            </>) : null}
          </li>
        ))}
      </ul>
    </nav>
  );
}

export function Header({ lang, current, altHref }: { lang: 'fr' | 'en'; current: string; altHref: string }) {
  const c = chrome[lang];
  const other = { ...c.other_lang, href: altHref };
  return (
    <header className="top" id="top">
      <div className="wrap top-in">
        <a className="mark" href={u('@/' + (lang === 'en' ? 'en/' : ''))} aria-label={c.home_label}>
          <img src={brand(theme.logo)} alt={c.logo_alt} width="150" height="56" />
        </a>
        <Nav c={c} current={current} label={c.nav_label} />
        <div className="top-cta">
          <button className="icon-btn" type="button" aria-label={c.search_label} data-open-search><SearchIcon /></button>
          <Button href={c.urg.href} kind="line" sm className="btn-urg">{c.urg.label}</Button>
          <Button href={c.book.href} sm className="btn-book">{c.book.label}</Button>
          <div className="lang-switch" aria-label={c.lang_label}>
            <span className="lang-cur" aria-current="true">{lang.toUpperCase()}</span><span className="lang-sep" aria-hidden="true">/</span>
            <a className="lang-other" href={u(other.href)} hrefLang={other.code.toLowerCase()} lang={other.code.toLowerCase()}>{other.code}</a>
          </div>
        </div>
        <button className="burger" type="button" aria-expanded="false" aria-controls="menu" aria-label={c.burger_label}><span /><span /></button>
      </div>
      <div className="menu" id="menu" hidden>
        <div className="wrap menu-in">
          <nav aria-label={c.nav_label}>
            <ul>
              {c.nav.map((n: any, i: number) => (
                <li key={i}>
                  <a href={u(n.href)}>{n.label}</a>
                  {n.sub ? <ul className="sub">{n.sub.map((s: any, k: number) => <li key={k}><a href={u(s.href)}>{s.label}</a></li>)}</ul> : null}
                </li>
              ))}
            </ul>
          </nav>
          <div className="menu-acts">
            <Button href={c.book.href}>{c.book.label}</Button>
            <Button href={c.urg.href} kind="line">{c.urg.label}</Button>
          </div>
          <p className="menu-links">{c.menu_links.map((l: any, i: number) => <a key={i} href={l.href.startsWith('@/en') || l.href === '@/' ? u(altHref) : u(l.href)}>{l.label}</a>)}</p>
          <p className="menu-info" dangerouslySetInnerHTML={{ __html: c.menu_info }} />
        </div>
      </div>
      <div className="search" id="search" hidden>
        <div className="search-in" role="dialog" aria-modal="true" aria-labelledby="search-title">
          <label id="search-title" htmlFor="q" className="search-label">{c.search.title}</label>
          <div className="search-row">
            <input id="q" type="search" placeholder={c.search.placeholder} autoComplete="off" data-index={`${BASE}${lang === 'en' ? 'en/' : ''}search.json`} />
            <button type="button" className="search-close" data-close-search aria-label={c.search.close}>×</button>
          </div>
          <p className="search-hint">{c.search.hint}</p>
          <ul className="search-results" id="search-results" data-none={c.search.none} />
        </div>
      </div>
    </header>
  );
}

export function Dock({ lang }: { lang: 'fr' | 'en' }) {
  const c = chrome[lang];
  return (
    <nav className="dock" aria-label={c.dock_label}>
      {c.dock.map((d: any, i: number) => <a key={i} className={d.main ? 'dock-main' : undefined} href={u(d.href)} {...(/^https?:/.test(d.href) ? { target: '_blank', rel: 'noopener' } : {})}>{d.label}</a>)}
    </nav>
  );
}

export function Footer({ lang }: { lang: 'fr' | 'en' }) {
  const c = chrome[lang];
  return (
    <footer className="foot">
      <div className="wrap">
        <div className="foot-grid">
          <div className="foot-about">
            <img className="foot-logo" src={brand(theme.logoWhite)} alt={c.logo_alt} width="200" height="71" loading="lazy" />
            <p className="foot-hook">{c.foot.hook}</p>
            <p className="foot-about-p">{c.foot.about}</p>
          </div>
          {c.foot.cols.map((col: any, i: number) => (
            <div key={i}>
              <h2 className="foot-h">{col.h}</h2>
              <ul>{col.items.map((it: any, k: number) => <li key={k}>{it.href ? <a href={u(it.href)}>{it.label}</a> : it.label}</li>)}</ul>
            </div>
          ))}
        </div>
        <div className="foot-legal">
          <p dangerouslySetInnerHTML={{ __html: c.foot.legal.replace(/href="@\/([^"]*)"/g, (_m: string, p: string) => `href="${u('@/' + p)}"`) }} />
          <p>{theme.name} · <a href={u('@/' + (lang === 'en' ? 'en/' : '') + 'ui-kit/')}>{lang === 'en' ? 'Design system' : 'Design system'}</a></p>
        </div>
      </div>
    </footer>
  );
}
