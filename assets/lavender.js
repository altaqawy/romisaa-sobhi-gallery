/* Lavender Atelier: progressive enhancement without third-party dependencies. */
(()=>{
 'use strict';
 const doc=document, home=doc.body.classList.contains('lavender-home');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const fine=matchMedia('(hover:hover) and (pointer:fine)').matches;
 const q=(s,r=doc)=>r.querySelector(s), qa=(s,r=doc)=>Array.from(r.querySelectorAll(s));
 if(home){
  const version=q('.v3-version');if(version)version.textContent='LAVENDER ATELIER / V9 · DEMO';
  if(!reduced){
   if('IntersectionObserver' in window){
    const io=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('lav-reveal');io.unobserve(e.target)}}),{threshold:.2});
    qa('.lav-section-head h2,.v3-section-head h2,.bespoke-copy h2,.v3-academy-content h2').forEach(el=>io.observe(el));
   }
  }
  // Only fine pointers morph the organic radii; touch layouts remain predictable.
  if(fine&&!reduced)qa('[data-lav-morph]').forEach(el=>{
    let frame=0;el.addEventListener('pointermove',e=>{const r=el.getBoundingClientRect();const x=Math.max(0,Math.min(1,(e.clientX-r.left)/r.width));cancelAnimationFrame(frame);frame=requestAnimationFrame(()=>el.style.setProperty('--morph',Math.round(42+x*78)+'px'))});
    el.addEventListener('pointerleave',()=>{cancelAnimationFrame(frame);el.style.removeProperty('--morph')});
  });
  const art=q('.silk-art'), picker=q('.silk-picker');
  if(art&&picker){
   const photos=qa('img',art);let current=0,start=null;
   const change=step=>{
    current=(current+step+photos.length)%photos.length;
    photos.forEach((img,i)=>{img.classList.toggle('chosen',i===current);img.setAttribute('aria-hidden',String(i!==current))});
    q('span',picker).textContent=photos[current].alt;
   };
   picker.hidden=false;
   qa('button',picker).forEach((button,i)=>button.onclick=()=>change(i?1:-1));
   art.addEventListener('touchstart',e=>{start=e.touches.length===1?e.touches[0]:null},{passive:true});
   art.addEventListener('touchend',e=>{
    if(!start)return;
    const dx=e.changedTouches[0].clientX-start.clientX,dy=e.changedTouches[0].clientY-start.clientY;
    if(Math.abs(dx)>Math.max(45,Math.abs(dy)*1.3))change(dx<0?1:-1);
    start=null;
   });
   if(!reduced){
    let queued=false;
    const render=()=>{queued=false;art.style.setProperty('--slide',Math.max(0,Math.min(window.scrollY,innerHeight))*.13+'px')};
    addEventListener('scroll',()=>{if(!queued&&scrollY<innerHeight*1.4){queued=true;requestAnimationFrame(render)}},{passive:true});render();
   }
  }
  // The previous gallery retains its original links, buttons and keyboard navigation.
  const rail=q('#v4-gallery-rail');
  if(rail){
   const cards=qa('.v4-rail-card',rail);
   const tools=doc.createElement('div');tools.className='lav-rail-tools';
   tools.innerHTML='<button class="lav-zoom-link" type="button">تكبير الصورة الحالية</button><a class="lav-zoom-link" href="gallery.html">كل الصور ↗</a>';
   rail.insertAdjacentElement('afterend',tools);
   const modal=doc.createElement('dialog');modal.className='lav-image-dialog';
   modal.innerHTML='<button type="button" class="lav-dialog-close" aria-label="إغلاق الصورة">×</button><img alt=""><div class="lav-dialog-footer"><strong></strong><a href="gallery.html">شوفي المجموعة ↗</a></div>';
   modal.setAttribute('aria-label','معاينة الصورة');doc.body.append(modal);
   const zoom=q('button',tools);
   if(typeof modal.showModal!=='function'){zoom.hidden=true}else{
    zoom.addEventListener('click',()=>{
     const rect=rail.getBoundingClientRect(),mid=rect.left+rect.width/2;
     const card=cards.reduce((best,c)=>{const b=c.getBoundingClientRect(),dist=Math.abs(b.left+b.width/2-mid);return !best||dist<best.dist?{c,dist}:best},null)?.c;
     if(!card)return;const image=q('img',card),preview=q('img',modal);
     preview.src=image.src;preview.alt=image.alt;q('strong',modal).textContent=image.alt;q('a',modal).href=card.href;modal.showModal()
    });
    q('button',modal).addEventListener('click',()=>modal.close());modal.addEventListener('click',e=>{if(e.target===modal)modal.close()});modal.addEventListener('close',()=>zoom.focus());
   }
   if(!reduced&&fine){
    let frame=0;
    function draw(){frame=0;const r=rail.getBoundingClientRect();const mid=r.left+r.width/2;cards.forEach(c=>{const b=c.getBoundingClientRect();const d=Math.max(-1,Math.min(1,(b.left+b.width/2-mid)/Math.max(1,r.width/2)));c.style.setProperty('--lav-rot',(d*-20).toFixed(1)+'deg');c.style.setProperty('--lav-scale',(1-Math.abs(d)*.10).toFixed(3));c.style.setProperty('--lav-rail-y',(Math.abs(d)*14).toFixed(1)+'px')})}
    function request(){if(!frame)frame=requestAnimationFrame(draw)}
    rail.addEventListener('scroll',request,{passive:true});window.addEventListener('resize',request,{passive:true});request();
   }
  }
 }
})();
