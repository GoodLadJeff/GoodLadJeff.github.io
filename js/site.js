// Portfolio renderer: reads data/site.json and builds the page in the chosen language.
// Texts are { fr, en } or a plain string (same in both). Inline markup: **bold**, *italic*, [text](url).

const ICONS = {
  mail: '<path d="M4 6h16v12H4z"/><path d="m4 7 8 6 8-6"/>',
  linkedin: '<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M8 10v7M8 7v.01M12 17v-4a2 2 0 0 1 4 0v4M12 10v7"/>',
  github: '<path d="M9 19c-4 1.5-4-2-6-2.5M15 21v-3.5c0-1 .1-1.4-.5-2 2.8-.3 5.5-1.4 5.5-6a4.6 4.6 0 0 0-1.3-3.2 4.3 4.3 0 0 0-.1-3.2s-1.1-.3-3.5 1.3a12 12 0 0 0-6.2 0C6.5 2.8 5.4 3.1 5.4 3.1a4.3 4.3 0 0 0-.1 3.2A4.6 4.6 0 0 0 4 9.5c0 4.6 2.7 5.7 5.5 6-.6.6-.6 1.2-.5 2V21"/>',
  download: '<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>',
  external: '<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
  copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>',
  play: '<path d="M8 5v14l11-7z"/>',
  pin: '<path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
};
const icon = (n) => `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">${ICONS[n] || ''}</svg>`;

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

let D = null;
let lang = 'en';

const tr = (v) => (v == null ? '' : typeof v === 'string' ? v : v[lang] ?? v.en ?? v.fr ?? '');

// French typography: thin no-break space before ; ! ? and no-break space before :, curly apostrophes.
function typo(s) {
  if (lang !== 'fr') return s.replace(/'/g, '’');
  return s
    .replace(/'/g, '’')
    .replace(/ ([;!?])/g, ' $1')
    .replace(/ :/g, ' :')
    .replace(/« /g, '« ')
    .replace(/ »/g, ' »');
}

// Escape, then apply inline markup.
function inline(v) {
  let s = esc(typo(tr(v)));
  s = s.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, t, u) => `<a href="${u}" target="_blank" rel="noopener">${t}</a>`);
  s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  s = s.replace(/\*([^*]+)\*/g, '<em>$1</em>');
  return s;
}

const MONTHS = {
  fr: ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'],
  en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
};
function fmtDate(d) {
  if (!d) return '';
  if (d === 'present') return tr(D.ui.present);
  const [y, m] = String(d).split('-');
  return m ? `${MONTHS[lang][+m - 1]} ${y}` : y;
}
function fmtRange(a, b) {
  if (!a) return '';
  if (!b || b === a) return fmtDate(a);
  const [ya, ma] = a.split('-'), [yb] = String(b).split('-');
  if (ya === yb && ma) return `${MONTHS[lang][+ma - 1]} – ${fmtDate(b)}`;
  return `${fmtDate(a)} – ${fmtDate(b)}`;
}

const visible = (x) => x && !x.hidden && !(x.hideIn || []).includes(lang);

// ---------- sections ----------

function topbar() {
  const id = D.identity;
  return `
    <div class="wrap topbar-in">
      <a class="brand" href="#top">${esc(id.first)} <b>${esc(id.last)}</b></a>
      <nav class="nav">
        <a href="#work">${esc(typo(tr(D.ui.nav_work)))}</a>
        <a href="${D.reels.filter(visible).length > 1 ? '#reels' : '#top'}">${esc(typo(tr(D.ui.nav_reels)))}</a>
        <a href="#contact">${esc(typo(tr(D.ui.nav_contact)))}</a>
        <button class="lang" type="button" data-lang="${lang === 'fr' ? 'en' : 'fr'}" aria-label="${esc(typo(tr(D.ui.lang_switch)))}">
          <span class="${lang === 'fr' ? 'on' : ''}">FR</span><span class="${lang === 'en' ? 'on' : ''}">EN</span>
        </button>
      </nav>
    </div>`;
}

function cvButtons(cls = 'btn') {
  return D.cv
    .filter(visible)
    .sort((a, b) => (b.lang === lang) - (a.lang === lang)) // visitor's language first
    .map((c) => `<a class="${cls}" href="${esc(c.file)}" download>${icon('download')}${esc(tr(c.label))}</a>`)
    .join('');
}

