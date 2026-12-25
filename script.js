const root = document.documentElement;
const theme = document.querySelector('#theme');
const menu = document.querySelector('#menu');
const burger = document.querySelector('#burger');
const desktop = matchMedia('(min-width: 1024px)');
const nativeMenu = 'popover' in HTMLElement.prototype;

function updateThemeLabel() {
  theme.setAttribute('aria-label', root.dataset.theme === 'dark' ? 'เปลี่ยนเป็นธีมสว่าง' : 'เปลี่ยนเป็นธีมมืด');
}
updateThemeLabel();
theme.addEventListener('click', () => {
  root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
  updateThemeLabel();
  try {
    localStorage.setItem('arthit-theme', root.dataset.theme);
  } catch {
    // The selected theme still works when storage is disabled.
  }
});

function syncMenu() {
  if (desktop.matches || !nativeMenu) menu.removeAttribute('popover');
  else menu.setAttribute('popover', 'auto');
  menu.hidden = !desktop.matches && !nativeMenu;
  burger.setAttribute('aria-expanded', 'false');
}
function closeMenu() {
  if (desktop.matches) return;
  if (nativeMenu) menu.hidePopover();
  else {
    menu.hidden = true;
    burger.setAttribute('aria-expanded', 'false');
  }
}
syncMenu();
desktop.addEventListener('change', syncMenu);
menu.addEventListener('click', event => {
  if (event.target.closest('a')) closeMenu();
});
if (nativeMenu) {
  menu.addEventListener('toggle', event => burger.setAttribute('aria-expanded', String(event.newState === 'open')));
} else {
  burger.addEventListener('click', () => {
    menu.hidden = !menu.hidden;
    burger.setAttribute('aria-expanded', String(!menu.hidden));
  });
  document.addEventListener('click', event => {
    if (!event.target.closest('nav')) closeMenu();
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !desktop.matches && !menu.hidden) {
      closeMenu();
      burger.focus();
    }
  });
}

const links = [...menu.querySelectorAll('a')];
const sections = links.map(link => document.querySelector(link.hash));
function highlightSection() {
  const bottom = window.innerHeight + window.scrollY >= root.scrollHeight - 2;
  const index = bottom ? sections.length - 1 :
    sections.reduce((active, section, i) => section.getBoundingClientRect().top <= 110 ? i : active, 0);
  links.forEach((link, i) => {
    if (i === index) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
}
highlightSection();
window.addEventListener('scroll', highlightSection, { passive: true });
window.addEventListener('resize', highlightSection);

const filters = document.querySelectorAll('.filter');
const skillCards = document.querySelectorAll('.skill-card');
filters.forEach(button => button.addEventListener('click', () => {
  const category = button.dataset.filter;
  filters.forEach(other => other.setAttribute('aria-pressed', String(other === button)));
  skillCards.forEach(card => {
    card.hidden = category !== 'all' && card.dataset.category !== category;
  });
}));

const viewer = document.querySelector('#viewer');
const caption = viewer.querySelector('#caption');
const preview = viewer.querySelector('#preview');
const controls = viewer.querySelector('#controls');
const certificates = [...document.querySelectorAll('.certificate button')];
let current = 0;

function setPreview(image) {
  preview.src = image.src;
  caption.textContent = image.alt;
}
function selectCertificate(index) {
  current = (index + certificates.length) % certificates.length;
  setPreview(certificates[current].querySelector('img'));
  controls.querySelector('span').textContent = (current + 1) + ' / ' + certificates.length;
}
controls.querySelector('button:first-child').addEventListener('click', () => selectCertificate(current - 1));
controls.querySelector('button:last-child').addEventListener('click', () => selectCertificate(current + 1));
viewer.addEventListener('keydown', event => {
  if (event.key === 'ArrowLeft') selectCertificate(current - 1);
  if (event.key === 'ArrowRight') selectCertificate(current + 1);
});

certificates.forEach((button, index) => button.addEventListener('click', () => {
  selectCertificate(index);
  viewer.showModal();
}));
viewer.querySelector('[autofocus]').addEventListener('click', () => viewer.close());
viewer.addEventListener('click', event => {
  if (event.target === viewer) viewer.close();
});
