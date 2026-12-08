import yaml from 'https://cdn.jsdelivr.net/npm/js-yaml@4.1.0/dist/js-yaml.mjs';

// ---------- i18n ----------
const T = {
  ca: {
    title: 'Les meves plantes', plants: 'Plantes', wishlist: 'Llista de desitjos', search: 'Cerca…',
    count: (n) => `${n} plantes`, noResults: 'Cap planta coincideix amb la cerca.',
    every: (n) => `Cada ${n} dies`, everyShort: (n) => `${n} d`,
    toxic: 'Tòxica per a animals', safe: 'Segura per a animals', toxUnknown: 'Toxicitat desconeguda',
    names: 'Noms', regional: 'Noms populars', synonyms: 'Sinònims', facts: 'Fitxa',
    family: 'Família', origin: 'Origen', light: 'Llum', humidity: 'Humitat', temperature: 'Temperatura',
    watering: 'Reg', peculiarities: 'Peculiaritats', description: 'Descripció', why: 'Per què',
    tempRange: (t) => `Ideal ${t.idealMinC}–${t.idealMaxC} °C · mínim ${t.minC} °C`,
    back: '← Totes les plantes', notFound: 'No s\'ha trobat aquesta planta.', loadError: 'No s\'han pogut carregar les dades.',
    photo: 'Foto', prebonsai: 'Prebonsai', emptyWishlist: 'La llista de desitjos és buida.',
    disclaimer: 'Textos escrits amb l\'ajuda d\'una IA (Claude) i no contrastats amb fonts: poden contenir errors, sobretot pel que fa a la toxicitat. Fotos de Wikimedia Commons, amb el crèdit dels seus autors.',
    lightV: { 'bright-indirect': 'Llum indirecta intensa', 'bright-direct': 'Sol directe' },
    humidityV: { low: 'Baixa', medium: 'Mitjana', 'medium-high': 'Mitjana-alta', high: 'Alta' },
  },
  es: {
    title: 'Mis plantas', plants: 'Plantas', wishlist: 'Lista de deseos', search: 'Buscar…',
    count: (n) => `${n} plantas`, noResults: 'Ninguna planta coincide con la búsqueda.',
    every: (n) => `Cada ${n} días`, everyShort: (n) => `${n} d`,
    toxic: 'Tóxica para animales', safe: 'Segura para animales', toxUnknown: 'Toxicidad desconocida',
    names: 'Nombres', regional: 'Nombres populares', synonyms: 'Sinónimos', facts: 'Ficha',
    family: 'Familia', origin: 'Origen', light: 'Luz', humidity: 'Humedad', temperature: 'Temperatura',
    watering: 'Riego', peculiarities: 'Peculiaridades', description: 'Descripción', why: 'Por qué',
    tempRange: (t) => `Ideal ${t.idealMinC}–${t.idealMaxC} °C · mínimo ${t.minC} °C`,
    back: '← Todas las plantas', notFound: 'No se ha encontrado esta planta.', loadError: 'No se han podido cargar los datos.',
    photo: 'Foto', prebonsai: 'Prebonsái', emptyWishlist: 'La lista de deseos está vacía.',
    disclaimer: 'Textos escritos con la ayuda de una IA (Claude) y no contrastados con fuentes: pueden contener errores, sobre todo en lo referente a la toxicidad. Fotos de Wikimedia Commons, con el crédito de sus autores.',
    lightV: { 'bright-indirect': 'Luz indirecta brillante', 'bright-direct': 'Sol directo' },
    humidityV: { low: 'Baja', medium: 'Media', 'medium-high': 'Media-alta', high: 'Alta' },
  },
  en: {
    title: 'My plants', plants: 'Plants', wishlist: 'Wishlist', search: 'Search…',
    count: (n) => `${n} plants`, noResults: 'No plants match your search.',
    every: (n) => `Every ${n} days`, everyShort: (n) => `${n} d`,
    toxic: 'Toxic to pets', safe: 'Pet-safe', toxUnknown: 'Pet toxicity unknown',
    names: 'Names', regional: 'Common names', synonyms: 'Synonyms', facts: 'Facts',
    family: 'Family', origin: 'Origin', light: 'Light', humidity: 'Humidity', temperature: 'Temperature',
    watering: 'Watering', peculiarities: 'Peculiarities', description: 'Description', why: 'Why',
    tempRange: (t) => `Ideal ${t.idealMinC}–${t.idealMaxC} °C · min ${t.minC} °C`,
    back: '← All plants', notFound: 'Plant not found.', loadError: 'Could not load the data.',
    photo: 'Photo', prebonsai: 'Prebonsai', emptyWishlist: 'The wishlist is empty.',
    disclaimer: 'Texts written with the help of AI (Claude) and not checked against sources: they may contain errors, especially about toxicity. Photos from Wikimedia Commons, credited to their authors.',
    lightV: { 'bright-indirect': 'Bright indirect light', 'bright-direct': 'Direct sun' },
    humidityV: { low: 'Low', medium: 'Medium', 'medium-high': 'Medium-high', high: 'High' },
  },
};
const LANGS = ['ca', 'es', 'en'];
const LANG_NAMES = { ca: 'Català', es: 'Español', en: 'English' };