function hero() {
  const id = D.identity;
  const reel = D.reels.filter(visible)[0];
  return `
    <section class="hero wrap" id="top">
      <div class="hero-text">
        <p class="status"><span class="dot"></span>${esc(tr(id.status))}</p>
        <h1 class="name"><span class="first">${esc(id.first)}</span><span class="last">${esc(id.last)}</span></h1>
        <p class="role">${esc(tr(id.title))}</p>
        <p class="stack">${esc(id.stack)}</p>
        <p class="pitch">${inline(id.pitch)}</p>
        <div class="actions">
          <a class="btn btn-primary" href="#contact">${icon('mail')}${esc(typo(tr(D.ui.contact_me)))}</a>
          ${cvButtons()}
        </div>
        <p class="where">${icon('pin')}${esc(id.location)}</p>
      </div>
      ${reel ? `
      <figure class="hero-reel">
        <div class="frame">${reelPlayer(reel)}</div>
        <figcaption>${esc(reel.title)}</figcaption>
      </figure>` : ''}
    </section>`;
}

// A click-to-play reel: nothing is downloaded until the visitor asks for it.
function reelPlayer(r) {
  return `<button class="reel" type="button" data-src="${esc(r.video)}" aria-label="${esc(typo(tr(D.ui.play)))} ${esc(r.title)}">
      ${r.poster
        ? `<img src="${esc(r.poster)}" alt="" loading="lazy">`
        : `<video muted playsinline preload="metadata" src="${esc(r.video)}#t=${Number(r.thumbAt) || 10}"></video>`}
      <span class="play">${icon('play')}</span>
    </button>`;
}

function media(m, title) {
  if (!m) return '';
  if (m.type === 'video')
    return `<video class="auto" muted loop playsinline preload="none" data-src="${esc(m.src)}"${m.poster ? ` poster="${esc(m.poster)}"` : ''} aria-label="${esc(title)}"></video>`;
  if (m.type === 'image') return `<img src="${esc(m.src)}" alt="${esc(title)}" loading="lazy">`;
  return `<div class="placeholder"><span>${esc(typo(tr(m.text)))}</span></div>`;
}

function featured() {
  const items = D.featured.filter(visible);
  return `
    <section class="section wrap" id="work">
      <h2 class="h2">${esc(typo(tr(D.ui.featured)))}</h2>
      ${items
        .map((p, i) => {
          const facts = (p.facts || []).map((f) => `<li>${esc(typo(tr(f)))}</li>`).join('');
          const bullets = (p.bullets || []).filter((b) => visible(b) && tr(b)).map((b) => `<li>${inline(b)}</li>`).join('');
          const links = (p.links || []).map((l) => `<a class="btn btn-small" href="${esc(l.url)}" target="_blank" rel="noopener">${esc(tr(l.label))}${icon('external')}</a>`).join('');
          return `
          <article class="feature ${i % 2 ? 'flip' : ''}" id="p-${esc(p.id)}">
            <div class="feature-media">${media(p.media, tr(p.title))}</div>
            <div class="feature-text">
              <p class="kicker">${esc(tr(p.org))}${p.start ? ` · ${esc(fmtRange(p.start, p.end))}` : ''}</p>
              <h3 class="h3">${esc(tr(p.title))}</h3>
              <p class="feature-role">${esc(tr(p.role))}</p>
              <ul class="facts">${facts}</ul>
              <p class="summary">${inline(p.summary)}</p>
              ${bullets ? `<h4 class="h4">${esc(typo(tr(D.ui.what_i_did)))}</h4><ul class="bullets">${bullets}</ul>` : ''}
              ${links ? `<div class="links">${links}</div>` : ''}
            </div>
          </article>`;
        })
        .join('')}
    </section>`;
}

function projects() {
  const items = D.projects.filter(visible);
  if (!items.length) return '';
  return `
    <section class="section wrap" id="more">
      <h2 class="h2">${esc(typo(tr(D.ui.more_projects)))}</h2>
      <p class="sub">${esc(typo(tr(D.ui.more_projects_sub)))}</p>
      <div class="grid">
        ${items
          .map(
            (p) => `
          <article class="card" id="p-${esc(p.id)}">
            <div class="card-media ${p.portrait ? 'portrait' : ''}">
              ${p.video ? `<video class="auto" muted loop playsinline preload="none" data-src="${esc(p.video)}"${p.poster ? ` poster="${esc(p.poster)}"` : ''} aria-label="${esc(tr(p.title))}"></video>` : ''}
              ${p.jam ? `<span class="badge">${esc(typo(tr(D.ui.game_jam)))}</span>` : ''}
            </div>
            <div class="card-text">
              <h3 class="h3s">${esc(tr(p.title))}</h3>
              <p class="card-role">${esc(tr(p.role))}</p>
              <p class="card-facts">${(p.facts || []).map((f) => esc(typo(tr(f)))).join(' · ')}</p>
              ${tr(p.summary) ? `<p class="card-sum">${inline(p.summary)}</p>` : ''}
            </div>
          </article>`,
          )
          .join('')}
      </div>
    </section>`;
}

