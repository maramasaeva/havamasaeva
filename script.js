// All text and links come from the files in the content/ folder. Edit those (or use the editor) — not this one.
const pages = ['home', 'writing', 'programming', 'photography', 'contact'];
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
// Menu names, headings and footer come from content/site.json.
const site = { name: 'Hava Masaeva', menu_writing: 'Writing', menu_programming: 'Programming', menu_photography: 'Photography', menu_contact: 'Contact', footer: 'Film writing & programming', photo_credit: 'Photography © Hava Masaeva', first_series: 'observations' };

function applySite(data) {
  Object.entries(data).forEach(([key, value]) => { if (value) site[key] = value; });
  $('.home-link').textContent = site.name;
  ['writing', 'programming', 'photography', 'contact'].forEach(page => {
    $(`nav a[data-page="${page}"]`).textContent = site[`menu_${page}`];
    $(`#${page}-title`).textContent = site[`menu_${page}`];
  });
}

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
  $('#footer-credit').textContent = page === 'photography' ? site.photo_credit : site.footer;
  document.title = page === 'home' ? `${site.name} — ${site.footer}` : `${site['menu_' + page]} — ${site.name}`;
  document.getElementById(page).scrollTop = 0;
}
window.addEventListener('hashchange', showPage);
showPage();
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && location.hash !== '#home') location.hash = 'home';
});

/* ---------- Content ---------- */
function renderHome(home) {
  $('#home-description').replaceChildren(...[home.line1, home.line2].filter(Boolean).map(text => el('p', { text })));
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
      const meta = [item.issue, item.year, item.language, item.print ? 'Print' : ''].filter(Boolean).join(' · ');
      const attrs = item.url ? { href: item.url, ...external(item.url) } : {};
      list.append(el(item.url ? 'a' : 'div', { class: 'entry', ...attrs },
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
      // Links cannot be nested, so an entry with a press link only links its title.
      const whole = item.url && !item.press_url;
      const anchor = (text, url) => el('a', { href: url, ...external(url), text });
      const title = el('h2', whole || !item.url ? { text: item.title } : {});
      if (item.url && !whole) title.append(anchor(item.title, item.url));
      let press = null;
      if (item.press_url) {
        press = el('p', { class: 'press' });
        press.append(anchor(item.press_label || 'Press', item.press_url));
      }
      const attrs = whole ? { href: item.url, ...external(item.url) } : {};
      list.append(el(whole ? 'a' : 'div', { class: 'entry', ...attrs },
        title,
        item.date && el('p', { class: 'meta', text: item.date }),
        item.description && el('p', { text: item.description }),
        press));
    });
  });
  if (note) list.append(el('p', { class: 'note', text: note }));
}

function renderContact(contact) {
  const items = [];
  if (contact.email) items.push(link(contact.email_label || 'send me an e-mail', `mailto:${contact.email}`));
  (contact.links || []).forEach(item => items.push(link(item.label, item.url)));
  $('#contact-list').replaceChildren(...items);
  const photo = $('#contact-photo');
  if (contact.image) {
    photo.src = contact.image;
    photo.alt = contact.image_alt || '';
    photo.hidden = false;
  }
}

let series = [];
let seriesIndex = 0;
let photoIndex = 0;
function selectPhoto(index) {
  const current = series[seriesIndex];
  if (!current || !current.images.length) return;
  const count = current.images.length;
  photoIndex = (index + count) % count;
  const image = $('#photo-image');
  image.src = current.images[photoIndex];
  image.alt = `${current.title}, photograph ${photoIndex + 1} of ${count}`;
  $('#photo-caption').textContent = current.title;
  $('#photo-count').textContent = `${photoIndex + 1} / ${count}`;
  new Image().src = current.images[(photoIndex + 1) % count]; // preload the next one
}
function selectSeries(index) {
  if (!series.length) return;
  seriesIndex = (index + series.length) % series.length;
  document.querySelectorAll('#series-list button').forEach((button, i) => {
    button.classList.toggle('selected', i === seriesIndex);
    button.setAttribute('aria-pressed', String(i === seriesIndex));
  });
  selectPhoto(0);
}
function renderPhotography(list) {
  series = list.map(item => ({ ...item, images: item.images || (item.image ? [item.image] : []) }));
  $('#series-list').replaceChildren(...series.map((item, i) => {
    const button = el('button', { text: item.title });
    button.addEventListener('click', () => selectSeries(i));
    return button;
  }));
  const start = series.findIndex(item => item.id === site.first_series);
  selectSeries(start >= 0 ? start : 0);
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
Promise.all(['home', 'writing', 'programming', 'photography', 'contact', 'site'].map(loadJson))
  .then(([home, writing, programming, photography, contact, siteData]) => {
    applySite(siteData);
    showPage();
    renderHome(home);
    renderWriting(writing.writing);
    $('#writing-note').textContent = writing.writing_note || '';
    $('#writing-note').hidden = !writing.writing_note;
    renderProgramming(programming.programming, programming.programming_note);
    renderPhotography(photography.photography);
    renderContact(contact);
  })
  .catch(error => {
    console.error('Could not load the content files', error);
    $('#home-description').replaceChildren(el('p', { text: 'Hava Masaeva' }), el('p', { text: 'Content could not be loaded. Please refresh.' }));
  });
