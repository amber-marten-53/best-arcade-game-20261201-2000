import { createWorld, startWorld, stepWorld, pulse, pauseWorld, finishWorld } from './world.js';
import { createInput } from './input.js';
import { drawGame, mockBoss } from './render.js';
import { createSound } from './audio.js';

const canvas=document.querySelector('#game');
const context=canvas.getContext('2d',{alpha:false});
const input=createInput(canvas);
const sound=createSound();
const overlay=document.querySelector('#overlay');
const dialogTitle=document.querySelector('#dialog-title');
const dialogScore=document.querySelector('#dialog-score');
const pauseButton=document.querySelector('#pause-button');
const soundButton=document.querySelector('#sound-button');
const startButton=document.querySelector('#start-button');

let world=mockBoss(createWorld());
try { world.best=Number(localStorage.getItem('ionwake-best')||0)||0; } catch { world.best=0; }
let last=performance.now();
let accumulator=0;
let previous={enter:false,escape:false,pause:false,primary:false,secondary:false};

function begin() {
  sound.unlock();
  const best=world.best;
  world=startWorld(world);
  world.best=best;
  overlay.classList.add('hidden');
  canvas.focus({preventScroll:true});
}

function togglePause() {
  pauseWorld(world);
  pauseButton.textContent=world.mode==='paused'?'RESUME  P':'PAUSE  P';
}

function toggleSound() {
  const active=sound.toggle();
  soundButton.setAttribute('aria-pressed',String(active));
  soundButton.innerHTML=active?'SOUND OFF <kbd>M</kbd>':'SOUND ON <kbd>M</kbd>';
}

startButton.addEventListener('click',()=>world.mode==='paused'?togglePause():begin());
pauseButton.addEventListener('click',()=>togglePause());
soundButton.addEventListener('click',toggleSound);

function updateOverlay() {
  const result=world.result;
  if(world.mode==='results'&&result) {
    overlay.classList.remove('hidden');
    dialogTitle.textContent=result.victory?'SIGNAL BROKEN':'SIGNAL LOST';
    dialogScore.textContent=`FINAL SCORE  ${String(result.score).padStart(8,'0')}`;
    try { localStorage.setItem('ionwake-best',String(world.best)); } catch { /* Best score is optional. */ }
  } else overlay.classList.add('hidden');
}

function onFrame(now) {
  const elapsed=Math.min(.05,(now-last)/1000);
  last=now;
  const keys=input.read();
  const rising=(key)=>Boolean(keys[key]&&!previous[key]);
  if(rising('primary')||rising('enter')) {
    if(world.mode==='title'||world.mode==='results')begin();
    else if(world.mode==='paused')togglePause();
  }
  if(rising('pause')||rising('escape'))togglePause();
  if(keys.secondary&&world.mode==='playing')pulse(world);
  if(!previous.sound&&keys.sound)toggleSound();
  previous={enter:keys.enter,escape:keys.escape,pause:keys.pause,primary:keys.primary,secondary:keys.secondary,sound:keys.mute};
  if(world.mode==='title')world.t+=elapsed;
  if(document.hidden&&world.mode==='playing')world.mode='paused';
  if(world.mode==='playing') {
    accumulator+=elapsed;
    while(accumulator>=1/60) {
      stepWorld(world,keys,1/60);
      sound.play(world.events,world.t);
      accumulator-=1/60;
      if(world.mode!=='playing')break;
    }
  }
  updateOverlay();
  drawGame(context,world);
  requestAnimationFrame(onFrame);
}

window.addEventListener('blur',()=>{if(world.mode==='playing'){world.mode='paused';pauseButton.textContent='RESUME  P';}});
canvas.tabIndex=0;
canvas.focus({preventScroll:true});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&world.mode==='playing')togglePause();});
window.addEventListener('keydown',event=>{
  if(event.code==='KeyM'&&!event.repeat){event.preventDefault();toggleSound();}
});

// Deterministic screenshot routes use the game itself rather than painted mock-ups.
function stageShot(name) {
  if(name==='cover')return;
  if(name==='play') {
    world=startWorld(world);
    for(let i=0;i<110;i++)stepWorld(world,{},1/60);
  } else if(name==='choir') {
    world=startWorld(world);
    world.wave=5;world.waveTime=24.98;
    for(let i=0;i<4;i++)stepWorld(world,{},1/60);
    world.player.x=62;world.player.y=570;
    world.boss.y=105;world.boss.hp=500;world.boss.fire=0;world.boss.fan=0;
    for(let i=0;i<180;i++)stepWorld(world,{},1/60);
  } else if(name==='end') {
    world=startWorld(world);world.score=123456;finishWorld(world,false);
  }
}
stageShot(new URLSearchParams(location.search).get('shot'));

// Visible, local-only controls make deterministic simulation checks possible without changing shipped rules.
const testing=location.search.includes('test=1');
if(testing) {
  const api={
    get world(){return world;},
    start:begin,
    step:(number,input={})=>{for(let i=0;i<number;i++)stepWorld(world,input,1/60);},
    finish:victory=>finishWorld(world,victory),
    pulse:()=>pulse(world),
    setMode:mode=>{world.mode=mode;},
    draw:()=>drawGame(context,world),
    restart:()=>{world=startWorld(world);},
  };
  Object.defineProperty(window,'__IONWAKE__',{value:api,configurable:false});
}
requestAnimationFrame(onFrame);
