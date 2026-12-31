import {projectStage} from './projects.js';
import {initEffects} from './effects.js';
import {contactForm} from './contact.js';

const one=(q,root=document)=>root.querySelector(q);
const all=(q,root=document)=>Array.from(root.querySelectorAll(q));
const html=document.documentElement;
const direction=html.dir==='rtl'?-1:1;
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let stopped=reduced.matches;
const theme=one('.theme');
const drawer=one('#drawer');
const toggle=one('.hamb');
const up=one('.top');

function setMotion(){
  html.classList.toggle('still',stopped);
  if(stopped) all('[data-number]').forEach(el=>el.textContent=el.dataset.number);
}
reduced.addEventListener('change',()=>{
  stopped=reduced.matches;
  setMotion();
});
setMotion();

for(let i=0;i<86;i++){
  const col=document.createElement('i');
  col.dataset.stream=Array.from({length:82},(_,j)=>(i*i+j*j+7*j+i*j)%13<6?'1':'0').join('');
  col.style.animationDelay=-(i*7%16)+'s';
  one('.digits').append(col);
}
for(const menu of all('.picker')){
  document.addEventListener('click',e=>{if(!menu.contains(e.target))menu.open=false});
  menu.addEventListener('focusout',e=>{if(e.relatedTarget&&!menu.contains(e.relatedTarget))menu.open=false});
  menu.addEventListener('keydown',e=>{
    if(e.key==='Escape' && menu.open){
      e.preventDefault();
      menu.open=false;
      one('summary',menu).focus();
    }
  });
}
theme.hidden=toggle.hidden=false;
theme.setAttribute('aria-pressed',String(html.dataset.theme==='light'));
theme.addEventListener('click',()=>{
  const value=html.dataset.theme==='light'?'dark':'light';
  html.dataset.theme=value;
  theme.setAttribute('aria-pressed',String(value==='light'));
  try{localStorage.setItem('riyad-theme',value)}catch{}
});
toggle.addEventListener('click',()=>drawer.showModal());
drawer.addEventListener('click',e=>{
  if(e.target.closest('.close,a')||(e.target===drawer&&e.clientX<drawer.getBoundingClientRect().left))drawer.close();
});
function updateScroll(){
  const range=document.documentElement.scrollHeight-innerHeight;
  const progress=range>0?Math.max(0,Math.min(1,scrollY/range)):0;
  up.style.setProperty("--remaining",String(100*(1-progress)));
  up.classList.toggle('visible',scrollY>360);
}
if(window.ResizeObserver)new ResizeObserver(updateScroll).observe(document.body);
addEventListener('resize',updateScroll);
addEventListener('scroll',updateScroll,{passive:true});
updateScroll();

const choices=one('.choices');
const buttons=all('button',choices);
const cases=all('.tabs article');
const showCase=projectStage(cases,reduced,direction);
function selectCase(index){
  buttons.forEach((button,i)=>{
    button.setAttribute('aria-pressed',String(i===index));
  });
  showCase(index);
}
buttons.forEach((button,i)=>button.addEventListener('click',()=>selectCase(i)));
selectCase(0);
choices.hidden=false;

const slider=one('.slider');
const slides=all('.slide');
const showSlide=projectStage(slides,reduced,direction);
let current=0;
let projectTimer;
let projectsVisible=false;
let pointerInside=false;
function scheduleProjects(){
  clearTimeout(projectTimer);
  if(!projectsVisible || document.hidden || reduced.matches || pointerInside ||
     slider.contains(document.activeElement) || slider.querySelector('.slide:not([hidden]) details[open]') ||
     document.querySelector('dialog[open]'))return;
  projectTimer=setTimeout(()=>slide(current+1,true),7000);
}
function slide(index,automatic=false){
  showSlide(index);
  current=(index+slides.length)%slides.length;
  scheduleProjects();
  if(!automatic)one('[role=status]',slider).textContent=one('h3',slides[current]).textContent;
}
new IntersectionObserver(([entry])=>{
  projectsVisible=entry.isIntersecting;
  scheduleProjects();
},{threshold:0}).observe(slider);
slider.addEventListener('pointerenter',event=>{
  pointerInside=event.pointerType==='mouse';
  scheduleProjects();
});
slider.addEventListener('pointerleave',()=>{
  pointerInside=false;
  scheduleProjects();
});
slider.addEventListener('focusin',scheduleProjects);
slider.addEventListener('focusout',()=>requestAnimationFrame(scheduleProjects));
slider.addEventListener('toggle',scheduleProjects,true);
document.addEventListener('close',scheduleProjects,true);
document.addEventListener('toggle',scheduleProjects,true);
document.addEventListener('visibilitychange',scheduleProjects);
reduced.addEventListener('change',scheduleProjects);
one('.arrows').hidden=false;
all('.arrows button').forEach((el,i)=>el.addEventListener('click',()=>slide(current+(i?1:-1))));
slider.addEventListener('keydown',e=>{
  if(['ArrowLeft','ArrowRight'].includes(e.key)){
    e.preventDefault();
    slide(current+(e.key==='ArrowRight'?1:-1)*direction);
    all('.arrows button')[Number((e.key==='ArrowRight')===(direction===1))].focus({preventScroll:true});
  }
});
let start;
slider.addEventListener('touchstart',e=>{start=e.touches[0]},{passive:true});
slider.addEventListener('touchend',e=>{
  if(!start)return;
  const dx=e.changedTouches[0].clientX-start.clientX;
  const dy=e.changedTouches[0].clientY-start.clientY;
  if(Math.abs(dx)>65&&Math.abs(dx)>Math.abs(dy)*2)slide(current-direction*Math.sign(dx));
  start=null;
});

