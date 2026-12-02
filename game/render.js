import { COLORS, HEIGHT, WIDTH, WAVES, scoreText } from './constants.js';

const X = 205;
const Y = 76;
const W = 590;
const H = 650;

function path(ctx, points, fill, stroke, width = 1) {
  ctx.beginPath();
  points.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
  ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.lineWidth = width; ctx.strokeStyle = stroke; ctx.stroke(); }
}

function glowCircle(ctx, x, y, r, color, alpha = 1, blur = 12) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.shadowColor = color;
  ctx.shadowBlur = blur;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function line(ctx, x1, y1, x2, y2, color, width = 1, alpha = 1) {
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
  ctx.globalAlpha = 1;
}

function text(ctx, value, x, y, size, color, align = 'left', family = 'Arial, sans-serif', spacing = 0) {
  ctx.save();
  ctx.fillStyle = color;
  ctx.font = `600 ${size}px ${family}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  if (spacing) {
    const chars = [...String(value)];
    const total = ctx.measureText(value).width + spacing * (chars.length - 1);
    let at = x - (align === 'center' ? total / 2 : align === 'right' ? total : 0);
    for (const ch of chars) { ctx.fillText(ch, at, y); at += ctx.measureText(ch).width + spacing; }
  } else ctx.fillText(value, x, y);
  ctx.restore();
}

function panel(ctx, x, y, w, h, label, value) {
  ctx.fillStyle = '#0b1429e6'; ctx.fillRect(x, y, w, h);
  line(ctx, x, y, x + w, y, '#304261', 1);
  text(ctx, label, x + 13, y + 18, 9, '#7185a3', 'left', 'Arial,sans-serif', 1.1);
  text(ctx, value, x + 13, y + 43, 15, '#d9f8ff', 'left', 'monospace', 0.1);
}

function drawBackground(ctx, world) {
  const sky = ctx.createLinearGradient(0, 55, 0, 755);
  sky.addColorStop(0, '#090f22'); sky.addColorStop(.48, '#09152b'); sky.addColorStop(1, '#11152c');
  ctx.fillStyle = sky; ctx.fillRect(0, 0, 1000, 800);
  const glow = ctx.createRadialGradient(500, 380, 40, 500, 380, 500);
  glow.addColorStop(0, '#22608b22'); glow.addColorStop(1, '#06091800');
  ctx.fillStyle = glow; ctx.fillRect(180, 65, 640, 690);
  for (let i = 0; i < 116; i++) {
    const sx = (i * 193 + 37) % 998;
    const sy = (i * 317 + world.t * (14 + i % 5) * 18) % 800;
    const near = sx > X && sx < X + W;
    const brightness = .18 + ((i * 31) % 65) / 100;
    ctx.globalAlpha = brightness;
    ctx.fillStyle = i % 17 === 0 ? '#80f6ff' : i % 11 === 0 ? '#ffb7d1' : '#c4d9f7';
    ctx.fillRect(sx, sy, i % 17 === 0 ? 2 : 1, i % 17 === 0 ? 2 : 1);
    if (near && i % 13 === 0) line(ctx, sx, sy + 12, sx, sy + 35, '#68deed', 1, .12);
  }
  ctx.globalAlpha = 1;
  ctx.save(); ctx.beginPath(); ctx.rect(X, Y, W, H); ctx.clip();
  for (let i = 0; i <= 15; i++) {
    const gx = X + i * W / 15;
    line(ctx, gx, Y, gx, Y + H, '#365178', 1, i % 5 === 0 ? .18 : .06);
  }
  for (let i = 0; i <= 20; i++) {
    const gy = Y + ((i * 47 + world.t * 38) % H);
    line(ctx, X, gy, X + W, gy, '#365178', 1, i % 5 === 0 ? .13 : .04);
  }
  ctx.restore();
  ctx.fillStyle = '#0d1830'; ctx.fillRect(X, 48, W, 20);
  text(ctx, 'IONWAKE  /  INCOMING SIGNAL', X + 15, 59, 9, '#82e8f4', 'left', 'Arial,sans-serif', 1.4);
  text(ctx, 'FLIGHT RECORD  07.19', X + W - 14, 59, 8, '#71829e', 'right', 'Arial,sans-serif', 1.15);
  ctx.strokeStyle = '#324664'; ctx.strokeRect(X + .5, Y + .5, W - 1, H - 1);
  line(ctx, X, 46, X + W, 46, '#4c718c', 1, .65);
  line(ctx, X, Y + H + 1, X + W, Y + H + 1, '#4c718c', 1, .5);
}

function drawSidePanels(ctx, world) {
  const b = world.boss;
  panel(ctx, 28, 99, 145, 77, 'SCORE / FLIGHT', scoreText(world.score));
  panel(ctx, 28, 186, 145, 77, 'COMBO / CHAIN', `×${String(world.combo).padStart(2, '0')}   ${String(world.chain).padStart(2, '0')}`);
  panel(ctx, 28, 273, 145, 77, 'GRAZE / BONUS', String(world.graze).padStart(4, '0'));
  panel(ctx, 28, 360, 145, 77, 'PULSE / FIRED', String(world.pulses).padStart(2, '0'));
  panel(ctx, 28, 447, 145, 77, 'HIGH SIGNAL', scoreText(world.best));
  panel(ctx, 28, 534, 145, 77, 'FLIGHT TIME', `${Math.floor(world.t / 60).toString().padStart(2,'0')}:${Math.floor(world.t % 60).toString().padStart(2,'0')}`);
  const waveName = world.wave >= WAVES.length ? 'BOSS' : `0${Math.min(WAVES.length, world.wave + 1)} / 06`;
  panel(ctx, 827, 99, 145, 77, 'SECTOR / WAVE', waveName);
  panel(ctx, 827, 186, 145, 77, 'PILOT / CRAFT', `NV-${String(world.player.weapon).padStart(2,'0')}`);
  panel(ctx, 827, 273, 145, 77, 'TARGETS DOWN', String(world.kills).padStart(3, '0'));
  panel(ctx, 827, 360, 145, 77, 'SHIELD / ARMOR', `◆ ${world.player.shield}     ♥ ${world.player.lives}`);
  text(ctx, 'SIGNAL ENERGY', 840, 478, 9, '#778eae', 'left', 'Arial,sans-serif', 1.1);
  ctx.fillStyle = '#111a30'; ctx.fillRect(840, 498, 120, 8);
  const readiness = world.energy / 100;
  const bar = readiness > .98 ? '#80f6ff' : '#a789ff';
  ctx.fillStyle = bar; ctx.fillRect(840, 498, 120 * readiness, 8);
  if (readiness >= .98) {
    ctx.shadowColor = bar; ctx.shadowBlur = 15; ctx.fillRect(840, 498, 120, 8); ctx.shadowBlur = 0;
  }
  text(ctx, readiness >= 1 ? 'X / PULSE READY' : `${Math.floor(world.energy)}%  /  X`, 840, 528, 10, readiness >= 1 ? '#80f6ff' : '#a6b3ca');
  text(ctx, 'MOVE  WASD / ARROWS', 840, 574, 9, '#788ba8');
  text(ctx, 'FOCUS  SHIFT', 840, 595, 9, '#788ba8');
  text(ctx, 'PAUSE  P / ESC', 840, 616, 9, '#788ba8');
  text(ctx, 'FLIGHT / DATA', 28, 666, 9, '#7090ae', 'left', 'Arial,sans-serif', 1.25);
  line(ctx, 28, 681, 173, 681, '#40516d', 1, .45);
  text(ctx, 'IONWAKE      2039', 28, 701, 9, '#94abc5');
  text(ctx, 'SCRAPE TO CHARGE', 28, 723, 8, '#7287a3', 'left', 'Arial,sans-serif', .65);
  text(ctx, 'THE CHOIR / THREAT', 827, 666, 9, '#7090ae', 'left', 'Arial,sans-serif', 1.15);
  line(ctx, 827, 681, 972, 681, '#40516d', 1, .45);
  if (b) {
    const pct = b.hp / b.maxHp;
    text(ctx, `PHASE ${b.phase}  /  03`, 840, 703, 10, '#ff9bbc');
    ctx.fillStyle = '#20142b'; ctx.fillRect(840, 724, 120, 6);
    ctx.fillStyle = '#ff5a9c'; ctx.fillRect(840, 724, Math.max(0, 120 * pct), 6);
  } else {
    const waveProgress = world.wave < WAVES.length ? world.waveTime / WAVES[world.wave].seconds : 1;
    text(ctx, 'SIGNAL APPROACHING', 840, 703, 9, '#aabcce');
    ctx.fillStyle = '#121a2b'; ctx.fillRect(840, 724, 120, 5);
    ctx.fillStyle = '#55d7eb'; ctx.fillRect(840, 724, 120 * waveProgress, 5);
  }
  text(ctx, 'AUTOFIRE / HOLD POSITION', 28, 756, 8, '#647999', 'left', 'Arial,sans-serif', .65);
  text(ctx, 'SAFE LANE / PATTERNS REPEAT', 972, 756, 8, '#647999', 'right', 'Arial,sans-serif', .55);
}

function drawPlayer(ctx, world, alpha = 1) {
  const p = world.player;
  if (world.mode !== 'title' && p.invuln > 0 && Math.floor(world.t * 18) % 2 === 0) return;
  ctx.save(); ctx.globalAlpha = alpha;
  if (world.focused) {
    ctx.strokeStyle = '#d9fdff'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(p.x, p.y, 4, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = '#57dbed55'; ctx.beginPath(); ctx.arc(p.x, p.y, 14, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.shadowColor = '#65edff'; ctx.shadowBlur = 19;
  path(ctx, [[p.x,p.y-22],[p.x+13,p.y+13],[p.x+5,p.y+10],[p.x,p.y+16],[p.x-5,p.y+10],[p.x-13,p.y+13]], '#9afaff', '#eaffff', 1);
  ctx.shadowBlur = 0;
  path(ctx, [[p.x,p.y-12],[p.x+4,p.y+8],[p.x,p.y+4],[p.x-4,p.y+8]], '#347f9f');
  path(ctx, [[p.x-8,p.y+16],[p.x-3,p.y+25+Math.sin(world.t*28)*4],[p.x,p.y+18]], '#ff6aab');
  path(ctx, [[p.x+8,p.y+16],[p.x+3,p.y+25+Math.sin(world.t*28+1)*4],[p.x,p.y+18]], '#50eaff');
  ctx.restore();
}

function drawEnemy(ctx, enemy, t) {
  const s = Math.max(.7, enemy.radius / 15);
  ctx.save(); ctx.translate(enemy.x, enemy.y); ctx.scale(s, s);
  const hull = enemy.hit > 0 ? '#efffff' : enemy.kind === 'lancer' ? '#ffd68a' : enemy.kind === 'weaver' ? '#ba9fff' : enemy.kind === 'fan' ? '#ff81ad' : '#f1aacb';
  ctx.shadowColor = hull; ctx.shadowBlur = enemy.hit > 0 ? 18 : 9;
  if (enemy.kind === 'scout') {
    path(ctx, [[0,11],[-12,-8],[-4,-5],[0,-12],[4,-5],[12,-8]], hull, '#fff0f7', 1);
    path(ctx,[[-5,-2],[0,7],[5,-2]],'#752d60');
  } else if (enemy.kind === 'fan') {
    path(ctx,[[-16,-5],[-8,-12],[0,-6],[8,-12],[16,-5],[9,7],[0,11],[-9,7]],hull,'#ffdeeb');
    line(ctx,-10,0,10,0,'#501c53',2);
  } else if (enemy.kind === 'weaver') {
    path(ctx,[[0,-12],[9,-4],[13,4],[0,12],[-13,4],[-9,-4]],hull,'#e7d8ff');
    path(ctx,[[0,-7],[4,1],[0,7],[-4,1]],'#422c83');
  } else {
    path(ctx,[[0,-15],[11,-7],[8,5],[0,13],[-8,5],[-11,-7]],hull,'#fff0cb');
    line(ctx,-6,-4,6,-4,'#6f4622',2);
    ctx.save();ctx.rotate(t*.4);line(ctx,-13,0,13,0,'#ffd68a',1,.6);ctx.restore();
  }
  ctx.restore();
  ctx.fillStyle = '#ffffff26'; ctx.fillRect(enemy.x - 12, enemy.y + enemy.radius + 3, 24, 2);
  ctx.fillStyle = '#ffc0dc'; ctx.fillRect(enemy.x - 12, enemy.y + enemy.radius + 3, 24 * enemy.hp / enemy.maxHp, 2);
}

function drawBoss(ctx, world) {
  const b = world.boss;
  if (!b) return;
  const phaseColor = b.phase === 2 ? '#b59aff' : b.phase === 3 ? '#ff729e' : '#80f6ff';
  ctx.save(); ctx.translate(b.x, b.y);
  const pulse = 1 + Math.sin(b.age * 2.2) * .035;
  ctx.scale(pulse, pulse);
  ctx.shadowColor = b.hit ? '#fff' : phaseColor; ctx.shadowBlur = b.hit ? 30 : 22;
  for (let side of [-1,1]) {
    ctx.save(); ctx.scale(side,1);
    path(ctx,[[0,-4],[20,-24],[66,-20],[111,-7],[101,12],[57,25],[17,14]],'#1a2743',phaseColor,1.5);
    path(ctx,[[19,-6],[46,-14],[76,-9],[95,-3],[71,2],[41,4]],'#37506c','#9cf7ff77',1);
    path(ctx,[[34,9],[64,14],[88,11],[57,20],[35,17]],'#6c345e','#ff9eb8',1);
    glowCircle(ctx,69,4,3.4,b.phase===3?'#ffb27c':'#8fffff',1,12);
    for(let k=0;k<4;k++)line(ctx,83+k*5,4,93+k*5,7+k*2,phaseColor,1,.36);
    ctx.restore();
  }
  ctx.beginPath(); ctx.ellipse(0,3,35,26,0,0,Math.PI*2);
  ctx.fillStyle='#101b34';ctx.fill();ctx.lineWidth=2;ctx.strokeStyle=phaseColor;ctx.stroke();
  ctx.beginPath();ctx.ellipse(0,3,26,18,b.age*.24,0,Math.PI*2);ctx.strokeStyle='#effdff';ctx.lineWidth=1;ctx.stroke();
  glowCircle(ctx,0,3,11,phaseColor,.86,22);
  glowCircle(ctx,0,3,4,'#ffffff',.95,11);
  for (const side of [-1,1]) {
    path(ctx,[[side*12,20],[side*22,34],[side*38,38],[side*30,24]],'#52618b',phaseColor,1);
    if (b.phase === 3) {
      ctx.save();ctx.translate(side*78,4);ctx.rotate(Math.sin(b.age*4+side)*.25);
      ctx.beginPath();ctx.ellipse(0,0,12,17,0,0,Math.PI*2);ctx.strokeStyle='#ffd68a';ctx.lineWidth=2;ctx.stroke();
      glowCircle(ctx,0,0,3,'#ffe6aa',1,12);ctx.restore();
    }
  }
  ctx.restore();
  if (b.transition > 0 && b.y > 80) {
    ctx.save(); ctx.globalAlpha = b.transition / 1.4;
    ctx.strokeStyle = '#ffffff';ctx.lineWidth=2;
    ctx.beginPath();ctx.arc(b.x,b.y,75+(1.4-b.transition)*75,0,Math.PI*2);ctx.stroke();ctx.restore();
  }
}

function drawTitle(ctx, world) {
  ctx.save();ctx.fillStyle=world.boss?'#04081888':'#040818ba';ctx.fillRect(X+17,Y+42,W-34,262);
  ctx.strokeStyle='#47748999';ctx.lineWidth=1;ctx.strokeRect(X+18.5,Y+43.5,W-37,260);
  text(ctx,'AN ORIGINAL ARCADE SIGNAL',500,163,10,'#a9c7dc','center','Arial,sans-serif',3.3);
  ctx.shadowColor='#5feeff';ctx.shadowBlur=24;
  text(ctx,'IONWAKE',500,218,63,'#ecfdff','center','Arial,sans-serif',11);
  ctx.shadowBlur=0;
  line(ctx,300,261,700,261,'#72e8fb',1,.6);
  text(ctx,'GRAZE THE CHOIR.',500,294,16,'#82edf7','center','Arial,sans-serif',3.5);
  text(ctx,'CHARGE A PULSE. BREAK THE SIGNAL.',500,325,12,'#c3d4e4','center','Arial,sans-serif',1.6);
  text(ctx,'WAVE 06 / THE CHOIR — THREE PHASES, PATTERNS ALWAYS OPEN A LANE.',500,362,10,'#92a6c1','center','Arial,sans-serif',.72);
  text(ctx,'WASD / ARROWS MOVE     SHIFT FOCUSES     X FIRES A FULL PULSE',500,389,10,'#9eafc5','center','Arial,sans-serif',.55);
  ctx.globalAlpha=.82;
  for(let i=0;i<5;i++){
    const xx=337+i*81;
    glowCircle(ctx,xx,434,3,'#ffc4dc',.7,9);
    ctx.beginPath();ctx.arc(xx,434,14+(i%2)*4,0,Math.PI*2);ctx.strokeStyle='#ffa4c733';ctx.lineWidth=1;ctx.stroke();
  }
  ctx.globalAlpha=1;
  ctx.fillStyle='#101d30cc';ctx.fillRect(300,466,400,39);
  text(ctx,'PRESS ENTER   /   CLICK TO ENGAGE',500,486,12,'#80f6ff','center','Arial,sans-serif',2);
  text(ctx,`PERSONAL BEST  ${scoreText(world.best)}`,500,547,10,'#788ca5','center','monospace',1.1);
  text(ctx,'REPEAT THE LANE. RISK THE GRAZE.',500,584,9,'#677d99','center','Arial,sans-serif',1.45);
  ctx.restore();
}

function drawShots(ctx, world) {
  ctx.save();ctx.globalCompositeOperation='lighter';
  for (const s of world.shots) {
    ctx.shadowColor='#67edff';ctx.shadowBlur=12;
    ctx.fillStyle='#dcffff';ctx.fillRect(s.x-1.5,s.y-8,3,13);
  }
  ctx.restore();
  for (const b of world.bullets) {
    ctx.save();ctx.globalAlpha=.45;line(ctx,b.x-b.vx*.035,b.y-b.vy*.035,b.x,b.y,b.color,1.4,.5);ctx.restore();
    glowCircle(ctx,b.x,b.y,b.radius,b.color,.78,8);
    glowCircle(ctx,b.x,b.y,1.7,'#fff',.95,2);
  }
  for (const p of world.pickups) {
    const hue=p.kind==='weapon'?'#80f6ff':p.kind==='shield'?'#b49aff':'#ffd68a';
    ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.age*1.3);
    ctx.shadowColor=hue;ctx.shadowBlur=12;ctx.strokeStyle=hue;ctx.lineWidth=2;
    ctx.strokeRect(-8,-8,16,16);ctx.rotate(-p.age*2.6);
    text(ctx,p.kind==='weapon'?'W':p.kind==='shield'?'S':'+',0,0,11,'#fff','center','Arial,sans-serif');ctx.restore();
  }
  for (const p of world.particles) {
    ctx.globalAlpha=Math.max(0,p.life/p.maxLife);
    ctx.fillStyle=p.color;ctx.fillRect(p.x-p.size/2,p.y-p.size/2,p.size,p.size);
  }
  ctx.globalAlpha=1;
  for (const l of world.labels) {
    ctx.globalAlpha=Math.min(1,l.life*1.4);
    text(ctx,l.text,l.x,l.y,11,l.color,'center','Arial,sans-serif',.7);
  }
  ctx.globalAlpha=1;
}

function drawBanner(ctx,world) {
  if (world.bannerTime<=0 || world.mode==='title') return;
  const alpha=Math.min(1,world.bannerTime*1.6);
  ctx.save();ctx.globalAlpha=alpha;
  line(ctx,335,160,438,160,'#80f6ff',1,.55);line(ctx,562,160,665,160,'#80f6ff',1,.55);
  text(ctx,world.banner,500,160,16,world.banner==='THE CHOIR'?'#ffb2ce':'#9ef5fb','center','Arial,sans-serif',3.5);
  ctx.restore();
}

function drawStartFooter(ctx, world) {
  if(world.mode==='title')return;
  text(ctx,'AUTOFIRE   /   FIND THE PATTERN   /   NEAR MISS = ENERGY',500,746,9,'#7289a7','center','Arial,sans-serif',1.12);
  if(world.mode==='paused'){
    ctx.fillStyle='#06091b9a';ctx.fillRect(X,Y,W,H);
    ctx.strokeStyle='#9ef7ff';ctx.strokeRect(339,345,322,105);
    text(ctx,'FLIGHT PAUSED',500,384,23,'#e2fbff','center','Arial,sans-serif',4);
    text(ctx,'P / ESC TO RETURN',500,418,10,'#9baec8','center','Arial,sans-serif',1.8);
  }
  if(world.flash>0){ctx.globalAlpha=world.flash*3;ctx.fillStyle='#ff5079';ctx.fillRect(X,Y,W,H);ctx.globalAlpha=1;}
}

export function drawGame(ctx, world) {
  ctx.save();
  ctx.clearRect(0,0,1000,800);
  drawBackground(ctx,world);
  if(world.shake>0){ctx.translate((Math.sin(world.t*80)*world.shake*7),Math.cos(world.t*68)*world.shake*5);}
  ctx.save();ctx.beginPath();ctx.rect(X,Y,W,H);ctx.clip();
  ctx.translate(X,Y);ctx.scale(W/WIDTH,H/HEIGHT);
  drawShots(ctx,world);
  for(const e of world.enemies)drawEnemy(ctx,e,world.t);
  drawBoss(ctx,world);
  drawPlayer(ctx,world,world.mode==='title'?.76:1);
  ctx.restore();
  drawSidePanels(ctx,world);
  drawBanner(ctx,world);
  if(world.mode==='title')drawTitle(ctx,world);
  drawStartFooter(ctx,world);
  ctx.restore();
}

export function mockBoss(world) {
  world.mode='title';world.boss={...world.boss,x:240,y:210,hp:510,maxHp:840,phase:2,age:8,fire:1,fan:1,ring:3,hit:0,transition:0,tell:0};
  world.player.x=240;world.player.y=565;
  world.wave=5;world.score=0;world.combo=1;world.chain=0;world.graze=0;world.pulses=0;world.kills=0;world.energy=84;
  for(let i=0;i<12;i++){
    const a=i*Math.PI/6;
    world.bullets.push({x:240+Math.cos(a)*180,y:315+Math.sin(a)*120,vx:Math.cos(a)*55,vy:65+Math.sin(a)*20,radius:5,color:'#ff6aab',grazed:false,age:1});
  }
  return world;
}