function reels() {
  const rest = D.reels.filter(visible).slice(1);
  if (!rest.length) return '<div id="reels"></div>';
  return `
    <section class="section wrap" id="reels">
      <h2 class="h2">${esc(typo(tr(D.ui.earlier_reels)))}</h2>
      <div class="reels">
        ${rest.map((r) => `<figure><div class="frame">${reelPlayer(r)}</div><figcaption>${esc(r.title)}</figcaption></figure>`).join('')}
      </div>
    </section>`;
}

function tools() {
  if (!visible(D.tools)) return '';
  return `
    <section class="section wrap" id="tools">
      <h2 class="h2">${esc(typo(tr(D.ui.tools)))}</h2>
      <p class="sub">${esc(typo(tr(D.ui.tools_sub)))}</p>
      <div class="tools">
        ${D.tools.items
          .filter(visible)
          .map(
            (t) => `<article class="tool">
              <h3 class="h3s">${esc(tr(t.title))}</h3>
              <p class="card-facts">${(t.facts || []).map((f) => esc(tr(f))).join(' · ')}</p>
              <p class="card-sum">${inline(t.summary)}</p>
            </article>`,
          )
          .join('')}
      </div>
    </section>`;
}

function contact() {
  const L = D.links;
  return `
    <section class="section wrap contact" id="contact">
      <h2 class="h2 big">${esc(typo(tr(D.ui.contact_title)))}</h2>
      <p class="contact-text">${esc(typo(tr(D.ui.contact_text)))}</p>
      <div class="mail">
        <a class="mail-link" href="mailto:${esc(L.email)}">${icon('mail')}${esc(L.email)}</a>
        <button class="btn btn-small copy" type="button" data-copy="${esc(L.email)}">${icon('copy')}<span>${esc(typo(tr(D.ui.copy)))}</span></button>
      </div>
      <div class="actions">
        <a class="btn" href="${esc(L.linkedin)}" target="_blank" rel="noopener">${icon('linkedin')}LinkedIn</a>
        <a class="btn" href="${esc(L.github)}" target="_blank" rel="noopener">${icon('github')}GitHub</a>
        ${cvButtons()}
      </div>
    </section>`;
}

function footer() {
  return `<div class="wrap footer-in"><span>© ${new Date().getFullYear()} ${esc(D.identity.first)} ${esc(D.identity.last)}</span><a href="#top">↑</a></div>`;
}

// ---------- behaviour ----------

let observer = null;
function wireVideos() {
  observer?.disconnect();
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  observer = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        const v = e.target;
        if (e.isIntersecting) {
          if (!v.src) v.src = v.dataset.src;
          if (!reduce) v.play().catch(() => {});
        } else v.pause();
      }
    },
    { rootMargin: '200px 0px', threshold: 0.25 },
  );
  document.querySelectorAll('video.auto').forEach((v) => {
    if (reduce) { v.controls = true; v.preload = 'metadata'; v.src = v.dataset.src; }
    observer.observe(v);
  });
}

function render() {
  document.documentElement.lang = lang;
  document.title = tr(D.meta.title);
  document.querySelector('meta[name="description"]')?.setAttribute('content', tr(D.meta.description));
  document.getElementById('topbar').innerHTML = topbar();
  document.getElementById('app').innerHTML = hero() + featured() + projects() + reels() + tools() + contact();
  document.getElementById('footer').innerHTML = footer();
  document.querySelector('.skip').textContent = lang === 'fr' ? 'Aller aux projets' : 'Skip to projects';
  wireVideos();
}

document.addEventListener('click', async (e) => {
  const langBtn = e.target.closest('.lang');
  if (langBtn) {
    lang = langBtn.dataset.lang;
    localStorage.setItem('lang', lang);
    const u = new URL(location.href);
    u.searchParams.set('lang', lang);
    history.replaceState(null, '', u);
    render();
    return;
  }
  const reel = e.target.closest('button.reel');
  if (reel) {
    const v = document.createElement('video');
    v.src = reel.dataset.src;
    v.controls = true;
    v.autoplay = true;
    v.playsInline = true;
    reel.replaceWith(v);
    v.focus();
    return;
  }
  const copy = e.target.closest('.copy');
  if (copy) {
    try {
      await navigator.clipboard.writeText(copy.dataset.copy);
      const label = copy.querySelector('span');
      label.textContent = tr(D.ui.copied);
      setTimeout(() => (label.textContent = tr(D.ui.copy)), 1600);
    } catch { /* clipboard refused: the address stays selectable */ }
  }
});

// Header shadow once the page scrolls.
addEventListener('scroll', () => document.body.classList.toggle('scrolled', scrollY > 8), { passive: true });

async function start() {
  const res = await fetch('data/site.json', { cache: 'no-cache' });
  D = await res.json();
  const q = new URLSearchParams(location.search).get('lang');
  lang = q === 'fr' || q === 'en' ? q : localStorage.getItem('lang') || (navigator.language.startsWith('fr') ? 'fr' : 'en');
  render();
  if (location.hash) document.querySelector(location.hash)?.scrollIntoView();
}
start();
