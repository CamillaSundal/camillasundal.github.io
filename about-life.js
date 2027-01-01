const gallery=document.getElementById('life-gallery'),toggle=document.getElementById('motion-toggle');
if(gallery&&toggle){
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let paused=reduced.matches;
 const update=()=>{gallery.classList.toggle('is-paused',paused);toggle.setAttribute('aria-pressed',String(paused));toggle.textContent=paused?'Start bilder':'Sett bilder på pause';};
 toggle.hidden=false;update();
 toggle.addEventListener('click',()=>{if(reduced.matches&&paused){gallery.querySelectorAll('.life-reel').forEach(r=>{r.style.animation='life-loop 46s linear infinite';});gallery.querySelector('.strip-2 .life-reel').style.animationDirection='reverse';}paused=!paused;update();});
 reduced.addEventListener('change',e=>{if(e.matches){paused=true;update();}});
}