function visit(hash){
  const target=document.getElementById(hash.slice(1));
  if(!target)return;
  if(target.matches('.slide'))slide(slides.indexOf(target));
  else if(target.matches('.reader')){
    all('.reader').forEach(el=>el.open=el===target);
    target.tabIndex=-1;
    target.focus({preventScroll:true});
  }else return;
  requestAnimationFrame(()=>target.scrollIntoView({behavior:stopped?'instant':'smooth'}));
}
document.addEventListener('click',e=>{
  const link=e.target.closest('a[href^="#"]');
  if(link && link.hash===location.hash)visit(link.hash);
});
addEventListener('hashchange',()=>visit(location.hash));
visit(location.hash);
if('IntersectionObserver' in window){
  const numbers=new IntersectionObserver(([entry])=>{
    if(!entry.isIntersecting)return;
    numbers.disconnect();
    const start=performance.now();
    const list=all('[data-number]');
    function tick(now){
      const phase=stopped?1:Math.min(1,(now-start)/850);
      list.forEach(el=>el.textContent=Math.round(phase*Number(el.dataset.number)));
      if(phase<1)requestAnimationFrame(tick);
    }
    if(!stopped)requestAnimationFrame(tick);
  });
  numbers.observe(one('.stats'));
  const targets=all('header nav a');
  const tracker=new IntersectionObserver(entries=>{
    for(const e of entries)if(e.isIntersecting){
      targets.forEach(a=>a.removeAttribute('aria-current'));
      targets.find(a=>a.hash==='#'+e.target.id)?.setAttribute('aria-current','location');
    }
  },{rootMargin:'-5% 0px -50% 0px'});
  targets.forEach(a=>tracker.observe(document.getElementById(a.hash.slice(1))));
}
for(const a of all('a[download]')){
  if(!a.protocol.startsWith('http'))continue;
  a.addEventListener('click',async e=>{
    e.preventDefault();
    if(a.ariaBusy==='true')return;
    a.ariaBusy='true';
    const save=document.createElement('a');
    save.download=a.pathname.split('/').pop();
    let blob;
    try{
      const response=await fetch(a.href,{signal:AbortSignal.timeout(10000)});
      const pdf=await response.blob();
      if(!response.ok||!pdf.size)throw Error();
      blob=URL.createObjectURL(pdf);
      save.href=blob;
    }catch{
      try{
        const bytes=await (await fetch(new URL('cv-backup.txt',a.href))).text();
        if(!bytes.startsWith('JVBER'))throw Error();
        save.href='data:application/pdf;base64,'+bytes;
      }catch{save.href=a.href}
    }finally{a.ariaBusy='false'}
    save.click();
    if(blob)setTimeout(()=>URL.revokeObjectURL(blob),30000);
  });
}
const viewer=one('#viewer');
for(const link of all('figure a,.studies details a')){
  link.addEventListener('click',e=>{
    e.preventDefault();
    const image=one('img',viewer)||viewer.appendChild(new Image());
    image.src=link.href;
    image.alt=one('img',link).alt;
    viewer.showModal();
  });
}
viewer.addEventListener('click',()=>viewer.close());
contactForm(one('#message-form'));
html.classList.add('js');
initEffects(reduced,direction);
