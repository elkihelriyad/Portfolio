function skillHints(){
  const hint=document.createElement('div');
  hint.className='skill-hint';
  hint.hidden=true;
  hint.dir='ltr';
  hint.setAttribute('aria-hidden','true');
  document.body.append(hint);
  let current;
  const hide=()=>{
    hint.hidden=true;
    current?.closest('.belt').classList.remove('held');
    current=null;
  };
  function show(tile){
    hide();
    current=tile;
    tile.closest('.belt').classList.add('held');
    hint.textContent=tile.dataset.skill;
    hint.hidden=false;
    const box=tile.getBoundingClientRect();
    const x=box.left+box.width/2;
    const half=hint.offsetWidth/2;
    hint.style.left=Math.max(half+6,Math.min(innerWidth-half-6,x))+'px';
    hint.style.top=(box.top-10)+'px';
  }
  for(const belt of document.querySelectorAll('.belt')){
    const tiles=[...belt.querySelectorAll('[data-skill]')];
    const originals=tiles.slice(0,tiles.length/2);
    // One tab stop per strip. Arrow keys cycle through the original set.
    originals[0].tabIndex=0;
    for(const tile of tiles){
      tile.addEventListener('pointerenter',()=>show(tile));
      tile.addEventListener('pointerleave',e=>{if(e.pointerType!=='touch')hide()});
      tile.addEventListener('pointerdown',e=>{if(e.pointerType==='touch')show(tile)});
    }
    belt.addEventListener('focusin',e=>{
      if(!e.target.matches(':focus-visible'))return;
      belt.classList.add('keyboard');
      belt.scrollLeft=e.target.offsetLeft-(belt.clientWidth-e.target.offsetWidth)/2;
      show(e.target);
    });
    belt.addEventListener('focusout',e=>{
      if(!belt.contains(e.relatedTarget)){
        belt.classList.remove('keyboard');
        belt.scrollLeft=0;
        hide();
      }
    });
    belt.addEventListener('keydown',e=>{
      if(!['ArrowRight','ArrowLeft'].includes(e.key))return;
      e.preventDefault();
      const next=originals[(originals.indexOf(e.target)+(e.key==='ArrowLeft'?-1:1)+originals.length)%originals.length];
      e.target.tabIndex=-1;
      next.tabIndex=0;
      next.focus({preventScroll:true});
    });
  }
  document.addEventListener('pointerdown',e=>{if(!e.target.closest('[data-skill]'))hide()});
  document.addEventListener('keydown',e=>{if(e.key==='Escape')hide()});
  addEventListener('scroll',hide,{passive:true});
  addEventListener('resize',hide);
}

export function initEffects(reduced,direction){
  skillHints();
  if(!('IntersectionObserver' in window))return;
  const visible=new IntersectionObserver(entries=>{
    for(const e of entries)e.target.classList.toggle('offscreen',!e.isIntersecting);
  });
  document.querySelectorAll('.box,.digits').forEach(el=>visible.observe(el));
  const arrivals=new Set();
  reduced.addEventListener('change',()=>{if(reduced.matches)for(const a of arrivals)a.finish()});
  const reveal=new IntersectionObserver(entries=>{
    for(const {target,isIntersecting} of entries){
      if(!isIntersecting)continue;
      reveal.unobserve(target);
      if(reduced.matches||!target.animate)continue;
      const sign=Number(target.dataset.side)*direction;
      const distance=Math.min(innerWidth*.12,92)*sign;
      const animation=target.animate([
        {translate:distance+'px 0',opacity:.2},
        {translate:'0px 0',opacity:1}
      ],{duration:740,delay:sign>0?85:0,fill:'backwards',easing:'cubic-bezier(.18,.76,.24,1)'});
      arrivals.add(animation);
      animation.finished.then(()=>arrivals.delete(animation),()=>arrivals.delete(animation));
    }
  },{rootMargin:'0px 0px -5% 0px'});
  document.querySelectorAll('.face,.intro,.box:not(.hero),#notes>h2,.posts>a,#contact h2,.contact-grid>*').forEach((el,i)=>{
    el.dataset.side=el.closest('.pair,.contact-grid')?(el.previousElementSibling?1:-1):(i%2?1:-1);
    reveal.observe(el);
  });
}
