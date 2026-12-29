// The list of labs and the visitor's progress. Used by index.html and labs.html.
// Flags are stored as SHA-256 hashes (one-way fingerprints), so they can't simply be read here.
// This is fine for practice. A real competition needs a server.
const LABS = [
  {
    id: 'lost-flag', name: 'The seal lost a flag', category: 'Linux', level: 1, points: 10,
    summary: 'Find a hidden file with a few terminal commands.',
    story: 'The seal put a flag somewhere safe and forgot where. Open the terminal on the home page and look around. Your progress is saved when you submit the flag there, or here.',
    links: [{ text: 'Open the terminal', href: 'index.html#play' }],
    hints: ['Type ls to list files, and cat with a file name to read one.', 'Names that start with a dot are hidden. ls -a shows them.'],
    hash: '45b53f0aef4ad7ca94b893cf6b330cce93101e794916a983a91566cd0da5eb1a'
  },
  {
    id: 'page-source', name: 'Closed for lunch', category: 'Web', level: 1, points: 10,
    summary: 'A café page says less than it knows.',
    story: 'The seal café is closed and its page is almost empty. The person who built it left a note for a colleague and forgot to remove it.',
    links: [{ text: 'Open the café page', href: 'practice/cafe.html', newTab: true }],
    hints: ['The browser receives more than it draws. Every page has source code.', 'Press Ctrl+U on the café page, or Cmd+Option+U on a Mac. On a phone, use a computer for this one.'],
    hash: '27388e469f07285333a43a7e5fbd55842136152421698aab1558f41987b56c36'
  },
  {
    id: 'old-cipher', name: 'Letters that moved', category: 'Cryptography', level: 1, points: 10,
    summary: 'Every letter took the same number of steps.',
    story: 'This note was found under a plate. Each letter was moved forward through the alphabet by the same number of steps. Digits and symbols didn’t move.',
    material: '0emhg{jvbua_av_adluaf_mpcl}',
    hints: ['Every flag starts with 0xfaz. Compare that with the start of the note.', 'There are only 25 possible shifts, so you can try them all. Search for “Caesar cipher”.'],
    hash: '96fa4191058a7f7b4f5c892884782b8e2700be0aa02485d6e6b842512207f17f'
  },
  {
    id: 'photo', name: 'More than a photo', category: 'Forensics', level: 1, points: 15,
    summary: 'A picture file carries words you can’t see.',
    story: 'The seal sent a portrait. Nothing in the picture looks strange, but an image file can hold text as well as pixels.',
    links: [{ text: 'Download the portrait', href: 'practice/portrait.png', download: true }],
    hints: ['Text stored beside the pixels is called metadata.', 'Use a metadata viewer such as exiftool, or open the file in a text editor and read near the beginning.'],
    hash: '4f37156b36e70c11bd6ec3c6b69e6a9350ac857d9d9cab5cab1076deec824767'
  },
  {
    id: 'front-door', name: 'The door checks itself', category: 'Web', level: 2, points: 20,
    summary: 'A login page keeps its password too close.',
    story: 'This staff door asks for a password. The check runs in your browser, not on a server. What does that mean for the password?',
    links: [{ text: 'Open the staff door', href: 'practice/door.html', newTab: true }],
    hints: ['If your browser checks the password, your browser must know it.', 'Read the script in the page source. The password is built from pieces.'],
    hash: '8aa097295f2b04e1bb42ce1f2bb880880dbad5e98de5d8cbc0177f4d20f32c35'
  },
  {
    id: 'access-log', name: 'Who got in?', category: 'Forensics', level: 2, points: 20,
    summary: 'Read a server log and name the intruder.',
    story: 'Someone guessed passwords on a practice server until one worked. Find the IP address, the number that identifies a computer on a network, of the visitor who got in by guessing. The flag is 0xfaz{address}, for example 0xfaz{192.0.2.1}.',
    links: [{ text: 'Open the log', href: 'practice/access-log.txt', newTab: true }],
    hints: ['In a web log, 401 means the login was refused and 302 here means it worked.', 'Several visitors logged in, and more than one failed first. Only one failed many times and then succeeded.'],
    hash: 'ef20c2a6d47c8c8e896767da5a875a15ba10af2f2b12a3a9d5579924af896a51'
  },
  {
    id: 'guest-list', name: 'Not on the guest list', category: 'Web', level: 2, points: 25,
    summary: 'The page believes whatever your browser says.',
    story: 'The kitchen is for the chef only. The page remembers who you are by saving a small note in your browser. You control your browser.',
    links: [{ text: 'Open the kitchen', href: 'practice/kitchen.html', newTab: true }],
    hints: ['Press F12 to open the developer tools and look for local storage, under Application or Storage.', 'Change the value of cafe-role, then reload the page.'],
    hash: '94b22be97457f98d050a44275ccda42a0d2cdd45f4e4618636cf843fad1954e9'
  },
  {
    id: 'one-byte', name: 'One small key', category: 'Cryptography', level: 3, points: 35,
    summary: 'Break an XOR cipher that reuses a single byte.',
    story: 'Each character was combined with the same secret byte using XOR, an operation that undoes itself when you repeat it. The result is written in hexadecimal.',
    material: '6a 22 3c 3b 20 21 35 34 3f 05 38 23 2e 3f 05 33 29 05 34 35 2e 05 3f 34 35 2f 3d 32 27',
    hints: ['You already know how the message starts: 0xfaz{', 'XOR the first byte with the code of the character 0, which is 30 in hexadecimal. The answer is the key.'],
    hash: 'e1a7b88bf8e2c9116ff7ca6d55827dfcae511b34d7882d5b7ffd3fb5a1071879'
  },
  {
    id: 'backwards', name: 'Run it backwards', category: 'Reverse engineering', level: 3, points: 40,
    summary: 'You have the check but not the answer.',
    story: 'This function returns true for one input only. Work out what it is.',
    material: 'function check(text) {\n  const target = [\n    125, 116, 102, 117, 101, 124, 113, 106,\n    105, 107, 105, 127, 117, 108, 114, 112,\n    117, 131, 141, 141, 117, 123, 142, 71\n  ];\n  const result = [...text]\n    .reverse()\n    .map((char, i) => char.charCodeAt(0) + i);\n  return result.join() === target.join();\n}',
    hints: ['Undo the steps in the opposite order. What was done last?', 'Subtract each position from its number, turn the numbers into characters, then reverse the text.'],
    hash: '51da19caf27f2099193ea8ac85b3620d595a59d5223c8b5828136fc886ef3a2e'
  }
];

