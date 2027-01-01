const gallery=document.querySelector('.gallery');
if(gallery){
 const cards=[...gallery.querySelectorAll('.panel')],title=document.querySelector('#project-link'),category=document.querySelector('#project-category'),toggle=document.querySelector('#auto-rotate'),reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let active=1,gesture=null,blockClick=false,playing=!reduced.matches,hover=false,hoverDir=0,visible=true,timer=0,lastWheel=0;
 const n=cards.length;
 function slotFor(i){let s=(i-active+n)%n;return s>Math.floor(n/2)?s-n:s;}
 function apply(card,slot){card.style.setProperty('--slot',slot);card.style.setProperty('--abs',Math.abs(slot));card.classList.toggle('active',slot===0);card.classList.toggle('outer',Math.abs(slot)>1);card.tabIndex=Math.abs(slot)>1?-1:0;card.setAttribute('aria-hidden',String(Math.abs(slot)>1));card.dataset.slot=String(slot);}
 function render(direction=0){
   const targets=cards.map((card,i)=>{let s=slotFor(i);if(direction>0&&n%2===0&&s===n/2)s=-s;return s;});
   if(direction){cards.forEach((card,i)=>{const prev=Number(card.dataset.slot);const next=targets[i];if(Math.abs(prev-next)>1){card.style.transition='none';apply(card,next+direction);}});void gallery.offsetWidth;}
   cards.forEach((card,i)=>{card.style.transition='';apply(card,targets[i]);});
   const card=cards[active];title.textContent=card.dataset.title;title.href=card.getAttribute('href');category.textContent=card.dataset.category;
 }
 function move(dir){active=(active+dir+n)%n;render(dir);}
 function schedule(){clearTimeout(timer);if(!playing||gesture||document.hidden||!visible|| (hover&&!hoverDir))return;timer=setTimeout(()=>{move(hover?hoverDir:1);schedule();},hover?1050:3500);}
 function manual(dir){move(dir);schedule();}
 function syncToggle(){toggle.textContent=playing?'Ⅱ':'▶';toggle.setAttribute('aria-label',playing?'Sett automatisk rotasjon på pause':'Start automatisk rotasjon');toggle.title=playing?'Sett på pause':'Start rotasjon';}
 toggle.addEventListener('click',()=>{playing=!playing;syncToggle();schedule();});
 document.querySelector('#prev').addEventListener('click',()=>manual(-1));document.querySelector('#next').addEventListener('click',()=>manual(1));
 gallery.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();manual(e.key==='ArrowRight'?1:-1);}});
 gallery.addEventListener('wheel',e=>{if(Math.abs(e.deltaX)>Math.abs(e.deltaY)||e.shiftKey){e.preventDefault();if(Date.now()-lastWheel>450){manual((e.deltaX||e.deltaY)>0?1:-1);lastWheel=Date.now();}}},{passive:false});
 gallery.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'){hover=true;hoverDir=0;schedule();}});
 gallery.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse'){hover=false;hoverDir=0;schedule();}});
 gallery.addEventListener('pointerdown',e=>{if(!e.isPrimary||e.button!==0)return;gesture={id:e.pointerId,x:e.clientX,y:e.clientY,dragging:false,lastX:e.clientX};blockClick=false;clearTimeout(timer);});
 gallery.addEventListener('pointermove',e=>{
   if(!gesture){if(e.pointerType==='mouse'&&hover){const r=gallery.getBoundingClientRect(),p=(e.clientX-r.left)/r.width,dir=p<.25?-1:p>.75?1:0;if(dir!==hoverDir){hoverDir=dir;schedule();}}return;}
   if(e.pointerId!==gesture.id)return;
   const dx=e.clientX-gesture.x,dy=e.clientY-gesture.y;
   if(!gesture.dragging&&Math.abs(dx)>20&&Math.abs(dx)>Math.abs(dy)*1.2){gesture.dragging=true;blockClick=true;gallery.classList.add('dragging');try{gallery.setPointerCapture(e.pointerId);}catch{}}
   if(gesture.dragging){const delta=e.clientX-gesture.lastX;if(Math.abs(delta)>90){move(delta<0?1:-1);gesture.lastX=e.clientX;}}
 });
 function finish(e){if(!gesture||e.pointerId!==gesture.id)return;const g=gesture;gesture=null;gallery.classList.remove('dragging');if(e.type==='pointerup'&&g.dragging){const delta=e.clientX-g.lastX;if(Math.abs(delta)>28)move(delta<0?1:-1);}if(g.dragging){blockClick=true;setTimeout(()=>{blockClick=false;},350);}schedule();}
 window.addEventListener('pointerup',finish);window.addEventListener('pointercancel',finish);
 gallery.addEventListener('click',e=>{if(blockClick){e.preventDefault();e.stopPropagation();}},true);gallery.addEventListener('dragstart',e=>e.preventDefault());
 document.addEventListener('visibilitychange',schedule);
 if('IntersectionObserver' in window)new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;schedule();},{threshold:.1}).observe(gallery);
 reduced.addEventListener?.('change',e=>{if(e.matches){playing=false;syncToggle();schedule();}});
 render();syncToggle();schedule();
}
const dialog=document.querySelector('#lightbox');
if(dialog){for(const btn of document.querySelectorAll('.zoom'))btn.addEventListener('click',()=>{const img=btn.querySelector('img'), target=dialog.querySelector('img');target.src=img.src;target.alt=img.alt;dialog.showModal();});dialog.querySelector('button').addEventListener('click',()=>dialog.close());dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close();});}
const copy=document.querySelector('#copy-email');if(copy)copy.addEventListener('click',async()=>{try{await navigator.clipboard.writeText(copy.dataset.email);copy.textContent='E-postadresse kopiert';}catch{copy.textContent='Kunne ikke kopiere – bruk e-postlenken';}});
const photos=document.querySelector('#photo-mode'),types=document.querySelector('#type-mode');
if(photos&&types){function setMode(isPhoto){document.body.classList.toggle('photo-view',isPhoto);photos.setAttribute('aria-pressed',String(isPhoto));types.setAttribute('aria-pressed',String(!isPhoto));}photos.addEventListener('click',()=>setMode(true));types.addEventListener('click',()=>setMode(false));}
if(document.body.classList.contains('editorial-page') && 'IntersectionObserver' in window){const observer=new IntersectionObserver(entries=>{for(const entry of entries)if(entry.isIntersecting){entry.target.classList.add('in-view');observer.unobserve(entry.target);}},{threshold:.12});document.querySelectorAll('.editorial-page .reveal').forEach(section=>observer.observe(section));}
