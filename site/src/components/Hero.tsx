import { Acts, Photo, Portrait } from '../ds';
import { theme, UI, PHONE, photos } from '../lib/site';

const Pin = () => <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 22s7-6.2 7-12a7 7 0 1 0-14 0c0 5.8 7 12 7 12Z" fill="none" stroke="currentColor" strokeWidth="2" /><circle cx="12" cy="10" r="2.5" fill="none" stroke="currentColor" strokeWidth="2" /></svg>;
const Clock = () => <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" strokeWidth="2" /><path d="M12 7v5l3 2" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>;
const Tel = () => <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2Z" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" /></svg>;

export function Hero({ page }: { page: any }) {
  const h = page.hero || {};
  const lang: 'fr' | 'en' = page.lang;
  const ui = UI[lang];
  const isHome = page.path === '' || page.path === 'en/';

  if (isHome) {
    const m = photos[theme.homeHero];
    return (
      <div className={`hero hero-home ${m.w / m.h > 1.7 ? 'hero-wide' : ''}`.trim()}>
        <div className="wrap hero-in">
          <div className="hero-txt">
            <h1>{ui.homeH1}</h1>
            {h.lead ? <p className="lead">{h.lead}</p> : null}
            <Acts acts={h.acts} big />
            <p className="hero-facts">
              <span><Pin />{ui.address}</span>
              <span><Clock />{ui.hours}</span>
              <span><Tel /><a href={PHONE.href}>{PHONE.label}</a></span>
            </p>
          </div>
          <div className="hero-pic">
            <Photo name={theme.homeHero} alt={h.photo?.alt || ''} priority sizes="(max-width: 960px) 100vw, 62vw" className="photo-frame" />
            <p className="hero-caption">{ui.photoTeam}</p>
          </div>
        </div>
      </div>
    );
  }

  if (h.person && h.photo) {
    return (
      <div className="hero hero-person">
        <div className="wrap hero-in">
          <div className="hero-txt">
            <h1>{h.h1}</h1>
            {h.lead ? <p className="lead">{h.lead}</p> : null}
            <Acts acts={h.acts} />
          </div>
          <div className="hero-pic"><Portrait name={h.photo.name} alt={h.photo.alt || h.h1} sizes="(max-width: 760px) 70vw, 380px" /></div>
        </div>
      </div>
    );
  }

  if (h.photo) {
    return (
      <div className="hero hero-banner">
        <div className="wrap hero-in">
          <div className="hero-txt">
            <h1>{h.h1}</h1>
            {h.lead ? <p className="lead">{h.lead}</p> : null}
            <Acts acts={h.acts} />
          </div>
          <div className="hero-pic"><Photo name={h.photo.name} alt={h.photo.alt} priority sizes="(max-width: 1240px) 100vw, 1200px" className="photo-frame" /></div>
        </div>
      </div>
    );
  }

  return (
    <div className="hero hero-plain hero-band">
      <div className="wrap hero-in">
        <div className="hero-txt">
          <h1>{h.h1}</h1>
          {h.lead ? <p className="lead">{h.lead}</p> : null}
          <Acts acts={h.acts} />
        </div>
      </div>
    </div>
  );
}
