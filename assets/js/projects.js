// Use the same measured transition for the case studies and the project viewer.
export function projectStage(items,reduced,direction){
  const stage=items[0].parentElement;
  let current=0;
  let finish=null;
  items.forEach((item,i)=>item.hidden=i!==current);
  reduced.addEventListener('change',()=>finish?.());
  const easing='cubic-bezier(.3,0,.16,1)';

  return function show(index){
    const next=(index+items.length)%items.length;
    if(next===current)return;
    const sign=(index<current?-1:1)*direction;
    const outgoing=items[current];
    const incoming=items[next];
    const height=stage.offsetHeight;
    // Retire a previous transition before a rapid second click or swipe.
    finish?.();
    current=next;
    incoming.hidden=false;
    if(reduced.matches||!stage.animate){
      outgoing.hidden=true;
      return;
    }

    outgoing.inert=true;
    outgoing.classList.add('is-leaving');
    stage.classList.add('is-changing');
    const shift=sign*Math.min(38,stage.clientWidth*.075);
    const duration=820;
    const fade=outgoing.animate([
      {opacity:1,transform:'translateX(0)'},
      {opacity:0,transform:'translateX('+(-shift*.65)+'px)'}
    ],{duration:300,easing:'ease-in-out',fill:'forwards'});
    const enter=incoming.animate([
      {opacity:0,transform:'translateX('+shift+'px)'},
      {opacity:1,transform:'translateX(0)'}
    ],{duration:duration-160,delay:160,easing,fill:'backwards'});
    const resize=stage.animate([{height:height+'px'},{height:incoming.offsetHeight+'px'}],{duration,easing});

    const clean=()=>{
      if(finish!==clean)return;
      finish=null;
      outgoing.hidden=true;
      outgoing.inert=false;
      outgoing.classList.remove('is-leaving');
      stage.classList.remove('is-changing');
      for(const animation of [fade,enter,resize])animation.cancel();
    };
    finish=clean;
    resize.onfinish=clean;
  };
}
