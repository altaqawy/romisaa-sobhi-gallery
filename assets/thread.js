(()=>{
'use strict';
const q=s=>document.querySelector(s),all=s=>Array.from(document.querySelectorAll(s)),products=window.ROMISAA_PRODUCTS||[],find=id=>products.find(x=>x.id===id);
const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches;
const key='romisaa-rsg-wishlist-v1',room='rs-design-v10';
const read=(k,def)=>{try{return JSON.parse(localStorage.getItem(k))??def}catch{return def}};
const write=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch{alert('تعذر الحفظ في المتصفح. انسخي التفاصيل قبل المغادرة')}};
let ids=read(key,[]).filter(find),draft=read(room,{notes:{},fields:[],messages:[]});
const node=(tag,text)=>{let el=document.createElement(tag);el.textContent=text;return el};
const nav=q('#r5-wishlist-nav');if(nav)nav.textContent='دفتر الإلهام ♡';
const intro=q('#orbit');
if(intro){
 let timer;
 function close(){clearTimeout(timer);intro.hidden=true}
 function show(){if(reduced)return;intro.hidden=false;timer=setTimeout(close,2850)}
 q('#orbit button').onclick=close;q('#again').onclick=show;q('#again').hidden=reduced;
 document.addEventListener('keydown',e=>{if(e.key==='Escape'||e.key==='Tab')close()});
 addEventListener('wheel',close,{passive:true});addEventListener('touchmove',close,{passive:true});
 try{if(!location.hash&&!sessionStorage.getItem('rs-orbit10')&&scrollY<10){show();sessionStorage.setItem('rs-orbit10','1')}}catch{}
 const story=q('.journey'),loom=q('.loom'),pictures=all('.photos img'),slides=all('.verses article'),dots=all('.steps button'),line=q('.loom path');
 story.classList.add('enhanced');
 slides.forEach(a=>{
  let n=0;const h=a.querySelector('h2');
  for(const child of [h.firstChild,h.querySelector('em').firstChild]){
   const words=child.textContent.split(' '),frag=document.createDocumentFragment();
   words.forEach(w=>{const span=node('span',w);span.style.setProperty('--n',n++);frag.append(span,' ')});child.replaceWith(frag)
  }
 });
 let active=-1;
 function paint(i){
  if(i===active)return;active=i;
  slides.forEach((slide,j)=>{
   slide.classList.toggle('now',i===j);dots[j].setAttribute('aria-pressed',String(i===j));
   const img=pictures[j],d=j-i;
   img.style.transform=reduced?'none':'translate3d('+d*16+'%,'+Math.abs(d)*3+'%,'+(-Math.abs(d)*170)+'px) rotateY('+(-d*28)+'deg) rotateZ('+(d*8-3)+'deg)';
   img.style.zIndex=String(4-Math.abs(d));img.style.opacity=!d?1:reduced?0:.38;img.setAttribute('aria-hidden',String(i!==j))
  })
 }
 const needle=q('#stitchNeedle'),length=line.getTotalLength();
 let frame=0;
 function track(){
  frame=0;const rect=story.getBoundingClientRect(),top=loom.getBoundingClientRect().top;
  if(rect.bottom<0||rect.top>innerHeight)return;
  const travel=story.offsetHeight-loom.offsetHeight;
  if(reduced||travel<10){needle.setAttribute("visibility","hidden");return}
  const p=Math.min(1,Math.max(0,(top-rect.top)/travel));
  line.style.strokeDasharray=(.19+.81*p)+' 1';
  const distance=length*(.19+.81*p),a=line.getPointAtLength(distance),b=line.getPointAtLength(distance-4);
  needle.setAttribute('visibility','visible');
  needle.setAttribute('transform','translate('+a.x+' '+a.y+') rotate('+Math.atan2(a.y-b.y,a.x-b.x)*180/Math.PI+')');
  paint(Math.min(2,Math.floor(p*3)));
 }
 dots.forEach((dot,i)=>dot.onclick=()=>{
  const travel=story.offsetHeight-loom.offsetHeight;
  if(reduced||travel<10)return paint(i);
  scrollTo({top:scrollY+story.getBoundingClientRect().top-parseFloat(getComputedStyle(loom).top)+travel*(i+.5)/3,behavior:'smooth'})
 });
 paint(0);track();for(const type of ['resize','scroll','pageshow'])addEventListener(type,()=>{if(!frame)frame=requestAnimationFrame(track)},{passive:true})
}
const mirrorId=m=>m.shape==='round'?'mirror-circle':'mirror-heart-'+m.metal;
function cleaned(list,items){
 const out={};
 for(const id of list){
  const m=items?.[id];
  if(!m||!['heart','round'].includes(m.shape)||!['gold','silver'].includes(m.metal)||mirrorId(m)!==id)continue;
  const {shape,metal,first,second,date}=m;
  if([first,second].every(v=>typeof v==='string'&&v.length<=16)&&typeof date==='string'&&(!date||/^\d{4}-\d\d-\d\d$/.test(date)))out[id]={shape,metal,first,second,date}
 }
 return out
}
draft.mirrors=cleaned(ids,draft.mirrors);
const describe=m=>m?[m.shape==='round'?'دايرة':'قلب',m.metal==='gold'?'ذهبي':'فضي',[m.first,m.second].filter(Boolean).join(' و '),m.date].filter(Boolean).join(' — '):'';
function miniature(art,id){
 const m=draft.mirrors[id];if(!m||!window.drawMirror)return;
 const c=node('canvas',''),a=node('a','عدّلي المراية');
 c.width=c.height=520;c.setAttribute('aria-hidden','true');
 a.href='index.html?mirror='+id+'#mirrors';a.className='editGlass';
 art.append(c,node('p',describe(m)),a);
 window.drawMirror(c,m);document.fonts?.ready.then(()=>window.drawMirror(c,m))
}
const form=q('#personalize');
if(form&&window.drawMirror){
 const canvas=q('#glass'),notice=q('#savedGlass'),stage=canvas.parentNode;
 const from=new URLSearchParams(location.search).get('mirror'),initial=draft.mirrors[from];
 if(initial&&ids.includes(from))for(const [k,v] of Object.entries(initial))form.elements.namedItem(k).value=v;
 const config=()=>Object.fromEntries(Array.from(new FormData(form),([k,v])=>[k,v.trim()]));
 let x=0,y=0,frame=0,prior='',dirty=true;
 function paintGlass(){
  frame=0;const r=stage.getBoundingClientRect();
  if(r.bottom<0||r.top>innerHeight)return;
  const p=reduced?1:Math.min(1,Math.max(0,(innerHeight-r.top)/(.78*Math.min(r.height,innerHeight))));
  const light=Math.min(1,Math.max(-1,x*.65+(p-1)*.9));
  const signature=[x,y,p].join('/');
  if(signature===prior&&!dirty)return;
  prior=signature;dirty=false;
  canvas.style.transform='rotateX('+(-y*7)+'deg) rotateY('+(x*10+(1-p)*25)+'deg) scale('+(.78+.22*p)+')';
  const m=config();canvas.setAttribute('aria-label','معاينة '+describe(m));window.drawMirror(canvas,m,light,p)
 }
 function queue(){if(!frame)frame=requestAnimationFrame(paintGlass)}
 for(const event of ['resize','scroll','pageshow'])addEventListener(event,queue,{passive:true});
 if(!reduced){
  stage.onpointermove=e=>{
   if(e.pointerType==='touch')return;
   const r=stage.getBoundingClientRect();x=2*(e.clientX-r.left)/r.width-1;y=2*(e.clientY-r.top)/r.height-1;queue()
  };
  stage.onpointerleave=()=>{x=y=0;queue()}
 }
 form.oninput=()=>{notice.replaceChildren();dirty=true;queue()};
 document.fonts?.ready.then(()=>{dirty=true;queue()});queue();
 form.onsubmit=e=>{
  e.preventDefault();const m=config(),id=mirrorId(m);
  if(!m.first&&!m.second){notice.textContent='اكتبي اسم واحد على الأقل';form.elements.namedItem('first').focus();return}
  ids=[...new Set([...read(key,[]).filter(find),id])];draft=read(room,draft);
  draft.mirrors={...cleaned(ids,draft.mirrors),[id]:m};
  if(!write(room,draft)||!write(key,ids))return;
  const a=node('a','افتحي دفتر الإلهام');a.href='wishlist.html';
  notice.replaceChildren('اتحفظت على جهازك · ',a);buttons()
 }
}
function buttons(){
 all('[data-save]').forEach(b=>{const on=ids.includes(b.dataset.save);b.setAttribute('aria-pressed',String(on));b.textContent=on?(q('#book')?'إزالة من الدفتر':'♥ افتحي الدفتر ←'):'♡ احفظي في دفتر الإلهام'})
}
function render(){
 for(const id of ['book','pool','references']){
  const box=q('#'+id);if(!box)continue;box.replaceChildren();
  const list=id==='pool'?products.filter(p=>!ids.includes(p.id)):ids.map(find).filter(Boolean);
  if(!list.length&&id==='book')box.append(node('p','اختاري أول قطعة من الأعمال بالأسفل'));
  for(const p of list){
   const art=node('article',''),photo=new Image();photo.loading='lazy';photo.src='assets/'+p.id+'.webp';photo.alt=p.title;
   art.append(photo,node('h3',p.title));if(id!=='pool')miniature(art,p.id);
   if(id==='book'){
    const input=node('textarea','');input.maxLength=400;input.placeholder='إيه اللي عجبك فيها؟';input.setAttribute('aria-label','ملاحظة على '+p.title);input.value=draft.notes[p.id]||'';
    input.oninput=()=>{draft.notes[p.id]=input.value;write(room,draft)};art.append(input)
   }
   if(id==='references')art.append(node('p',draft.notes[p.id]||''));
   else{const btn=node('button','');btn.className='keep';btn.dataset.save=p.id;art.append(btn)}
   box.append(art)
  }
 }
 buttons()
}
render();
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-save]');if(!b)return;const id=b.dataset.save;
 if(ids.includes(id)){if(!q('#book')){location.href='wishlist.html';return}ids=ids.filter(x=>x!==id);delete draft.notes[id];delete draft.mirrors[id];write(room,draft)}
 else ids.push(id);
 write(key,ids);render()
});
async function copy(text,btn,field){
 try{await navigator.clipboard.writeText(text);let old=btn.textContent;btn.textContent='تم النسخ ✓';setTimeout(()=>btn.textContent=old,1800)}
 catch{field.hidden=false;field.value=text;field.select()}
}
all('[data-ask]').forEach(btn=>btn.onclick=()=>{
 const box=q('#ask'),area=q('#ask textarea');box.hidden=false;area.value='أهلاً يا روميساء حابة أعرف تفاصيل '+btn.dataset.ask+' والمواعيد والتكلفة والخامات المطلوبة';area.focus();box.scrollIntoView({block:'center'});
 q('#copyAsk').onclick=()=>copy(area.value,q('#copyAsk'),area)
});
if(!q('#brief'))return;
const fields=all('#brief textarea,#brief input'),labels=fields.map(f=>f.parentNode.firstChild.textContent),say=t=>q('#notice').textContent=t;
function populate(){
 fields.forEach((f,i)=>{f.value=draft.fields[i]||'';f.oninput=()=>{draft.fields=fields.map(f=>f.value);write(room,draft)}});
 q('#discussion').replaceChildren(...draft.messages.map(m=>node('p',m)));render()
}
populate();q('#brief').onsubmit=e=>e.preventDefault();
q('#reply').onsubmit=e=>{
 e.preventDefault();const t=q('#reply textarea');if(!t.value.trim())return;
 draft.messages.push(q('#reply select').value+' — '+t.value.trim());t.value='';write(room,draft);populate();say('اتحفظت الملاحظة على الجهاز فقط')
};
q('#copy').onclick=e=>{
 const summary=['أفكار لقطعة مخصصة',...fields.map((f,i)=>f.value?labels[i]+' — '+f.value:''),...ids.map(id=>find(id).title+' '+describe(draft.mirrors[id])+' '+(draft.notes[id]||'')+' '+new URL('assets/'+id+'.webp',location.href).href),...draft.messages].filter(Boolean).join('\n');
 copy(summary,e.currentTarget,q('#fallback'))
};
q('#export').onclick=()=>{
 const notes=Object.fromEntries(ids.map(id=>[id,draft.notes[id]||'']));
 const file=new Blob([JSON.stringify({ids,notes,mirrors:cleaned(ids,draft.mirrors),fields:draft.fields,messages:draft.messages})],{type:'application/json'});
 const a=document.createElement('a');a.href=URL.createObjectURL(file);a.download='Romisaa-'+Date.now()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
};
function replace(data){
 if(!confirm('استبدال المسودة ودفتر الإلهام الحاليين؟'))return;
 ids=data.ids;draft={mirrors:cleaned(ids,data.mirrors),notes:data.notes,fields:data.fields,messages:data.messages};write(room,draft);write(key,ids);populate();q('#fallback').hidden=true;say('تم تحديث المسودة على جهازك')
}
q('#reset').onclick=()=>replace({ids:[],fields:[],notes:{},messages:[]});
q('#import').onchange=async e=>{
 const file=e.target.files[0];if(!file)return;
 try{
  if(file.size>2000000)throw Error();
  const data=JSON.parse(await file.text());
  if(!Array.isArray(data.ids)||data.ids.length>products.length||!data.ids.every(find)||!Array.isArray(data.fields)||data.fields.length>4||!Array.isArray(data.messages)||!data.notes||![...data.fields,...data.messages,...Object.values(data.notes)].every(v=>typeof v==='string'&&v.length<=2000))throw Error();
  replace(data)
 }catch{alert('الملف غير صالح أو حجمه أكبر من ٢ ميجابايت')}finally{e.target.value=''}
};
})();
