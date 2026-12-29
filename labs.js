// The labs page: progress, filters, the lab window and flag checking.
const el = id => document.getElementById(id);
const dialog = el('lab');
let current = null;

function showProgress() {
  const points = Progress.points();
  const solved = LABS.filter(lab => Progress.has(lab.id)).length;
  const rank = RANKS.filter(([need]) => points >= need).at(-1);
  const next = RANKS.find(([need]) => need > points);
  el('rank').textContent = rank[1];
  el('points').textContent = points;
  el('solved').textContent = `${solved} of ${LABS.length}`;
  el('bar').max = next ? next[0] : points;
  el('bar').value = points;
  el('next').textContent = next ? `${next[0] - points} points to ${next[1]}` : 'You solved every lab.';
  el('reset').hidden = solved === 0;
}

function showList() {
  const category = document.querySelector('[data-category][aria-pressed=true]').dataset.category;
  const level = el('level').value, state = el('state').value;
  const text = el('search').value.trim().toLowerCase();
  const found = LABS.filter(lab =>
    (!category || lab.category === category) &&
    (!level || lab.level === Number(level)) &&
    (!state || (state === 'solved') === Progress.has(lab.id)) &&
    `${lab.name} ${lab.summary} ${lab.category}`.toLowerCase().includes(text));
  el('list').replaceChildren(...found.map(labRow));
  el('count').textContent = `${found.length} ${found.length === 1 ? 'lab' : 'labs'}`;
  el('empty').hidden = found.length > 0;
}

function clearFilters() {
  el('filters').reset();
  document.querySelectorAll('[data-category]').forEach(b => b.setAttribute('aria-pressed', b.dataset.category === ''));
  showList();
}

function openLab(lab) {
  current = lab;
  el('lab-title').textContent = lab.name;
  el('lab-meta').textContent = `${lab.category}, ${LEVELS[lab.level].toLowerCase()}, ${lab.points} points`;
  el('lab-story').textContent = lab.story;
  el('lab-material').hidden = !lab.material;
  el('lab-material').textContent = lab.material || '';
  el('lab-links').replaceChildren(...(lab.links || []).map(link => {
    const a = document.createElement('a');
    a.className = 'btn';
    a.href = link.href;
    a.textContent = link.text;
    if (link.newTab) { a.target = '_blank'; a.rel = 'noopener'; }
    if (link.download) a.download = '';
    return a;
  }));
  el('lab-hints').replaceChildren(...lab.hints.map((hint, i) => {
    const details = document.createElement('details'), summary = document.createElement('summary'), p = document.createElement('p');
    summary.textContent = `Hint ${i + 1}`;
    p.textContent = hint;
    details.append(summary, p);
    return details;
  }));
  el('flag').value = '';
  const solved = Progress.has(lab.id);
  say(solved ? 'You have solved this lab.' : '', solved ? 'good' : '');
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
}

function say(text, kind) {
  el('result').textContent = text;
  el('result').className = kind;
}

async function sha256(text) {
  const data = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(data)].map(b => b.toString(16).padStart(2, '0')).join('');
}

// The address decides which lab is open, so every lab has its own link and Back closes it.
function followAddress() {
  const lab = LABS.find(item => item.id === location.hash.slice(1));
  if (lab) openLab(lab);
  else if (dialog.open) dialog.close();
}

el('submit').addEventListener('submit', async e => {
  e.preventDefault();
  const lab = current, flag = el('flag').value.trim();
  if (!flag) return say('Enter the flag first. It looks like 0xfaz{...}', 'bad');
  if (!/^0xfaz\{.+\}$/.test(flag)) return say('A flag starts with 0xfaz{ and ends with }', 'bad');
  if (!globalThis.crypto?.subtle) return say('This browser can only check flags over a secure address (https).', 'bad');
  const correct = await sha256(flag) === lab.hash;
  if (lab !== current) return;
  if (!correct) return say('Not the right flag. Check for missing characters or try a hint.', 'bad');
  const first = !Progress.has(lab.id);
  Progress.solve(lab.id);
  say(first ? `Correct. You earned ${lab.points} points.` : 'Correct. You had already solved this lab.', 'good');
  showProgress();
  showList();
});

el('close').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', e => { if (e.target === dialog) dialog.close(); });
dialog.addEventListener('close', () => {
  const id = current?.id;
  if (location.hash) history.replaceState(null, '', location.pathname + location.search);
  document.querySelector(`#list a[href$="#${id}"]`)?.focus();
});
document.querySelectorAll('[data-category]').forEach(button => button.addEventListener('click', () => {
  document.querySelectorAll('[data-category]').forEach(b => b.setAttribute('aria-pressed', b === button));
  showList();
}));
el('filters').addEventListener('input', showList);
el('filters').addEventListener('submit', e => e.preventDefault());
el('clear').addEventListener('click', clearFilters);
el('reset').addEventListener('click', () => {
  if (!confirm('Erase your solved labs and points in this browser?')) return;
  Progress.reset();
  showProgress();
  showList();
});
addEventListener('hashchange', followAddress);
addEventListener('pageshow', () => { showProgress(); showList(); });
showProgress();
showList();
followAddress();
