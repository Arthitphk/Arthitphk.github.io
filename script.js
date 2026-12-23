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

const viewer = document.querySelector('#viewer');
const caption = viewer.querySelector('#caption');
const preview = viewer.querySelector('#preview');
const controls = viewer.querySelector('#controls');
const gameImage = document.querySelector('#view-game img');
const thumbnails = [...document.querySelectorAll('.thumbs button')];
let current = 0;

function selectImage(index) {
  current = (index + thumbnails.length) % thumbnails.length;
  thumbnails.forEach((button, i) => button.setAttribute('aria-pressed', String(i === current)));
  const image = thumbnails[current].querySelector('img');
  gameImage.src = image.src;
  gameImage.alt = image.alt;
  if (viewer.open) {
    preview.src = image.src;
    caption.textContent = image.alt;
  }
  controls.querySelector('span').textContent = (current + 1) + ' / ' + thumbnails.length;
}
thumbnails.forEach((button, index) => button.addEventListener('click', () => selectImage(index)));
controls.querySelector('button:first-child').addEventListener('click', () => selectImage(current - 1));
controls.querySelector('button:last-child').addEventListener('click', () => selectImage(current + 1));
viewer.addEventListener('keydown', event => {
  if (controls.hidden) return;
  if (event.key === 'ArrowLeft') selectImage(current - 1);
  if (event.key === 'ArrowRight') selectImage(current + 1);
});

function showImage(image) {
  controls.hidden = image !== gameImage;
  preview.src = image.src;
  caption.textContent = image.alt;
  viewer.showModal();
}
document.querySelector('#view-game').addEventListener('click', () => {
  showImage(gameImage);
  selectImage(current);
});
document.querySelector('#zoom-studio').addEventListener('click', () => showImage(document.querySelector('.terminal img')));
viewer.querySelector('[autofocus]').addEventListener('click', () => viewer.close());
viewer.addEventListener('click', event => {
  if (event.target === viewer) viewer.close();
});
