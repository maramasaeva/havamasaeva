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

/* ---------- Typeface preview (draft only) ----------
   size = base font size in px, so that every typeface looks about equally big. */
const fonts = [
  ['Serif — classic', [
    ['georgia', 'Georgia', "Georgia, serif", 15.5],
    ['baskerville-mac', 'Baskerville', "Baskerville, 'Baskerville Old Face', serif", 16],
    ['palatino', 'Palatino', "Palatino, 'Palatino Linotype', 'Book Antiqua', serif", 16],
    ['hoefler', 'Hoefler Text', "'Hoefler Text', serif", 16.5],
    ['iowan', 'Iowan Old Style', "'Iowan Old Style', serif", 15.5],
    ['charter', 'Charter', "Charter, 'Bitstream Charter', serif", 15.5],
    ['cochin', 'Cochin', "Cochin, serif", 17],
    ['big-caslon', 'Big Caslon', "'Big Caslon', serif", 15.5]]],
  ['Serif — Garamond, Caslon, Baskerville', [
    ['eb-garamond', 'EB Garamond', "'EB Garamond', serif", 17.5],
    ['cormorant', 'Cormorant Garamond', "'Cormorant Garamond', serif", 18.5],
    ['caslon', 'Libre Caslon Text', "'Libre Caslon Text', serif", 15],
    ['baskerville', 'Libre Baskerville', "'Libre Baskerville', serif", 14.5]]],
  ['Serif — modern', [
    ['newsreader', 'Newsreader', "Newsreader, serif", 16.5],
    ['source-serif', 'Source Serif 4', "'Source Serif 4', serif", 15.5],
    ['crimson', 'Crimson Pro', "'Crimson Pro', serif", 17.5],
    ['lora', 'Lora', "Lora, serif", 15.5],
    ['spectral', 'Spectral', "Spectral, serif", 16],
    ['plex-serif', 'IBM Plex Serif', "'IBM Plex Serif', serif", 15]]],
  ['Serif — more character', [
    ['fraunces', 'Fraunces', "Fraunces, serif", 15.5],
    ['instrument', 'Instrument Serif', "'Instrument Serif', serif", 18],
    ['playfair', 'Playfair Display', "'Playfair Display', serif", 15],
    ['didot', 'Didot', "Didot, serif", 16],
    ['bodoni', 'Bodoni 72', "'Bodoni 72', serif", 15.5]]],
  ['Sans-serif', [
    ['helvetica', 'Helvetica Neue', "'Helvetica Neue', Helvetica, Arial, sans-serif", 15.5],
    ['inter', 'Inter', "Inter, sans-serif", 15],
    ['dm-sans', 'DM Sans', "'DM Sans', sans-serif", 15.5],
    ['work-sans', 'Work Sans', "'Work Sans', sans-serif", 15],
    ['karla', 'Karla', "Karla, sans-serif", 16],
    ['plex-sans', 'IBM Plex Sans', "'IBM Plex Sans', sans-serif", 15],
    ['franklin', 'Libre Franklin', "'Libre Franklin', sans-serif", 15],
    ['archivo', 'Archivo', "Archivo, sans-serif", 15],
    ['space-grotesk', 'Space Grotesk', "'Space Grotesk', sans-serif", 15],
    ['avenir', 'Avenir Next', "'Avenir Next', sans-serif", 15.5],
    ['optima', 'Optima', "Optima, sans-serif", 16]]]
];
const fontList = fonts.flatMap(([, items]) => items);
const fontSelect = $('#font-select');
fonts.forEach(([group, items]) => {
  const optgroup = el('optgroup', { label: group });
  items.forEach(([id, label]) => optgroup.append(el('option', { value: id, text: label })));
  fontSelect.append(optgroup);
});
function setFont(id) {
  let index = fontList.findIndex(font => font[0] === id);
  if (index < 0) index = fontList.findIndex(font => font[0] === 'eb-garamond');
  const [fontId, , stack, size] = fontList[index];
  document.documentElement.style.setProperty('--font', stack);
  document.documentElement.style.fontSize = `${size}px`;
  fontSelect.value = fontId;
  $('#font-count').textContent = `${index + 1} / ${fontList.length}`;
  try { localStorage.setItem('font', fontId); } catch (e) { /* private mode: ignore */ }
}
const stepFont = step => setFont(fontList[(fontList.findIndex(font => font[0] === fontSelect.value) + step + fontList.length) % fontList.length][0]);
fontSelect.addEventListener('change', () => setFont(fontSelect.value));
$('#font-prev').addEventListener('click', () => stepFont(-1));
$('#font-next').addEventListener('click', () => stepFont(1));
document.addEventListener('keydown', event => {
  if (event.target === fontSelect || event.altKey || event.metaKey || event.ctrlKey) return;
  if (event.key === '[') stepFont(-1);
  if (event.key === ']') stepFont(1);
});
let savedFont = null;
try { savedFont = localStorage.getItem('font'); } catch (e) { /* ignore */ }
setFont(new URLSearchParams(location.search).get('font') || savedFont);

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
