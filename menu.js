// Opens and closes the menu on small screens.
const menuButton = document.getElementById('menu');
const menuLinks = document.getElementById('links');
const setMenu = open => {
  menuButton.setAttribute('aria-expanded', open);
  menuLinks.classList.toggle('open', open);
};
menuButton.addEventListener('click', () => setMenu(menuButton.getAttribute('aria-expanded') !== 'true'));
menuLinks.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && menuLinks.classList.contains('open')) { setMenu(false); menuButton.focus(); }
});
