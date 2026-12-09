{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const ACCOUNT={user:'username',pass:'airmuse'};
const ALBUMS=[['rhythm','Rhythm','assets/album-rhythm.png'],['daisy','Daisy','assets/album-daisy.png'],['lifestream','Lifestream','assets/album-lifestream.png'],['face','Silhouette','assets/album-silhouette.png'],['aqua','Aqua','assets/album-aqua.png'],['beatopia','Beatopia','assets/album-beatopia.png'],['portrait','Ego Death at a Bachelorette Party','assets/album-ego-death.jpg'],['clancy','Clancy','assets/album-clancy.jpg']].map(([id,name,src])=>({id,name,src}));
// two albums per shelf, top-left shelf first
const SLOTS=[[107,279],[404,279],[815,279],[1112,279],[107,605],[404,605],[815,605],[1112,605]];
let owned=[],picked=new Set(),signedIn=false,toastT;

const fit=()=>{const s=Math.min(innerWidth/1441,innerHeight/1022),st=$('#stage').style;st.transform=`scale(${s})`;st.left=Math.max(0,(innerWidth-1441*s)/2)+'px';st.top=Math.max(0,(innerHeight-1022*s)/2)+'px'};
addEventListener('resize',fit);fit();

const SCREENS=['login','signup','forgot','verify','home','library','journal','book','profile'],AUTH=SCREENS.slice(0,4);
function go(id){
  if(!AUTH.includes(id)&&!signedIn)id='login';
  for(const s of SCREENS)$('#'+s).hidden=s!==id;
  const au=AUTH.includes(id);
  $('#authbg').hidden=!au;$('#nav').hidden=au;
  $('#panel').classList.toggle('tan',id==='journal'||id==='book');
  const dim=id==='forgot'||id==='verify';$('#bgcd').style.opacity=dim?.3:.5;$('#bgph').style.opacity=dim?.4:.5;
  closePicker();hideToast();
  if(au){$$('.err').forEach(e=>e.textContent='');$$('form.screen').forEach(f=>f.reset());$(`#${id} input`)?.focus()}
  if(id==='book')$('#compose').hidden=true;
  if(id==='library'||id==='profile')render();
}
$$('[data-go]').forEach(b=>b.addEventListener('click',()=>go(b.dataset.go)));

// log in and sign up: one set account
function auth(form,u,p,msg){
  $(form).addEventListener('submit',e=>{e.preventDefault();
    const U=$(u).value.trim(),P=$(p).value,er=$(form+' .err');
    if(!U||!P){er.textContent='Please enter a username and a password.';(U?$(p):$(u)).focus();return}
    if(U.toLowerCase()!==ACCOUNT.user||P!==ACCOUNT.pass){er.textContent=msg;$(p).select();return}
    signedIn=true;go('home')});
  $(form).addEventListener('input',()=>$(form+' .err').textContent='');
}
auth('#login','#lu','#lp','Incorrect username or password. Try again.');
auth('#signup','#su','#sp','In this prototype, use: username / airmuse');

// forgot password
$('#codes').innerHTML=[481,600,718,837].map((x,i)=>`<input class="a code" style="left:${x-20}px" inputmode="numeric" maxlength="1" autocomplete="off" aria-label="Digit ${i+1}">`).join('');
const codes=$$('.code');
$('#forgot').addEventListener('submit',e=>{e.preventDefault();const v=$('#fe').value.trim();
  if(!/^\S+@\S+\.\S+$/.test(v)){$('#forgot .err').textContent='Please enter a valid email.';return}
  go('verify');$('#sentto').textContent='Please enter the 4 digit code sent to '+(v.length>16?'your email':v)});
$('#fe').addEventListener('input',()=>$('#forgot .err').textContent='');
codes.forEach((c,i)=>{c.addEventListener('input',()=>{c.value=c.value.replace(/\D/g,'');if(c.value)codes[i+1]?.focus()});
  c.addEventListener('keydown',e=>{if(e.key==='Backspace'&&!c.value)codes[i-1]?.focus()});
  c.addEventListener('paste',e=>{e.preventDefault();const d=e.clipboardData.getData('text').replace(/\D/g,'').slice(0,4);[...d].forEach((n,k)=>codes[k].value=n);codes[Math.max(0,Math.min(3,d.length-1))].focus()})});
$('#resend').addEventListener('click',()=>{codes.forEach(c=>c.value='');codes[0].focus();toast('Code resent')});
$('#verify').addEventListener('submit',e=>{e.preventDefault();const gap=codes.find(c=>!c.value);if(gap){gap.focus();toast('Please enter all 4 digits');return}go('login');toast('Email verified. Please log in.')});

// collection
const tile=(a,x,y,s)=>`<div class="alb" style="left:${x}px;top:${y}px;width:${s}px;height:${s}px"><img src="${a.src}" alt="${a.name}"><button class="bv sq x" data-rm="${a.id}" aria-label="Remove ${a.name}" title="Remove ${a.name}"></button></div>`;
function render(){
  const list=owned.map(id=>ALBUMS.find(a=>a.id===id));
  $('#shelves').innerHTML=list.map((a,i)=>tile(a,...SLOTS[i],197)).join('');
  $('#coll').style.height=list.length>6?'540px':'367px';
  $('#coll').innerHTML=list.length?list.map((a,i)=>tile(a,16+i%3*179,16+(i/3|0)*173,155)).join(''):'<p class="empty" style="margin:110px 40px 0;color:var(--ink)">No albums yet.<br>Add some from your library.</p>';
}
for(const box of ['#shelves','#coll'])$(box).addEventListener('click',e=>{
  const b=e.target.closest('[data-rm]');if(!b)return;
  const id=b.dataset.rm,at=owned.indexOf(id),name=ALBUMS.find(a=>a.id===id).name;
  owned.splice(at,1);render();
  toast('Removed '+name,()=>{if(!owned.includes(id)){owned.splice(at,0,id);render()}});
});

// album picker
function cards(){
  $('#field').innerHTML=ALBUMS.map(a=>{const has=owned.includes(a.id);return `<button class="card" data-id="${a.id}" aria-label="${a.name}" ${has?'disabled':'aria-pressed="false"'}><img src="${a.src}" alt="">${has?'<span>In your library</span>':''}</button>`}).join('');
  tally();
}
function tally(){const n=picked.size;$('#add').disabled=!n;$('#add').textContent=n?`Add ${n} album${n>1?'s':''}`:'Add albums';
  $('#count').textContent=owned.length===ALBUMS.length?'You have every album!':n?n+' selected':'Pick your albums'}
function closePicker(){$('#picker').hidden=true}
$('#plus').addEventListener('click',()=>{if(!$('#picker').hidden)return closePicker();hideToast();picked.clear();cards();$('#picker').hidden=false;$('#field').scrollTop=0;chev()});
$('#closePick').addEventListener('click',closePicker);
addEventListener('keydown',e=>{if(e.key==='Escape')closePicker()});
$('#field').addEventListener('click',e=>{const c=e.target.closest('.card');if(!c||c.disabled)return;
  const on=!picked.has(c.dataset.id);picked[on?'add':'delete'](c.dataset.id);c.setAttribute('aria-pressed',on);tally()});
$('#add').addEventListener('click',()=>{const n=picked.size;owned.push(...picked);picked.clear();closePicker();render();toast(`Added ${n} album${n>1?'s':''}`)});
const atEnd=()=>{const f=$('#field');return f.scrollTop+f.clientHeight>=f.scrollHeight-8};
function chev(){$('#chev').classList.toggle('up',atEnd())}
$('#field').addEventListener('scroll',chev);
$('#chev').addEventListener('click',()=>{const f=$('#field');f.scrollTo({top:atEnd()?0:f.scrollTop+325,behavior:'smooth'})});

// journal
$('#openJ').addEventListener('click',()=>go('book'));
$('#newE').addEventListener('click',()=>{$('#compose').hidden=false;$('#thoughts').focus()});
$('#thoughts').addEventListener('input',()=>$('#post').disabled=!$('#thoughts').value.trim());
$('#compose').addEventListener('submit',e=>{e.preventDefault();const t=$('#thoughts').value.trim();if(!t)return;
  spreads[cur].push(t);paint(cur);$('#entries').scrollTop=1e6;
  $('#thoughts').value='';$('#post').disabled=true;$('#compose').hidden=true});

// journal pages: ten two-page spreads, each keeping its own entries
const spreads=Array.from({length:10},()=>[]);let cur=0,turning=false;
const fill=(el,i)=>el.replaceChildren(...(spreads[i]||[]).map((t,n)=>{const p=document.createElement('div');p.className='entry';p.textContent=t;
  const x=document.createElement('button');x.className='bv sq x';x.dataset.del=n;x.title='Delete entry';x.setAttribute('aria-label','Delete entry');p.append(x);return p}));
function paint(i){fill($('#entries'),i);$('#pl').textContent=i<0?'':i*2+1;$('#pr').textContent=i<0?'':i*2+2;$('#next').hidden=i>=spreads.length-1}
$('#entries').addEventListener('click',e=>{
  const b=e.target.closest('[data-del]');if(!b||turning)return;
  const page=cur,at=+b.dataset.del,[text]=spreads[page].splice(at,1),top=$('#entries').scrollTop;
  paint(page);$('#entries').scrollTop=top;
  toast('Entry deleted',()=>{spreads[page].splice(at,0,text);if(cur===page&&!turning)paint(page)});
});
async function turn(dir){
  const to=cur+dir;if(turning||to>=spreads.length)return;
  if(to<0){sound('error');return} // already on the first page
  turning=true;sound('page');$('#compose').hidden=true;
  // the leaf's back shows the left-hand page it is landing on (forward) or lifting from (backward)
  const shown=dir>0?to:cur,top=$('#entries').scrollTop;
  fill($('#leaf .ents'),shown);$('#leaf .pn').textContent=shown*2+1;
  $('#leaf .face').replaceChildren($('#newE').cloneNode());$('#leaf .face button').removeAttribute('id');Object.assign($('#leaf .face button').style,{left:'409px',top:'47px'});
  $('#flip').hidden=false;if(dir<0)$('#leaf .ents').scrollTop=top;
  if(dir<0){const r=$('#pr').textContent;paint(to);$('#pr').textContent=r}else $('#pr').textContent=to*2+2;
  const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
  try{await $('#leaf').animate([{transform:`rotateY(${dir>0?0:-180}deg)`},{transform:`rotateY(${dir>0?-180:0}deg)`}],{duration:calm?0:1300,easing:'cubic-bezier(.45,.05,.35,1)',fill:'both'}).finished}catch{}
  cur=to;paint(cur);$('#flip').hidden=true;$('#leaf').getAnimations().forEach(a=>a.cancel());turning=false;
}
$('#prev').addEventListener('click',()=>turn(-1));$('#next').addEventListener('click',()=>turn(1));
for(const [f,x] of [['.face:not(.bk)',-560],['.face.bk',-58]])$('#leaf '+f).style.background=`url(${$('#bookimg').src}) ${x}px -38px no-repeat`;
paint(0);

// sounds: a click on every control, plus the page turn. "at" skips the silence at the start of each file
const SND={click:{src:'assets/sound-click.mp3',at:.06},page:{src:'assets/sound-page-turn.mp3',at:.05},error:{src:'assets/sound-error.mp3',at:.07}};let ac;
function audio(){if(ac)return;try{ac=new(window.AudioContext||window.webkitAudioContext)();
  for(const s of Object.values(SND)){s.ready=fetch(s.src).then(r=>r.arrayBuffer()).then(b=>ac.decodeAudioData(b)),s.ready.catch(()=>{})}}catch{ac=null}}
async function sound(n){audio();if(!ac)return;try{if(ac.state!=='running')ac.resume();const s=SND[n],b=await s.ready,o=ac.createBufferSource();o.buffer=b;o.connect(ac.destination);o.start(0,s.at);s.count=(s.count||0)+1;document.body.dataset[n]=s.count}catch{const p=new Audio(SND[n].src);p.currentTime=SND[n].at;p.play().catch(()=>{})}}
addEventListener('pointerdown',audio,{capture:true});
document.addEventListener('click',e=>{if(e.target.closest('button,input,textarea')&&!e.target.closest(':disabled')&&!(cur===0&&!turning&&e.target.closest('#prev')))sound('click')},true);

function toast(msg,undo){const t=$('#toast');clearTimeout(toastT);t.firstElementChild.textContent=msg;const b=t.lastElementChild;b.hidden=!undo;b.onclick=()=>{undo();hideToast()};t.hidden=false;toastT=setTimeout(hideToast,undo?6000:2500)}
function hideToast(){clearTimeout(toastT);$('#toast').hidden=true}

// loading screen, then login (on first load and after logging out)
function start(){signedIn=false;const l=$('#loading');l.classList.remove('out');l.hidden=false;go('login');
  setTimeout(()=>{l.classList.add('out');setTimeout(()=>{l.hidden=true},800)},1600)}
$('#logout').addEventListener('click',start);
start();
}
