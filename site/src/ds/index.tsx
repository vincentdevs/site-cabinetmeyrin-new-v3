/* Design-system primitives (React, rendered to static HTML by Astro).
   Rule for every photo: shown whole, at its own aspect ratio. No object-fit cover, no text over people. */
import type { ReactNode, CSSProperties } from 'react';
import { photoAttrs, u, ill as illUrl } from '../lib/site';

export const Arrow = () => (
  <svg className="arr" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg>
);

export interface Act { label: string; href: string; kind?: 'primary' | 'line' | 'link' }
export function Button({ href, kind = 'primary', big, sm, children, className = '', arrow }: { href: string; kind?: Act['kind']; big?: boolean; sm?: boolean; children: ReactNode; className?: string; arrow?: boolean }) {
  const external = /^https?:/.test(href);
  const cls = kind === 'link' ? 'link' : `btn ${kind === 'line' ? 'btn-line' : ''} ${big ? 'btn-big' : ''} ${sm ? 'btn-sm' : ''}`;
  return (
    <a className={`${cls} ${className}`.replace(/\s+/g, ' ').trim()} href={u(href)} {...(external ? { target: '_blank', rel: 'noopener' } : {})}>
      {children}{arrow && kind !== 'link' ? <Arrow /> : null}
    </a>
  );
}
export function Acts({ acts, big, note, className = '' }: { acts: Act[]; big?: boolean; note?: string | null; className?: string }) {
  if (!acts?.length) return null;
  return (
    <div className={`acts ${className}`.trim()}>
      {acts.map((a, i) => <Button key={i} href={a.href} kind={a.kind} big={big} arrow={i === 0 && a.kind === 'primary'}>{a.label}</Button>)}
      {note ? <p className="acts-note">{note}</p> : null}
    </div>
  );
}

export function Photo({ name, alt, sizes = '(max-width: 960px) 100vw, 60vw', priority, className = '', frame = true, style }: { name: string; alt: string; sizes?: string; priority?: boolean; className?: string; frame?: boolean; style?: CSSProperties }) {
  const a = photoAttrs(name, sizes);
  const img = (
    <picture>
      <source type="image/webp" srcSet={a.webp} sizes={sizes} />
      <img className="photo" src={a.src} srcSet={a.srcSet} sizes={sizes} width={a.width} height={a.height} alt={alt} loading={priority ? 'eager' : 'lazy'} decoding="async" {...(priority ? { fetchPriority: 'high' as any } : {})} />
    </picture>
  );
  return frame ? <div className={`photo-wrap ${className}`.trim()} style={{ aspectRatio: a.ratio, ...style }}>{img}</div> : img;
}

export function Portrait({ name, alt, sizes = '(max-width: 700px) 45vw, 240px', className = '' }: { name: string; alt: string; sizes?: string; className?: string }) {
  const a = photoAttrs(name, sizes);
  return (
    <span className={`portrait ${className}`.trim()} style={{ aspectRatio: a.ratio, display: 'block' }}>
      <picture>
        <source type="image/webp" srcSet={a.webp} sizes={sizes} />
        <img src={a.src} srcSet={a.srcSet} sizes={sizes} width={a.width} height={a.height} alt={alt} loading="lazy" decoding="async" />
      </picture>
    </span>
  );
}

export function Ill({ name, className = '' }: { name: string; className?: string }) {
  return <span className={`ill ${className}`.trim()} style={{ ['--ill' as any]: `url(${illUrl(name)})` }} aria-hidden="true" />;
}

export function Section({ id, tone, className = '', labelledBy, children, narrow }: { id?: string; tone?: 'tint' | 'dark' | ''; className?: string; labelledBy?: string; children: ReactNode; narrow?: boolean }) {
  return (
    <section id={id} className={`sec ${tone ? `tone-${tone}` : ''} ${className}`.replace(/\s+/g, ' ').trim()} aria-labelledby={labelledBy}>
      <div className="wrap" style={narrow ? { maxWidth: 880 } : undefined}>{children}</div>
    </section>
  );
}

export function SectionHead({ id, title, text, split = true }: { id: string; title: string; text?: string | null; split?: boolean }) {
  return (
    <div className={`sec-head ${split && text ? 'split' : ''}`.trim()}>
      <h2 id={id}>{title}</h2>
      {text ? <p>{text}</p> : null}
    </div>
  );
}

