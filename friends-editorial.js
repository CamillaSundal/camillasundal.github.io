document.querySelectorAll('.ft-tabs button').forEach(button=>{
  button.addEventListener('click',()=>{
    const img=document.getElementById('ft-screen-image');
    if(!img)return;
    document.querySelectorAll('.ft-tabs button').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
    img.src='assets/'+button.dataset.img;
    img.alt=button.dataset.alt;
  });
});
