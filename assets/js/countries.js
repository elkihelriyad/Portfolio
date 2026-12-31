// Use the native select as the single source of truth, including duplicate calling codes.
export function countryPicker(select) {
  const lang=document.documentElement.lang;
  const [search,empty]={
    en:['Search country or code','No country found'],
    fr:['Rechercher un pays ou un indicatif','Aucun pays trouvé'],
    ar:['ابحث عن بلد أو رمز اتصال','لا توجد نتائج']
  }[lang];
  const host=select.closest('.calling');
  const trigger=document.createElement('button');
  trigger.type='button';
  trigger.setAttribute('aria-controls','country-menu');
  trigger.setAttribute('aria-expanded','false');
  trigger.append(host.querySelector('span'));
  host.append(trigger);
  const panel=document.createElement('div');
  panel.id='country-menu';
  panel.hidden=true;
  panel.innerHTML='<input type="search" role="combobox" autocomplete="off" dir="auto" aria-autocomplete="list" aria-controls="countries" aria-expanded="false"><ul id="countries" role="listbox"></ul><p role="status" hidden></p>';
  const input=panel.querySelector('input');
  const list=panel.querySelector('ul');
  const status=panel.querySelector('p');
  status.textContent=empty;
  input.placeholder=search;
  input.setAttribute('aria-label',search);
  list.setAttribute('aria-label',select.ariaLabel);
  host.parentElement.append(panel);
  select.hidden=true;
  const dictionaries=Intl.DisplayNames?['fr','en','ar'].map(l=>new Intl.DisplayNames(l,{type:'region'})):[];
  const clean=s=>s.trim().toLowerCase().normalize('NFD').replace(/[\p{M}ـ]/gu,'')
    .replace(/[٠-٩]/g,d=>d.charCodeAt(0)-1632).replace(/[’']/g,'');
  function keys(name){
    const key=clean(name);
    return name.startsWith('ال')?[key,key.slice(2)]:[key];
  }
  const countries=Array.from(select.options,option=>{
    const name=option.textContent.slice(0,-option.value.length).trim();
    const aliases=dictionaries.flatMap(d=>keys(d.of(option.dataset.iso)));
    return {option,name,local:keys(name),aliases};
  });
  let matches=[],active=-1;

  function highlight(index) {
    list.children[active]?.classList.remove('active');
    active=index;
    const item=list.children[active];
    if(!item){input.removeAttribute('aria-activedescendant');return}
    input.setAttribute('aria-activedescendant',item.id);
    item.classList.add('active');
    const top=item.offsetTop;
    if(top<list.scrollTop)list.scrollTop=top;
    else if(top+item.offsetHeight>list.scrollTop+list.clientHeight)
      list.scrollTop=top+item.offsetHeight-list.clientHeight;
  }

  function filter() {
    const q=clean(input.value);
    const begins=key=>key.startsWith(q);
    // Keep a single initial local. Accept other languages when spelling a name.
    const local=countries.filter(c=>c.local.some(begins));
    if(/^\+?\d+$/.test(q)) matches=countries.filter(c=>c.option.value.startsWith('+'+q.replace('+','')));
    else if(!local.length) matches=countries.filter(c=>c.aliases.some(begins));
    else if(q.length>=3) matches=countries.filter(c=>c.local.some(begins)||c.aliases.includes(q));
    else matches=local;
    list.replaceChildren(...matches.map(({option,name},i)=>{
      const row=document.createElement('li');
      row.id='country-'+option.dataset.iso;
      row.setAttribute('role','option');
      row.setAttribute('aria-selected',String(option.selected));
      row.dataset.index=i;
      const flag=document.createElement('i');
      flag.className='flag';
      flag.style.backgroundPosition=flagPosition(option);
      const prefix=document.createElement('bdi');
      prefix.dir='ltr';
      prefix.textContent=option.value;
      row.append(flag,name,prefix);
      return row;
    }));
    status.hidden=!!matches.length;
    list.scrollTop=0;
    highlight(matches.length?0:-1);
  }

  function positionMenu(){
    if(panel.hidden)return;
    const rect=trigger.getBoundingClientRect();
    const viewport=window.visualViewport;
    const top=viewport?.offsetTop||0;
    const bottom=top+(viewport?.height||innerHeight);
    const above=rect.top-top;
    const below=bottom-rect.bottom;
    const flip=below<318&&above>below;
    panel.classList.toggle('above',flip);
    list.style.maxHeight=Math.min(228,Math.max(90,(flip?above:below)-96))+'px';
  }
  window.visualViewport?.addEventListener('resize',positionMenu);
  window.visualViewport?.addEventListener('scroll',positionMenu);
  addEventListener('scroll',positionMenu,{passive:true});
  function openMenu(open){
    panel.hidden=!open;
    for(const el of [trigger,input])el.setAttribute('aria-expanded',String(open));
    if(!open)return;
    positionMenu();
    requestAnimationFrame(positionMenu);
    input.value='';
    filter();
    input.focus({preventScroll:true});
  }
  function choose(index){
    const selected=matches[index];
    if(!selected)return;
    select.selectedIndex=selected.option.index;
    select.dispatchEvent(new Event('change',{bubbles:true}));
    openMenu(false);
    trigger.focus({preventScroll:true});
  }
  trigger.addEventListener('click',()=>openMenu(panel.hidden));
  input.addEventListener('input',filter);
  input.addEventListener('keydown',e=>{
    if(e.isComposing)return;
    if(['Enter','Escape','ArrowDown','ArrowUp'].includes(e.key))e.preventDefault();
    if(e.key==='Enter')choose(active);
    if(e.key==='Escape'){openMenu(false);trigger.focus({preventScroll:true})}
    if(e.key==='ArrowDown')highlight(Math.min(matches.length-1,active+1));
    if(e.key==='ArrowUp'&&matches.length)highlight(Math.max(0,active-1));
  });
  list.addEventListener('mousedown',e=>e.preventDefault());
  list.addEventListener('click',e=>{
    const row=e.target.closest('li');
    if(row)choose(Number(row.dataset.index));
  });
  for(const event of ['pointerdown','focusin'])document.addEventListener(event,e=>{
    if(!panel.hidden&&!panel.contains(e.target)&&!trigger.contains(e.target))openMenu(false);
  });
  return trigger;
}

export function flagPosition(option) {
  const i=Number(option.dataset.country);
  return (-20*(i%10))+'px '+(-15*Math.floor(i/10))+'px';
}
