/* Renders the extracted content sections with the design-system primitives.
   Copy comes verbatim from the source JSON; only layout, tone and photos change per theme. */
import { Acts, Button, Card, CareList, Facts, Faq, Ill, Meta, People, Photo, Portrait, Posts, Section, SectionHead, Steps, relink } from '../ds';
import { theme, u, photoAlt, UI } from '../lib/site';

const FAM_ILL: Record<string, string> = { prevenir: 'toothbrush', soigner: 'tooth', restaurer: 'implant', harmoniser: 'braces' };

function Prose({ html }: { html: string }) {
  // The source marks future video slots with data attributes; render them as a quiet figure with the photo shown whole.
  const out = relink(html).replace(/<div class="video-slot"([^>]*)><\/div>/g, (_m, attrs) => {
    const get = (k: string) => (attrs.match(new RegExp(`data-${k}="([^"]*)"`)) || [])[1] || '';
    const name = get('photo');
    const pic = name ? renderPhotoHtml(name, get('alt')) : '';
    return `<figure class="video-slot">${pic}<figcaption class="video-txt"><span class="video-k">${get('k')}</span><b>${get('b')}</b><p>${get('p')}</p></figcaption></figure>`;
  });
  return <div className="prose" dangerouslySetInnerHTML={{ __html: out }} />;
}
import { photoAttrs } from '../lib/site';
function renderPhotoHtml(name: string, alt: string) {
  const a = photoAttrs(name, '200px');
  return `<div class="photo-wrap" style="aspect-ratio:${a.ratio}"><picture><source type="image/webp" srcset="${a.webp}" sizes="200px"><img src="${a.src}" srcset="${a.srcSet}" sizes="200px" width="${a.width}" height="${a.height}" alt="${alt.replace(/"/g, '&quot;')}" loading="lazy" decoding="async"></picture></div>`;
}

function Side({ side, lang }: { side: any; lang: 'fr' | 'en' }) {
  if (!side) return null;
  return (
    <aside className="side">
      {side.people?.length ? (<>
        <h2 className="side-h">{side.people_h || side.h}</h2>
        <People people={side.people} side />
      </>) : null}
      {side.links?.length ? (<>
        <h2 className="side-h">{side.links_h}</h2>
        <ul className="side-links">{side.links.map((l: any, i: number) => <li key={i}><a href={u(l.href)}>{l.label}</a></li>)}</ul>
      </>) : null}
      {side.cta ? <Button href={side.cta.href}>{side.cta.label}</Button> : null}
    </aside>
  );
}