const LEVELS = { 1: 'Easy', 2: 'Medium', 3: 'Hard' };
const RANKS = [[0, 'Pup'], [30, 'Swimmer'], [80, 'Diver'], [140, 'Navigator'], [LABS.reduce((sum, lab) => sum + lab.points, 0), 'Caspian legend']];

const Progress = {
  key: '0xfaz-solved',
  memory: [],
  // Private windows can block storage. Then progress lasts until the page is closed.
  all() {
    try {
      const saved = JSON.parse(localStorage.getItem(this.key) || '[]');
      return Array.isArray(saved) ? [...new Set([...saved, ...this.memory])] : this.memory;
    } catch { return this.memory; }
  },
  has(id) { return this.all().includes(id); },
  solve(id) {
    this.memory = [...new Set([...this.all(), id])];
    try { localStorage.setItem(this.key, JSON.stringify(this.memory)); } catch { /* kept in memory */ }
  },
  reset() {
    this.memory = [];
    try { localStorage.removeItem(this.key); } catch { /* nothing saved */ }
  },
  points() { return LABS.filter(lab => this.has(lab.id)).reduce((sum, lab) => sum + lab.points, 0); }
};

// One line of the lab list. The link opens the lab on labs.html.
function labRow(lab) {
  const solved = Progress.has(lab.id);
  const li = document.createElement('li');
  li.innerHTML = `<a class="lab${solved ? ' solved' : ''}" href="labs.html#${lab.id}">
    <span class="lab-name"><b>${lab.name}</b><span>${lab.summary}</span></span>
    <span class="lab-cat">${lab.category}</span>
    <span class="lab-level"><span class="meter" data-level="${lab.level}" aria-hidden="true"><i></i><i></i><i></i></span>${LEVELS[lab.level]}</span>
    <span class="lab-points">${lab.points} pts</span>
    <span class="lab-state">${solved ? 'Solved' : 'Open'}</span></a>`;
  return li;
}
