// All text and links come from the files in the content/ folder. Edit those (or use the editor) — not this one.
const pages = ['home', 'writing', 'programming', 'photography', 'about', 'contact'];
const $ = selector => document.querySelector(selector);

function el(tag, props = {}, ...children) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(props)) {
    if (value === undefined || value === null || value === '') continue;
    if (key === 'class') node.className = value;
    else if (key === 'text') node.textContent = value;
    else node.setAttribute(key, value);
  }
  children.flat().filter(Boolean).forEach(child => node.append(child));
  return node;
}
const external = url => (/^https?:/.test(url) ? { target: '_blank', rel: 'noopener noreferrer' } : {});
const link = (label, url, extra = {}) => el('a', { href: url, ...external(url), ...extra, text: label });
// Entries of one group (outlet, year) are shown together, in the order they appear in content.json.
function groupBy(items, key) {
  const groups = new Map();
  items.forEach(item => { const k = item[key] || ''; if (!groups.has(k)) groups.set(k, []); groups.get(k).push(item); });
  return groups;
}

/* ---------- Pages ---------- */
function showPage() {
  const requested = location.hash.slice(1);
  const page = pages.includes(requested) ? requested : 'home';
  document.body.dataset.view = page;
  document.querySelectorAll('.view').forEach(view => { view.hidden = view.id !== page; });
  document.querySelectorAll('[data-page]').forEach(item => {
    if (item.dataset.page === page) item.setAttribute('aria-current', 'page');
    else item.removeAttribute('aria-current');
  });
  $('#back-link').hidden = page === 'home';
  $('#footer-credit').textContent = page === 'photography' ? 'Photography © Hava Masaeva' : 'Film writing & programming';
  document.title = page === 'home' ? 'Hava Masaeva — Film writing & programming' : `${page[0].toUpperCase() + page.slice(1)} — Hava Masaeva`;
  document.getElementById(page).scrollTop = 0;
}
window.addEventListener('hashchange', showPage);
showPage();
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && location.hash !== '#home') location.hash = 'home';
});

/* ---------- Typeface preview (draft only) ---------- */
const fonts = ['times', 'garamond', 'baskerville', 'caslon'];
function setFont(name) {
  if (!fonts.includes(name)) name = 'times';
  document.documentElement.dataset.font = name;
  document.querySelectorAll('[data-font]').forEach(button => {
    if (button.tagName === 'BUTTON') button.setAttribute('aria-pressed', String(button.dataset.font === name));
  });
  try { localStorage.setItem('font', name); } catch (e) { /* private mode: ignore */ }
}
document.querySelectorAll('.font-picker button').forEach(button => button.addEventListener('click', () => setFont(button.dataset.font)));
let savedFont = null;
try { savedFont = localStorage.getItem('font'); } catch (e) { /* ignore */ }
setFont(new URLSearchParams(location.search).get('font') || savedFont || 'times');

/* ---------- Content ---------- */
function renderHome(home) {
  $('#home-description').replaceChildren(el('p', { text: home.line1 }), el('p', { text: home.line2 }));
  if (home.image) $('#stage-image').src = home.image;
  const caption = $('#home-caption');
  caption.href = home.caption_link || '#programming';
  caption.replaceChildren(el('span', { text: home.caption_title }), el('span', { text: home.caption_subtitle }), el('span', { class: 'caption-link', text: home.caption_link_text }));
}

function renderWriting(items) {
  const list = $('#writing-list');
  list.replaceChildren();
  groupBy(items, 'outlet').forEach((entries, outlet) => {
    list.append(el('p', { class: 'group-label', text: outlet }));
    entries.forEach(item => {
      const meta = [item.year, item.language].filter(Boolean).join(' · ');
      list.append(el('a', { class: 'entry', href: item.url, ...external(item.url) },
        el('h2', { text: item.title }),
        item.description && el('p', { text: item.description }),
        meta && el('p', { class: 'meta', text: meta })));
    });
  });
}

function renderProgramming(items, note) {
  const list = $('#programming-list');
  list.replaceChildren();
  groupBy(items, 'year').forEach((entries, year) => {
    if (year) list.append(el('p', { class: 'group-label', text: year }));
    entries.forEach(item => {
      const attrs = item.url ? { href: item.url, ...external(item.url) } : {};
      list.append(el(item.url ? 'a' : 'div', { class: 'entry', ...attrs },
        el('h2', { text: item.title }),
        item.date && el('p', { class: 'meta', text: item.date }),
        item.description && el('p', { text: item.description })));
    });
  });
  if (note) list.append(el('p', { class: 'note', text: note }));
}

function renderAbout(about) {
  $('#about-body').replaceChildren(...about.paragraphs.map(text => el('p', { text })), ...about.links.map(item => link(item.label, item.url)));
}

function renderContact(contact) {
  const items = [];
  if (contact.email) items.push(link(contact.email_label || 'Send a message', `mailto:${contact.email}`));
  (contact.links || []).forEach(item => items.push(link(item.label, item.url)));
  $('#contact-list').replaceChildren(...items);
}

let photos = [];
let photoIndex = 0;
function selectPhoto(index) {
  if (!photos.length) return;
  photoIndex = (index + photos.length) % photos.length;
  const photo = photos[photoIndex];
  const image = $('#photo-image');
  image.src = photo.image;
  image.alt = photo.alt || photo.title;
  $('#photo-caption').textContent = photo.title;
  $('#photo-count').textContent = `${photoIndex + 1} / ${photos.length}`;
  $('#series-link').href = photo.url;
  document.querySelectorAll('#series-list button').forEach((button, i) => {
    button.classList.toggle('selected', i === photoIndex);
    button.setAttribute('aria-pressed', String(i === photoIndex));
  });
}
function renderPhotography(series) {
  photos = series;
  const list = $('#series-list');
  list.replaceChildren(...series.map((photo, i) => {
    const button = el('button', { text: photo.title });
    button.addEventListener('click', () => selectPhoto(i));
    return button;
  }));
  const start = series.findIndex(photo => photo.id === 'observations');
  selectPhoto(start >= 0 ? start : 0);
}
$('#previous-photo').addEventListener('click', () => selectPhoto(photoIndex - 1));
$('#next-photo').addEventListener('click', () => selectPhoto(photoIndex + 1));
document.addEventListener('keydown', event => {
  if (document.body.dataset.view === 'photography' && !event.altKey && !event.metaKey && !event.ctrlKey) {
    if (event.key === 'ArrowRight') { event.preventDefault(); selectPhoto(photoIndex + 1); }
    if (event.key === 'ArrowLeft') { event.preventDefault(); selectPhoto(photoIndex - 1); }
  }
});

const loadJson = name => fetch(`content/${name}.json`, { cache: 'no-cache' }).then(response => { if (!response.ok) throw new Error(`${name}: ${response.status}`); return response.json(); });
Promise.all(['home', 'writing', 'programming', 'photography', 'about', 'contact'].map(loadJson))
  .then(([home, writing, programming, photography, about, contact]) => {
    renderHome(home);
    renderWriting(writing.writing);
    renderProgramming(programming.programming, programming.programming_note);
    renderPhotography(photography.photography);
    renderAbout(about);
    renderContact(contact);
  })
  .catch(error => {
    console.error('Could not load the content files', error);
    $('#home-description').replaceChildren(el('p', { text: 'Hava Masaeva' }), el('p', { text: 'Content could not be loaded. Please refresh.' }));
  });
