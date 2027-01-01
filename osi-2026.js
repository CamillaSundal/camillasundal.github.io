const track=document.querySelector('.osi-posts');
if(track){
 const prev=document.querySelector('[data-osi-prev]'),next=document.querySelector('[data-osi-next]');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 function update(){prev.disabled=track.scrollLeft<5;next.disabled=track.scrollLeft+track.clientWidth>=track.scrollWidth-5;}
 function go(dir){const card=track.querySelector('.osi-post');const gap=parseFloat(getComputedStyle(track).gap)||0;track.scrollBy({left:dir*(card.getBoundingClientRect().width+gap),behavior:reduced?'instant':'smooth'});}
 prev.addEventListener('click',()=>go(-1));next.addEventListener('click',()=>go(1));track.addEventListener('scroll',update,{passive:true});addEventListener('resize',update);update();
 const n=document.querySelector('[data-count]');
 if(n&&!reduced&&'IntersectionObserver'in window){const value=Number(n.dataset.count),fmt=new Intl.NumberFormat('nb-NO');new IntersectionObserver((entries,obs)=>{if(entries[0].isIntersecting){obs.disconnect();let start;function tick(t){start??=t;const p=Math.min(1,(t-start)/950);n.textContent=fmt.format(Math.round(value*(1-Math.pow(1-p,3))));if(p<1)requestAnimationFrame(tick);}requestAnimationFrame(tick);}},{threshold:.5}).observe(n);}
}

const stories=document.querySelector('.osi-story-track');
if(stories){
 const videos=[...stories.querySelectorAll('video')];
 const motion=document.querySelector('[data-story-motion]');
 const before=document.querySelector('[data-story-prev]'),after=document.querySelector('[data-story-next]');
 const preference=matchMedia('(prefers-reduced-motion: reduce)');
 let enabled=!preference.matches;
 const visible=new Set();
 function updateMotion(){motion.textContent=enabled?'Sett videoer på pause':'Spill av videoer';videos.forEach(video=>{if(enabled&&visible.has(video)&&!document.hidden){video.play().catch(()=>{});}else{video.pause();}});}
 motion.hidden=false;
 motion.addEventListener('click',()=>{enabled=!enabled;updateMotion();});
 preference.addEventListener('change',()=>{enabled=!preference.matches;updateMotion();});
 document.addEventListener('visibilitychange',updateMotion);
 if('IntersectionObserver' in window){const observer=new IntersectionObserver(entries=>{entries.forEach(entry=>{if(entry.isIntersecting)visible.add(entry.target);else visible.delete(entry.target);});updateMotion();},{threshold:.35});videos.forEach(video=>observer.observe(video));}else{videos.forEach(video=>visible.add(video));updateMotion();}
 function updateArrows(){before.disabled=stories.scrollLeft<5;after.disabled=stories.scrollLeft+stories.clientWidth>=stories.scrollWidth-5;}
 function shift(direction){const item=stories.querySelector('.osi-story');stories.scrollBy({left:direction*(item.getBoundingClientRect().width+(parseFloat(getComputedStyle(stories).gap)||0)),behavior:preference.matches?'instant':'smooth'});}
 before.addEventListener('click',()=>shift(-1));after.addEventListener('click',()=>shift(1));stories.addEventListener('scroll',updateArrows,{passive:true});addEventListener('resize',updateArrows);updateArrows();updateMotion();
}
