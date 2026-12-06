// Language toggle (EN/ES)
const toggle=document.getElementById('lang');
function setLanguage(lang){
  document.documentElement.lang=lang;
  document.querySelectorAll('[data-en][data-es]').forEach(el=>el.textContent=el.dataset[lang]);
  toggle.textContent=lang==='en'?'ES':'EN';
  toggle.setAttribute('aria-label',lang==='en'?'Cambiar a español':'Switch to English');
  try{localStorage.setItem('dlh-language',lang)}catch(e){}
}
let initial='en';
try{if(localStorage.getItem('dlh-language')==='es')initial='es'}catch(e){}
setLanguage(initial);
toggle.addEventListener('click',()=>setLanguage(document.documentElement.lang==='en'?'es':'en'));

// Screenshot gallery
let slide=0;
const tabs=[...document.querySelectorAll('[data-slide]')],panels=[...document.querySelectorAll('[data-panel]')];
function showSlide(n){
  slide=(n+panels.length)%panels.length;
  panels.forEach((p,i)=>p.hidden=i!==slide);
  tabs.forEach((t,i)=>t.setAttribute('aria-pressed',String(i===slide)));
  document.getElementById('shot-count').textContent=`${slide+1} / ${panels.length}`;
}
tabs.forEach(t=>t.addEventListener('click',()=>showSlide(Number(t.dataset.slide))));
document.getElementById('prev-shot').addEventListener('click',()=>showSlide(slide-1));
document.getElementById('next-shot').addEventListener('click',()=>showSlide(slide+1));

// Lightbox
const dialog=document.getElementById('shot-dialog'),large=document.getElementById('large-shot');
document.querySelectorAll('.shot-open').forEach(a=>a.addEventListener('click',e=>{
  if(typeof dialog.showModal!=='function')return;
  e.preventDefault();large.src=a.href;large.alt=a.querySelector('img').alt;dialog.showModal();
}));
document.getElementById('close-shot').addEventListener('click',()=>dialog.close());
dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});

// Sticky header style
const header=document.getElementById('top');
const onScroll=()=>header.classList.toggle('scrolled',window.scrollY>12);
onScroll();addEventListener('scroll',onScroll,{passive:true});

// Scroll reveal
const rv=[...document.querySelectorAll('.rv')];
if('IntersectionObserver' in window){
  const io=new IntersectionObserver(es=>es.forEach(x=>{if(x.isIntersecting){x.target.classList.add('in');io.unobserve(x.target)}}),{threshold:.08});
  rv.forEach(e=>io.observe(e));
}else rv.forEach(e=>e.classList.add('in'));

// Hero tilt (desktop, pointer devices, respects reduced motion)
(()=>{
  const stage=document.getElementById('stage'),tilt=document.getElementById('tilt');
  if(!stage||!tilt||matchMedia('(prefers-reduced-motion: reduce)').matches||!matchMedia('(hover: hover)').matches)return;
  stage.addEventListener('mousemove',e=>{
    const r=stage.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;
    tilt.style.transform=`rotateX(${7-y*6}deg) rotateY(${x*8}deg)`;
  });
  stage.addEventListener('mouseleave',()=>{tilt.style.transform=''});
})();

// Discovery counters: animate a fixed research snapshot, never simulate live discoveries.
(()=>{
  const section=document.getElementById('discoveries');if(!section)return;
  const items=[...section.querySelectorAll('[data-metric]')];
  let started=false,progress=1;
  const render=()=>{const locale=document.documentElement.lang==='es'?'es-CO':'en-US';items.forEach(el=>el.textContent=Math.round(Number(el.dataset.value)*progress).toLocaleString(locale));};
  new MutationObserver(render).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
  const start=()=>{
    if(started)return;started=true;
    if(matchMedia('(prefers-reduced-motion: reduce)').matches){render();return;}
    const t=performance.now();
    function tick(now){const x=Math.min(1,(now-t)/1600);progress=1-Math.pow(1-x,3);render();if(x<1)requestAnimationFrame(tick);}
    progress=0;render();requestAnimationFrame(tick);
  };
  if('IntersectionObserver' in window){
    const observer=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting)){observer.disconnect();start();}},{threshold:0.25});
    observer.observe(section);
  }else start();
  fetch('discovery-stats.json').then(r=>{if(!r.ok)throw Error();return r.json();}).then(data=>{
    items.forEach(el=>{const n=data[el.dataset.metric];if(Number.isSafeInteger(n)&&n>=0)el.dataset.value=n;});render();
  }).catch(()=>{});
})();