export function Sections({ page }: { page: any }) {
  const lang: 'fr' | 'en' = page.lang;
  const ui = UI[lang];
  let famIndex = 0;
  return (
    <>
      {page.sections.map((s: any, i: number) => {
        const key = `${s.type}-${i}`;
        switch (s.type) {
          case 'about': {
            const alt = photoAlt(lang, theme.aboutPhoto);
            return (
              <Section key={key} labelledBy="about-h">
                <div className={alt ? 'fam-sec' : ''}>
                  {alt ? <div className="fam-pic reveal"><Photo name={theme.aboutPhoto} alt={alt} sizes="(max-width: 900px) 100vw, 40vw" /></div> : null}
                  <div className="fam-txt">
                    <h2 id="about-h">{s.h2}</h2>
                    <p className="lead">{s.lead}</p>
                  </div>
                </div>
                <h3 style={{ marginTop: 'clamp(40px, 5vw, 64px)', marginBottom: 20 }}>{s.diff_h}</h3>
                <dl className="trust reveal-stagger">
                  {s.trust.map((t: any, k: number) => <div className="card" key={k} style={{ ['--i' as any]: k }}><dt>{t.dt}</dt><dd>{t.dd}</dd></div>)}
                </dl>
              </Section>
            );
          }
          case 'team-home':
            return (
              <Section key={key} tone="tint" labelledBy="team-home-h">
                <SectionHead id="team-home-h" title={s.h2} text={s.p} />
                <People people={s.people} />
                <p style={{ marginTop: 28 }}><Button href={s.more.href} kind="link">{s.more.label}</Button></p>
              </Section>
            );
          case 'locs':
            return (
              <Section key={key} labelledBy="locs-h">
                <SectionHead id="locs-h" title={s.h2} text={s.p} />
                <ul className="tiles reveal-stagger">
                  {s.tiles.map((t: any, k: number) => (
                    <li key={k} style={{ ['--i' as any]: k }}>
                      <a className="tile" href={u(t.href)} data-choose={t.choose}>
                        {t.photo ? <Photo name={t.photo.name} alt={t.photo.alt} sizes="(max-width: 700px) 100vw, 580px" /> : null}
                        {t.tag ? <span className="tag" style={{ position: 'static', display: 'inline-block', width: 'max-content' }}>{t.tag}</span> : null}
                        <h3>{t.name}</h3>
                        <p>{t.place}</p>
                      </a>
                    </li>
                  ))}
                </ul>
              </Section>
            );
          case 'soins-head':
            return (
              <Section key={key} tone="tint" labelledBy="soins-h" className="sec-soins-head">
                <SectionHead id="soins-h" title={s.h2} text={s.p} />
              </Section>
            );
          case 'hfam': {
            const n = famIndex++;
            return (
              <Section key={key} tone="tint" labelledBy={`hfam-${s.fam}`}>
                <div className="hfam" style={n ? { paddingTop: 'clamp(40px, 5vw, 72px)', borderTop: '1px solid var(--line)' } : undefined}>
                  <div className="hfam-head">
                    <span className="hfam-n" aria-hidden="true">{s.n}</span>
                    {FAM_ILL[s.fam] ? <Ill name={FAM_ILL[s.fam]} /> : null}
                    <h2 id={`hfam-${s.fam}`}>{s.h2}</h2>
                    <p className="lead">{s.line}</p>
                  </div>
                  <div className="hfam-body">
                    <p>{s.p}</p>
                    <CareList items={s.items} />
                    {s.cta ? <div><Button href={s.cta.href} kind="line" arrow>{s.cta.label}</Button></div> : null}
                  </div>
                </div>
              </Section>
            );
          }
          case 'fam': {
            const n = famIndex++;
            return (
              <Section key={key} labelledBy={`fam-${s.fam}`} tone={n % 2 ? 'tint' : ''}>
                <div className={`fam-sec ${n % 2 ? 'flip' : ''}`.trim()}>
                  {s.photo ? <div className="fam-pic reveal"><Photo name={s.photo.name} alt={s.photo.alt} sizes="(max-width: 900px) 100vw, 40vw" /></div> : null}
                  <div className="fam-txt">
                    <span className="hfam-n" aria-hidden="true">{String(n + 1).padStart(2, '0')}</span>
                    <h2 id={`fam-${s.fam}`}>{s.href ? <a href={u(s.href)}>{s.h2}</a> : s.h2}</h2>
                    <p className="lead">{s.line}</p>
                    <p>{s.p}</p>
                    <CareList items={s.items} />
                    {s.by ? <p className="muted small">{s.by}</p> : null}
                  </div>
                </div>
              </Section>
            );
          }
          case 'visite': {
            const alt = photoAlt(lang, theme.visitePhoto);
            return (
              <Section key={key} tone="dark" labelledBy="visite-h">
                <div className="visite">
                  <div className="visite-txt">
                    <h2 id="visite-h">{s.h2}</h2>
                    <Steps steps={s.steps} />
                    {s.link ? <p><Button href={s.link.href} kind="link">{s.link.label}</Button></p> : null}
                  </div>
                  {alt ? <div className="visite-pic reveal"><Photo name={theme.visitePhoto} alt={alt} sizes="(max-width: 960px) 100vw, 50vw" className="photo-frame" /></div> : null}
                </div>
              </Section>
            );
          }
          case 'blog-sec':
            return (
              <Section key={key} labelledBy="blog-h">
                <SectionHead id="blog-h" title={s.h2} text={s.p} />
                <div className="blog-grid">
                  {s.photo ? <div className="reveal"><Photo name={s.photo.name} alt={s.photo.alt} sizes="(max-width: 960px) 100vw, 40vw" /></div> : null}
                  <Posts posts={s.posts} />
                </div>
                {s.more ? <p style={{ marginTop: 28 }}><Button href={s.more.href} kind="link">{s.more.label}</Button></p> : null}
              </Section>
            );
          case 'blog-list':
            return (
              <Section key={key}>
                <Posts posts={s.posts} big />
              </Section>
            );
          case 'close':
            return (
              <Section key={key} tone="dark" labelledBy="close-h" className="sec-close">
                <div className="close-in">
                  <div><h2 id="close-h">{s.h2}</h2><p>{s.p}</p></div>
                  <Acts acts={s.acts} big note={s.note} />
                </div>
              </Section>
            );
          case 'article':
            return (
              <Section key={key}>
                <div className="article-in">
                  <article><Prose html={s.prose} /></article>
                  <Side side={s.side} lang={lang} />
                </div>
              </Section>
            );
          case 'faq':
            return (
              <Section key={key} tone="tint" labelledBy="faq" narrow>
                <h2 id="faq" style={{ marginBottom: 24 }}>{s.h2}</h2>
                <Faq items={s.items} />
              </Section>
            );
          case 'profile-sec':
            return (
              <Section key={key}>
                <div className="article-in">
                  <article style={{ display: 'grid', gap: 28 }}>
                    <Prose html={s.prose} />
                    <Meta items={s.meta} />
                    {s.source ? <p className="muted small">{s.source}</p> : null}
                  </article>
                  <aside className="side">
                    {s.soins_h ? <h2 className="side-h">{s.soins_h}</h2> : null}
                    <ul className="side-links">{s.soins.map((l: any, k: number) => <li key={k}><a href={u(l.href)}>{l.label}</a></li>)}</ul>
                  </aside>
                </div>
              </Section>
            );
          case 'care-sec':
            return (
              <Section key={key}>
                <div className="article-in">
                  <ul className="care-rows reveal-stagger">
                    {s.rows.map((r: any, k: number) => (
                      <li className="care-row" key={k} style={{ ['--i' as any]: k }}>
                        <a href={u(r.href)}><h2>{r.title}</h2><span className="q">{r.q}</span><span className="desc">{r.desc}</span><span className="link">{ui.readMore}</span></a>
                      </li>
                    ))}
                  </ul>
                  <Side side={s.side} lang={lang} />
                </div>
              </Section>
            );
          case 'others':
          case 'cab-soins':
            return (
              <Section key={key} tone="tint" labelledBy={`${s.type}-h`}>
                <SectionHead id={`${s.type}-h`} title={s.h2} />
                <ul className="others reveal-stagger">
                  {s.items.map((it: any, k: number) => <li key={k} style={{ ['--i' as any]: k }}><Card href={it.href}><h3>{it.label}</h3><span>{it.desc}</span></Card></li>)}
                </ul>
              </Section>
            );
          case 'compare':
            return (
              <Section key={key} tone="tint" labelledBy="cmp-h">
                <SectionHead id="cmp-h" title={s.h2} />
                <div className="table-wrap">
                  <table className="cmp">
                    <thead><tr><th /><th scope="col">{s.head[0]}</th><th scope="col">{s.head[1]}</th></tr></thead>
                    <tbody>{s.rows.map((r: any, k: number) => <tr key={k}><th scope="row">{r.th}</th>{r.cells.map((c: string, j: number) => <td key={j}>{c}</td>)}</tr>)}</tbody>
                  </table>
                </div>
                {s.note ? <p className="note">{s.note}</p> : null}
              </Section>
            );
          case 'loc-facts':
            return (
              <Section key={key}>
                <div className="loc-grid">
                  <Facts items={s.facts} tight />
                  <aside className="side">
                    <h2 className="side-h">{s.side.h}</h2>
                    <p>{s.side.p}</p>
                    <Acts acts={s.side.acts} />
                  </aside>
                </div>
              </Section>
            );
          case 'map-sec':
            return s.src ? (
              <Section key={key}>
                <div className="map"><iframe src={s.src} title={s.title || 'Plan'} loading="lazy" referrerPolicy="no-referrer-when-downgrade" allowFullScreen /></div>
              </Section>
            ) : null;
          case 'gallery-sec':
            return (
              <Section key={key} tone="tint" labelledBy="spaces-h">
                <SectionHead id="spaces-h" title={s.h2} />
                <div className="gallery reveal-stagger">
                  {s.figures.map((f: any, k: number) => f.photo ? <figure key={k} style={{ ['--i' as any]: k }}><Photo name={f.photo.name} alt={f.photo.alt} sizes="(max-width: 700px) 100vw, 400px" /><figcaption>{f.caption}</figcaption></figure> : null)}
                </div>
              </Section>
            );
          case 'practice-facts':
            return (
              <Section key={key} labelledBy="facts-h">
                <SectionHead id="facts-h" title={s.h2} />
                <Facts items={s.facts} />
              </Section>
            );
          case 'cab-contact':
            return (
              <Section key={key} tone="dark" labelledBy="cc-h">
                <div className="cab-contact">
                  <div style={{ display: 'grid', gap: 16 }}>
                    <h2 id="cc-h">{s.h2}</h2>
                    <p className="lead" style={{ color: 'var(--ink-2)' }}>{s.p}</p>
                    <Acts acts={s.acts} />
                  </div>
                  <Facts items={s.facts} tight />
                </div>
              </Section>
            );
          case 'team':
            return (
              <Section key={key} tone="tint" labelledBy="lteam-h">
                <SectionHead id="lteam-h" title={s.h2} />
                <People people={s.people} />
              </Section>
            );
          case 'contact':
            return (
              <Section key={key}>
                <div className="ccols">
                  {s.cols.map((c: any, k: number) => (
                    <div className="ccol" key={k}>
                      <h2>{c.h2}</h2>
                      <Facts items={c.facts} tight />
                      <Acts acts={c.acts} />
                    </div>
                  ))}
                </div>
              </Section>
            );
          case 'form-sec':
            return (
              <Section key={key} tone="tint">
                <div className="form-grid">
                  <div className="form-side">
                    <h2>{s.h2}</h2>
                    {s.ps.map((p: string, k: number) => <p key={k}>{p}</p>)}
                    {s.link ? <p><Button href={s.link.href} kind="link">{s.link.label}</Button></p> : null}
                  </div>
                  <div dangerouslySetInnerHTML={{ __html: relink(s.form) }} />
                </div>
              </Section>
            );
          case 'team-sec':
            return (
              <Section key={key}>
                <ul className="team-rows reveal-stagger">
                  {s.rows.map((r: any, k: number) => (
                    <li className="team-row" key={k} style={{ ['--i' as any]: k }}>
                      <a href={u(r.href)} className="team-pic" aria-hidden="true" tabIndex={-1}>{r.photo ? <Portrait name={r.photo.name} alt="" sizes="220px" /> : null}</a>
                      <div className="team-txt">
                        <div><h2><a href={u(r.href)}>{r.name}</a></h2><p className="team-role">{r.role}</p></div>
                        <p>{r.p}</p>
                        <Meta items={r.meta} />
                      </div>
                    </li>
                  ))}
                </ul>
              </Section>
            );
          case 'pform-sec':
            return (
              <Section key={key} narrow>
                <ol className="form-steps">{s.steps.map((st: string, k: number) => <li key={k}><span>{k + 1}</span>{st}</li>)}</ol>
                <div dangerouslySetInnerHTML={{ __html: relink(s.form) }} />
              </Section>
            );
          case 'vsteps-sec':
            return (
              <Section key={key}>
                <ol className="vsteps reveal-stagger">
                  {s.steps.map((st: any, k: number) => (
                    <li className="vstep" key={k} style={{ ['--i' as any]: k }}>
                      <span className="num" aria-hidden="true">{String(k + 1).padStart(2, '0')}</span>
                      <div><p className="vstep-k">{st.k}</p><h2>{st.h2}</h2><p>{st.p}</p></div>
                    </li>
                  ))}
                </ol>
              </Section>
            );
          case 'philo':
            return (
              <Section key={key} tone="dark">
                <div className="philo">
                  <div style={{ display: 'grid', gap: 18 }}><h2>{s.h2}</h2><p className="lead" style={{ color: 'var(--ink-2)' }}>{s.p}</p></div>
                  {s.photo ? <div className="reveal"><Photo name={s.photo.name} alt={s.photo.alt} sizes="(max-width: 900px) 100vw, 40vw" className="photo-frame" /></div> : null}
                </div>
              </Section>
            );
          case 'urg-call':
            return (
              <Section key={key} tone="tint">
                <div className="urg-tel reveal">
                  <p className="urg-k">{s.k}</p>
                  <a className="urg-num" href={s.href}>{s.num}</a>
                  <p className="muted">{s.p}</p>
                </div>
              </Section>
            );
          case 'urg':
            return (
              <Section key={key}>
                <div className="grid grid-2">
                  {s.cols.map((c: any, k: number) => <div key={k} style={{ display: 'grid', gap: 18, alignContent: 'start' }}><h2>{c.h2}</h2><ul className="check">{c.items.map((it: string, j: number) => <li key={j}>{it}</li>)}</ul></div>)}
                </div>
              </Section>
            );
          case 'vital':
            return (
              <Section key={key} tone="dark">
                <div className="grid grid-2">
                  {s.cols.map((c: any, k: number) => <div key={k} style={{ display: 'grid', gap: 12, alignContent: 'start' }}><h2>{c.h2}</h2><p style={{ color: 'var(--ink-2)' }}>{c.p}</p></div>)}
                </div>
              </Section>
            );
          default:
            return <Section key={key}><div dangerouslySetInnerHTML={{ __html: relink(s.html || '') }} /></Section>;
        }
      })}
    </>
  );
}
