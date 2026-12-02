import { clamp, HEIGHT, WIDTH } from './constants.js';

const CODE = new Map([
  ['ArrowLeft','left'],['KeyA','left'],['ArrowRight','right'],['KeyD','right'],
  ['ArrowUp','up'],['KeyW','up'],['ArrowDown','down'],['KeyS','down'],
]);

export function createInput(canvas) {
  const keys = new Set();
  let pointer = null;
  let focused = false;
  let pulseRequested = false;
  let primaryRequested = false;
  let secondaryRequested = false;
  const point = event => {
    const bounds = canvas.getBoundingClientRect();
    const x=(event.clientX-bounds.left)*canvas.width/bounds.width;
    const y=(event.clientY-bounds.top)*canvas.height/bounds.height;
    pointer={x:clamp((x-205)*WIDTH/590,0,WIDTH),y:clamp((y-76)*HEIGHT/650,0,HEIGHT)};
  };
  window.addEventListener('keydown',event=>{
    if (CODE.has(event.code) || ['Space','Enter','Escape','ShiftLeft','ShiftRight','KeyX'].includes(event.code)) event.preventDefault();
    keys.add(event.code);
  });
  window.addEventListener('keyup',event=>keys.delete(event.code));
  window.addEventListener('blur',()=>{keys.clear();focused=false;});
  canvas.addEventListener('pointermove',point);
  canvas.addEventListener('pointerleave',()=>{pointer=null;});
  canvas.addEventListener('pointerdown',event=>{
    point(event);canvas.focus({preventScroll:true});
    if(event.button===2)secondaryRequested=true;else primaryRequested=true;
  });
  canvas.addEventListener('contextmenu',event=>event.preventDefault());
  window.addEventListener('keydown',event=>{if(event.code==='KeyX'&&!event.repeat)pulseRequested=true;});
  return {
    read() {
      const input={left:keys.has('ArrowLeft')||keys.has('KeyA'),right:keys.has('ArrowRight')||keys.has('KeyD'),up:keys.has('ArrowUp')||keys.has('KeyW'),down:keys.has('ArrowDown')||keys.has('KeyS'),focus:keys.has('ShiftLeft')||keys.has('ShiftRight'),pointer,pulse:pulseRequested||secondaryRequested,primary:primaryRequested,secondary:secondaryRequested,enter:keys.has('Enter')||keys.has('Space'),escape:keys.has('Escape'),pause:keys.has('KeyP')};
      pulseRequested=false;primaryRequested=false;secondaryRequested=false;
      return input;
    },
    pauseFocus() { if(document.hidden) {keys.clear();return true;} return false; },
  };
}
