// Home page: the lab preview, the six-week path and the practice terminal.
const showLabs=()=>{const list=document.getElementById('preview');list.replaceChildren(...['lost-flag','page-source','access-log','one-byte'].map(id=>labRow(LABS.find(lab=>lab.id===id))))};
showLabs();
addEventListener('pageshow',showLabs);

// The path works as tabs: click a week, or move with the arrow keys.
const tabs=[...document.querySelectorAll('[role=tab]')];
const pick=(tab,focus)=>{tabs.forEach(t=>{const on=t===tab;t.setAttribute('aria-selected',on);t.tabIndex=on?0:-1;document.getElementById(t.getAttribute('aria-controls')).hidden=!on});if(focus)tab.focus()};
tabs.forEach((tab,i)=>{tab.addEventListener('click',()=>pick(tab));tab.addEventListener('keydown',e=>{const to={ArrowDown:i+1,ArrowRight:i+1,ArrowUp:i-1,ArrowLeft:i-1,Home:0,End:tabs.length-1}[e.key];if(to===undefined)return;e.preventDefault();pick(tabs[(to+tabs.length)%tabs.length],true)})});
pick(tabs[0]);

// The practice terminal. Everything runs in the visitor's browser: there is no real computer behind it.
const $=i=>document.getElementById(i),out=$('out'),cmd=$('cmd'),hex='30 78 66 61 7a 7b 64 6f 74 5f 66 69 6c 65 73 5f 63 61 6e 74 5f 68 69 64 65 7d';
const plain=s=>s.split(' ').map(h=>String.fromCharCode(parseInt(h,16))).join('');
const files={'readme.txt':'I put my flag somewhere safe before lunch.\nNobody will see it if they only look at the normal files.\n  - the seal','lunch.txt':'sprat, goby, sprat, sprat, kutum','.flag.hex':hex};
let log=[],hist=[],pos=0,done=false;
const put=(t,k='')=>{log.push([t,k]);log=log.slice(-120);const e=document.createElement(k||'span');e.textContent=t+'\n';out.append(e);out.scrollTop=out.scrollHeight};
const win=()=>{done=true;$('st').textContent='Solved';Progress.solve('lost-flag');showLabs()};
const run=raw=>{const s=raw.trim();if(!s)return;put('$ '+s,'b');hist.push(s);pos=hist.length;const[c,...a]=s.split(/\s+/),n=(a.at(-1)||'').replace(/^\.\//,'');
 if(c==='help')put('ls             list files\ncat <file>     show a file\nunhex <file>   turn hexadecimal into text\nsubmit <flag>  check your flag\nclear          clean the screen');
 else if(c==='ls')put(Object.keys(files).filter(f=>f[0]!=='.'||a.some(x=>/^-\w*[aA]/.test(x))).sort().join('\n'));
 else if(c==='cat')put(n in files?files[n]:n?`cat: ${n}: no such file. Try ls.`:'cat needs a file name, for example: cat readme.txt',n in files?'':'i');
 else if(c==='unhex')n==='.flag.hex'?put(plain(hex)+'\n\nThat is a flag. Type: submit '+plain(hex)):put(n in files?`${n} is not hexadecimal.`:'unhex needs the name of a file that exists.','i');
 else if(c==='submit')a.join(' ')===plain(hex)?(put('Correct. You captured your first flag.','b'),win()):put('Not the right flag. It starts with 0xfaz{ and ends with }.','i');
 else if(c==='clear'){out.replaceChildren();log=[]}
 else if(c==='pwd')put('/home/seal');else if(c==='whoami')put('seal');else if(c==='sudo')put('Nice try. The seal is not an administrator.','i');
 else put(`${c}: unknown command. Type help.`,'i')};
$('f').addEventListener('submit',e=>{e.preventDefault();run(cmd.value);cmd.value=''});
cmd.addEventListener('keydown',e=>{if(e.key==='ArrowUp'||e.key==='ArrowDown'){e.preventDefault();pos=Math.max(0,Math.min(hist.length,pos+(e.key==='ArrowUp'?-1:1)));cmd.value=hist[pos]||''}});
document.querySelectorAll('[data-c]').forEach(b=>b.addEventListener('click',()=>run(b.dataset.c)));
if(Progress.has('lost-flag'))win();
put('Welcome to the seal’s computer. Type help to see the commands.');
run('ls');
