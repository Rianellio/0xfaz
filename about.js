// The structure section: shows all roles, or one group.
const groupButtons = [...document.querySelectorAll('[data-group]')];
groupButtons.forEach(button => button.addEventListener('click', () => {
  groupButtons.forEach(b => b.setAttribute('aria-pressed', b === button));
  const wanted = button.dataset.group;
  document.querySelectorAll('.branch').forEach(branch => { branch.hidden = Boolean(wanted) && branch.id !== wanted; });
}));
