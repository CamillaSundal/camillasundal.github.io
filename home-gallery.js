(() => {
  'use strict';
  const strip = document.querySelector('.strip');
  const track = strip?.querySelector('.strip-track');
  if (!strip || !track) return;
  const originals = Array.from(track.children);
  if (originals.length < 2) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  // Three identical sets create an endless horizontal strip. Rebase only
  // inside duplicated content, so the visible project positions never jump.
  for (const side of ['before','after']) {
    const fragment = document.createDocumentFragment();
    for (const original of originals) {
      const copy = original.cloneNode(true);
      copy.tabIndex = -1;
      copy.setAttribute('aria-hidden','true');
      fragment.append(copy);
    }
    if (side === 'before') track.prepend(fragment);
    else track.append(fragment);
  }
  let cycle = 0, step = 0, raf = 0, mode = '', velocity = 0, time = 0;
  let drag = null, suppress = false;
  let pending = false;
  function measure() {
    const old = cycle;
    const offset = old ? ((strip.scrollLeft - old) % old + old) % old : 0;
    const a = originals[0], b = originals[1];
    step = b.offsetLeft - a.offsetLeft;
    cycle = step * originals.length;
    if (cycle) strip.scrollLeft = cycle + (old ? offset/old*cycle : 0);
  }
  function wrap() {
    if (!cycle || pending) return;
    pending = true;
    const pos = strip.scrollLeft;
    if (pos < cycle * .5) strip.scrollLeft = pos + cycle;
    else if (pos > cycle * 1.5) strip.scrollLeft = pos - cycle;
    pending = false;
  }
  function stop() {
    cancelAnimationFrame(raf); raf = 0; mode = ''; velocity = 0; time = 0;
  }
  function hoverFrame(now) {
    if (mode !== 'hover' || !velocity || drag) { stop(); return; }
    if (time) strip.scrollLeft += velocity * Math.min(32,now-time)/16;
    time = now; wrap(); raf = requestAnimationFrame(hoverFrame);
  }
  function edge(e) {
    if (e.pointerType !== 'mouse' || drag || reduce.matches || mode === 'button') return;
    const rect = strip.getBoundingClientRect(), ratio = (e.clientX - rect.left)/rect.width;
    const strength = ratio < .16 ? -(1 - ratio/.16) : ratio > .84 ? (ratio-.84)/.16 : 0;
    if (!strength) { if (mode === 'hover') stop(); return; }
    velocity = 1.8 + 4.7 * Math.abs(strength); velocity *= Math.sign(strength);
    if (mode !== 'hover') { stop(); mode = 'hover'; velocity = Math.sign(strength)*(1.8+4.7*Math.abs(strength)); raf = requestAnimationFrame(hoverFrame); }
  }
  function nudge(dir) {
    stop(); if (!step) return;
    if (reduce.matches) { strip.scrollLeft += dir*step; wrap(); return; }
    mode = 'button';
    let prior = 0, start;
    function animate(now) {
      if (mode !== 'button') return;
      if (start === undefined) start = now;
      const x = Math.min(1,(now-start)/400);
      const progress = (1-Math.pow(1-x,3))*step*dir;
      strip.scrollLeft += progress-prior; prior=progress; wrap();
      if(x<1) raf=requestAnimationFrame(animate); else stop();
    }
    raf=requestAnimationFrame(animate);
  }
  strip.addEventListener('scroll',wrap,{passive:true});
  strip.addEventListener('pointermove',edge);
  strip.addEventListener('pointerleave',()=>{if(mode==='hover')stop();});
  strip.addEventListener('pointerdown',e=>{
    stop(); if(e.pointerType!=='mouse'||e.button!==0) return;
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,last:e.clientX,started:false};
    suppress=false;
  });
  strip.addEventListener('pointermove',e=>{
    if(!drag||drag.id!==e.pointerId) return;
    const dx=e.clientX-drag.x;
    if(!drag.started&&Math.abs(dx)>8&&Math.abs(dx)>Math.abs(e.clientY-drag.y)){
      drag.started=true;suppress=true;strip.classList.add('is-dragging');
      try{strip.setPointerCapture(e.pointerId);}catch{}
    }
    if(drag.started){strip.scrollLeft-=e.clientX-drag.last;wrap();e.preventDefault();}
    drag.last=e.clientX;
  });
  function finish(e){
    if(!drag||drag.id!==e.pointerId)return;
    if(drag.started){suppress=true;setTimeout(()=>{suppress=false;},80);}
    drag=null;strip.classList.remove('is-dragging');
  }
  window.addEventListener('pointerup',finish);
  window.addEventListener('pointercancel',finish);
  strip.addEventListener('click',e=>{if(suppress){e.preventDefault();e.stopPropagation();}},true);
  strip.addEventListener('dragstart',e=>e.preventDefault());
  strip.addEventListener('wheel',e=>{if(Math.abs(e.deltaX)>Math.abs(e.deltaY)||e.shiftKey) stop();},{passive:true});
  strip.addEventListener('keydown',e=>{
    if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();nudge(e.key==='ArrowRight'?1:-1);}
  });
  document.querySelector('#strip-prev')?.addEventListener('click',()=>nudge(-1));
  document.querySelector('#strip-next')?.addEventListener('click',()=>nudge(1));
  reduce.addEventListener?.('change',stop);
  measure();
  window.addEventListener('resize',()=>{stop();measure();});
})();
