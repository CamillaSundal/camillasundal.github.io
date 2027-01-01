(() => {
 const about=document.querySelector('.combined-home .nav a[href="#about"]');
 const work=document.querySelector('.combined-home .nav a[href="#work"]');
 const section=document.getElementById('work');
 if(!about||!work||!section)return;
 const update=()=>{
  const current=section.getBoundingClientRect().top<window.innerHeight*.42?work:about;
  for(const link of [about,work]){
   if(link===current)link.setAttribute('aria-current','location');
   else link.removeAttribute('aria-current');
  }
 };
 update();
 addEventListener('scroll',update,{passive:true});
 addEventListener('resize',update);
})();