export function Facts({ items, tight }: { items: { dt: string; dd: string }[]; tight?: boolean }) {
  return (
    <dl className={`facts ${tight ? 'facts-tight' : ''}`.trim()}>
      {items.map((f, i) => <div key={i}><dt>{f.dt}</dt><dd dangerouslySetInnerHTML={{ __html: relink(f.dd) }} /></div>)}
    </dl>
  );
}
export function Meta({ items }: { items: { dt: string; dd: string }[] }) {
  return <dl className="meta">{items.map((f, i) => <div key={i} style={{ display: 'contents' }}><dt>{f.dt}</dt><dd dangerouslySetInnerHTML={{ __html: relink(f.dd) }} /></div>)}</dl>;
}

/** Rewrites "@/..." hrefs inside raw HTML fragments. */
export function relink(html: string): string {
  return (html || '').replace(/href="@\/([^"]*)"/g, (_m, p) => `href="${u('@/' + p)}"`).replace(/href="@@\/([^"]*)"/g, (_m, p) => `href="${u('@@/' + p)}"`);
}

export function Steps({ steps, as = 'h3' }: { steps: { title: string; p: string }[]; as?: 'h3' | 'h4' }) {
  const H = as;
  return (
    <ol className="steps reveal-stagger">
      {steps.map((s, i) => (
        <li key={i} style={{ ['--i' as any]: i }}>
          <span className="num" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
          <div><H>{s.title}</H><p>{s.p}</p></div>
        </li>
      ))}
    </ol>
  );
}

export function Faq({ items }: { items: { q: string; a: string }[] }) {
  return (
    <div className="faq-list">
      {items.map((f, i) => (
        <details key={i}>
          <summary>{f.q}</summary>
          <div className="faq-a" dangerouslySetInnerHTML={{ __html: relink(f.a) }} />
        </details>
      ))}
    </div>
  );
}

export interface Person { name: string; role: string; href?: string | null; photo?: { name: string; alt: string } | null }
export function People({ people, side }: { people: Person[]; side?: boolean }) {
  return (
    <ul className={`people ${side ? 'people-side' : 'reveal-stagger'}`.trim()}>
      {people.map((p, i) => (
        <li key={i} style={{ ['--i' as any]: i }}>
          <a className="person" href={u(p.href)}>
            {p.photo ? <Portrait name={p.photo.name} alt={p.photo.alt || p.name} sizes={side ? '120px' : '(max-width: 700px) 45vw, 200px'} /> : null}
            <span><span className="person-name">{p.name}</span><span className="person-role">{p.role}</span></span>
          </a>
        </li>
      ))}
    </ul>
  );
}

export function Card({ href, children, className = '', num }: { href?: string; children: ReactNode; className?: string; num?: string }) {
  const inner = <>{num ? <span className="card-num" aria-hidden="true">{num}</span> : null}{children}</>;
  return href ? <a className={`card hover ${className}`.trim()} href={u(href)}>{inner}</a> : <div className={`card ${className}`.trim()}>{inner}</div>;
}

export function CareList({ items }: { items: { name: string; q: string; href: string }[] }) {
  return (
    <ul className="care-list">
      {items.map((it, i) => <li key={i}><a href={u(it.href)}><h3 className="cl-n">{it.name}</h3><span className="cl-q">{it.q}</span></a></li>)}
    </ul>
  );
}

export interface Post { k: string; title: string; p: string; href: string; ill?: string | null; more: string }
export function Posts({ posts, big }: { posts: Post[]; big?: boolean }) {
  const H = big ? 'h2' : 'h3';
  return (
    <ul className="posts reveal-stagger">
      {posts.map((p, i) => (
        <li key={i} style={{ ['--i' as any]: i }}>
          <a className="card hover post" href={u(p.href)}>
            {p.ill ? <span className="post-ill"><Ill name={p.ill} /></span> : null}
            <span className="post-k">{p.k}</span>
            <H>{p.title}</H>
            <p>{p.p}</p>
            <span className="link">{p.more}</span>
          </a>
        </li>
      ))}
    </ul>
  );
}