// ---------- state ----------
const state = { lang: pickLang(), plants: [], wishlist: [], query: '' };

function pickLang() {
  try {
    const saved = localStorage.getItem('myplants.lang');
    if (LANGS.includes(saved)) return saved;
  } catch {}
  const nav = (navigator.language || 'ca').slice(0, 2);
  return LANGS.includes(nav) ? nav : 'ca';
}
const t = () => T[state.lang];

// ---------- parsing ----------
// Plant file: YAML frontmatter + "## <Language>" sections, each with
// a description, "### <watering>" and "### <peculiarities>" subsections.
const SECTION_LANG = { 'Català': 'ca', 'Español': 'es', 'English': 'en' };
const SUBSECTION = {
  Reg: 'wateringNotes', Riego: 'wateringNotes', Watering: 'wateringNotes',
  Peculiaritats: 'peculiarities', Peculiaridades: 'peculiarities', Peculiarities: 'peculiarities',
};

function splitFrontmatter(text) {
  const m = text.replace(/\r\n/g, '\n').match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  if (!m) throw new Error('Missing frontmatter');
  return { data: yaml.load(m[1]) || {}, body: m[2] };
}

function parsePlant(text) {
  const { data, body } = splitFrontmatter(text);
  const text_ = { description: {}, wateringNotes: {}, peculiarities: {} };
  let lang = null;
  let part = null;
  const buf = [];
  const flush = () => {
    if (!lang || !part) return;
    const lines = buf.splice(0).map((l) => l.trim()).filter(Boolean);
    text_[part][lang] = part === 'peculiarities'
      ? lines.filter((l) => l.startsWith('- ')).map((l) => l.slice(2))
      : lines.join('\n');
  };
  for (const line of body.split('\n')) {
    let m;
    if ((m = line.match(/^## (.+)$/))) {
      flush();
      lang = SECTION_LANG[m[1].trim()] || null;
      part = lang ? 'description' : null;
    } else if ((m = line.match(/^### (.+)$/))) {
      flush();
      part = lang ? SUBSECTION[m[1].trim()] || null : null;
    } else if (part) {
      buf.push(line);
    }
  }
  flush();
  return {
    ...data,
    description: text_.description,
    peculiarities: text_.peculiarities,
    watering: { ...data.watering, notes: text_.wateringNotes },
  };
}

// ---------- data loading ----------
async function fetchText(url) {
  const res = await fetch(url, { cache: 'no-cache' });
  if (!res.ok) throw new Error(`${url}: ${res.status}`);
  return res.text();
}

async function load() {
  const index = JSON.parse(await fetchText('data/index.json'));
  state.plants = await Promise.all(
    index.plants.map(async (id) => parsePlant(await fetchText(`data/plants/${id}.md`))),
  );
  try {
    state.wishlist = splitFrontmatter(await fetchText('data/wishlist.md')).data.items || [];
  } catch {
    state.wishlist = [];
  }
}

// ---------- helpers ----------
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const displayName = (p) => p.names?.[state.lang] || p.names?.latin || p.id;
const fold = (s) => String(s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const coverPhoto = (p) => (p.photos && p.photos[0]) || null;

function toxBadge(v) {
  if (v === true) return `<span class="badge warn" title="${esc(t().toxic)}">⚠️ ${esc(t().toxic)}</span>`;
  if (v === false) return `<span class="badge ok" title="${esc(t().safe)}">🐾 ${esc(t().safe)}</span>`;
  return `<span class="badge muted">❔ ${esc(t().toxUnknown)}</span>`;
}

function matches(p, q) {
  if (!q) return true;
  const hay = [
    ...Object.values(p.names || {}),
    ...(p.synonyms || []),
    ...(p.regionalNames || []).map((r) => r.name),
    p.family,
  ].map(fold).join(' | ');
  return fold(q).split(/\s+/).every((w) => hay.includes(w));
}

// ---------- views ----------
const $app = document.getElementById('app');

function renderList() {
  const items = state.plants
    .filter((p) => matches(p, state.query))
    .sort((a, b) => displayName(a).localeCompare(displayName(b), state.lang));

  $app.innerHTML = `
    <div class="toolbar">
      <input id="search" type="search" placeholder="${esc(t().search)}" value="${esc(state.query)}" autocomplete="off">
      <span class="count">${esc(t().count(items.length))}</span>
    </div>
    ${items.length ? `<ul class="grid">${items.map(card).join('')}</ul>` : `<p class="status">${esc(t().noResults)}</p>`}
  `;
  const input = document.getElementById('search');
  input.addEventListener('input', (e) => {
    state.query = e.target.value;
    const pos = e.target.selectionStart;
    renderList();
    const again = document.getElementById('search');
    again.focus();
    again.setSelectionRange(pos, pos);
  });
}

function card(p) {
  const photo = coverPhoto(p);
  const latin = p.names?.latin;
  return `
    <li class="card">
      <a href="#/plant/${encodeURIComponent(p.id)}">
        <div class="thumb">${photo ? `<img src="${esc(photo.file)}" alt="" loading="lazy">` : '<span>🌱</span>'}</div>
        <div class="card-body">
          <h2>${esc(displayName(p))}</h2>
          ${latin && latin !== displayName(p) ? `<p class="latin">${esc(latin)}</p>` : ''}
          <p class="chips">
            <span class="badge">💧 ${esc(t().everyShort(p.watering?.everyDays))}</span>
            <span class="badge">${p.light === 'bright-direct' ? '☀️' : '⛅'} ${esc(t().lightV[p.light] || p.light)}</span>
            ${p.form === 'prebonsai' ? `<span class="badge">🌳 ${esc(t().prebonsai)}</span>` : ''}
          </p>
        </div>
      </a>
    </li>`;
}

function renderPlant(id) {
  const p = state.plants.find((x) => x.id === id);
  if (!p) {
    $app.innerHTML = `<p><a href="#/" class="back">${esc(t().back)}</a></p><p class="status">${esc(t().notFound)}</p>`;
    return;
  }
  const L = state.lang;
  const tt = t();
  const photos = p.photos || [];
  const temp = p.temperature;

  $app.innerHTML = `
    <article class="detail">
      <p><a href="#/" class="back">${esc(tt.back)}</a></p>
      <header class="detail-head">
        <h1>${esc(displayName(p))}</h1>
        <p class="latin">${esc(p.names?.latin)}${p.form === 'prebonsai' ? ` · ${esc(tt.prebonsai)}` : ''}</p>
      </header>

      <div class="detail-grid">
        <div class="media">
          ${photos.map((ph) => `
            <figure>
              <img src="${esc(ph.file)}" alt="${esc(displayName(p))}">
              <figcaption>${esc(tt.photo)}: ${ph.source ? `<a href="${esc(ph.source)}" target="_blank" rel="noopener">${esc(ph.author)}</a>` : esc(ph.author)}
                · ${ph.licenseUrl ? `<a href="${esc(ph.licenseUrl)}" target="_blank" rel="noopener">${esc(ph.license)}</a>` : esc(ph.license)}</figcaption>
            </figure>`).join('')}
        </div>

        <aside class="facts">
          <h2>${esc(tt.facts)}</h2>
          <dl>
            <dt>💧 ${esc(tt.watering)}</dt><dd>${esc(tt.every(p.watering?.everyDays))}</dd>
            <dt>${p.light === 'bright-direct' ? '☀️' : '⛅'} ${esc(tt.light)}</dt><dd>${esc(tt.lightV[p.light] || p.light)}</dd>
            <dt>💦 ${esc(tt.humidity)}</dt><dd>${esc(tt.humidityV[p.humidity] || p.humidity)}</dd>
            ${temp ? `<dt>🌡️ ${esc(tt.temperature)}</dt><dd>${esc(tt.tempRange(temp))}</dd>` : ''}
            <dt>🐾</dt><dd>${toxBadge(p.toxicToPets)}</dd>
            <dt>${esc(tt.family)}</dt><dd>${esc(p.family)}</dd>
            <dt>${esc(tt.origin)}</dt><dd>${esc(p.origin)}</dd>
          </dl>

          <h2>${esc(tt.names)}</h2>
          <dl class="names">
            <dt>Latin</dt><dd><i>${esc(p.names?.latin)}</i></dd>
            ${LANGS.map((l) => `<dt>${esc(LANG_NAMES[l])}</dt><dd>${esc(p.names?.[l])}</dd>`).join('')}
            ${p.synonyms?.length ? `<dt>${esc(tt.synonyms)}</dt><dd><i>${p.synonyms.map(esc).join(', ')}</i></dd>` : ''}
          </dl>

          ${p.regionalNames?.length ? `
            <h2>${esc(tt.regional)}</h2>
            <ul class="regional">
              ${p.regionalNames.map((r) => `<li><strong>${esc(r.name)}</strong> <span class="lang">${esc(r.lang)}</span> <span class="region">${esc(r.region)}</span></li>`).join('')}
            </ul>` : ''}
        </aside>
      </div>

      <section class="prose">
        <h2>${esc(tt.description)}</h2>
        <p>${esc(p.description?.[L])}</p>
        <h2>${esc(tt.watering)}</h2>
        <p>${esc(p.watering?.notes?.[L])}</p>
        <h2>${esc(tt.peculiarities)}</h2>
        <ul>${(p.peculiarities?.[L] || []).map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
      </section>
    </article>`;
  window.scrollTo(0, 0);
}

function renderWishlist() {
  const tt = t();
  if (!state.wishlist.length) {
    $app.innerHTML = `<p class="status">${esc(tt.emptyWishlist)}</p>`;
    return;
  }
  $app.innerHTML = `
    <ul class="wishlist">
      ${state.wishlist.map((w) => `
        <li class="wish">
          <h2>${esc(w.names?.[state.lang] || w.names?.latin)}</h2>
          <p class="latin">${esc(w.names?.latin)}${w.form === 'prebonsai' ? ` · ${esc(tt.prebonsai)}` : ''}</p>
          <p><strong>${esc(tt.why)}:</strong> ${esc(w.why?.[state.lang])}</p>
        </li>`).join('')}
    </ul>`;
}

// ---------- routing ----------
function route() {
  const [, view, id] = location.hash.match(/^#\/?([^/]*)\/?(.*)$/) || [];
  document.getElementById('nav-plants').classList.toggle('active', view !== 'wishlist');
  document.getElementById('nav-wishlist').classList.toggle('active', view === 'wishlist');
  if (view === 'plant') renderPlant(decodeURIComponent(id));
  else if (view === 'wishlist') renderWishlist();
  else renderList();
}

function applyLang() {
  document.documentElement.lang = state.lang;
  document.getElementById('title').textContent = t().title;
  document.getElementById('nav-plants').textContent = t().plants;
  document.getElementById('nav-wishlist').textContent = t().wishlist;
  document.title = t().title;
  document.getElementById('disclaimer').textContent = t().disclaimer;
  document.getElementById('lang').value = state.lang;
}

document.getElementById('lang').addEventListener('change', (e) => {
  state.lang = e.target.value;
  try { localStorage.setItem('myplants.lang', state.lang); } catch {}
  applyLang();
  route();
});
window.addEventListener('hashchange', route);

applyLang();
load()
  .then(route)
  .catch((err) => {
    console.error(err);
    $app.innerHTML = `<p class="status error">${esc(t().loadError)}<br><small>${esc(err.message)}</small></p>`;
  });
