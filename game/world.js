import { WIDTH, HEIGHT, WAVES, ENEMIES, MAX_ENERGY, clamp, random, distance2 } from './constants.js';
import { updateBoss, createBoss } from './patterns.js';

export function createWorld(seed = 0x10a7e) {
  return {
    seed: seed >>> 0, rng: (seed >>> 0) || 1, mode: 'title', t: 0, tick: 0,
    wave: 0, waveTime: 0, spawnClock: 0.8, spawnCount: 0, nextId: 1,
    player: { x: 240, y: 540, radius: 3, lives: 3, shield: 1, weapon: 1, invuln: 1.5, fire: 0 },
    enemies: [], bullets: [], shots: [], pickups: [], particles: [], labels: [],
    boss: null, score: 0, best: 0, combo: 1, chain: 0, comboTime: 0,
    energy: 35, graze: 0, kills: 0, pulses: 0, maxCombo: 1,
    pulseAge: 20, shake: 0, flash: 0, events: [], focused: false,
    banner: 'FIRST CONTACT', bannerTime: 3, result: null,
  };
}

export function startWorld(previous, seed = previous.seed) {
  const next = createWorld(seed);
  next.mode = 'playing';
  next.best = previous.best;
  return next;
}

export function pauseWorld(world) {
  if (world.mode === 'playing') world.mode = 'paused';
  else if (world.mode === 'paused') world.mode = 'playing';
}

export function label(world, text, x, y, color = '#80f6ff') {
  world.labels.push({ text, x, y, color, life: 1.35, maxLife: 1.35 });
}

export function burst(world, x, y, color, count = 16) {
  for (let i = 0; i < count; i++) {
    const a = random(world) * Math.PI * 2;
    const speed = 30 + random(world) * 160;
    const life = 0.25 + random(world) * 0.55;
    world.particles.push({ x, y, vx: Math.cos(a) * speed, vy: Math.sin(a) * speed, life, maxLife: life, color, size: 1 + random(world) * 2 });
  }
  if (world.particles.length > 360) world.particles.splice(0, world.particles.length - 360);
}

export function fireBullet(world, x, y, angle, speed, radius = 4, color = '#ff5a9c') {
  world.bullets.push({ id: world.nextId++, x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, radius, color, grazed: false, age: 0 });
}

export function aimedFan(world, source, count, spread, speed, color) {
  const aim = Math.atan2(world.player.y - source.y, world.player.x - source.x);
  for (let i = 0; i < count; i++) {
    fireBullet(world, source.x, source.y, aim + (i - (count - 1) / 2) * spread, speed, 4, color);
  }
}

export function spawnEnemy(world, kind, x = 40 + random(world) * 400, y = -28) {
  const spec = ENEMIES[kind];
  const enemy = { id: world.nextId++, kind, x, y, originX: x, age: 0, hp: spec.hp, maxHp: spec.hp, radius: spec.radius, fire: 0.8 + random(world) * 0.6, hit: 0 };
  world.enemies.push(enemy);
  return enemy;
}

export function rewardKill(world, enemy) {
  if (enemy.dead) return;
  enemy.dead = true;
  world.kills++;
  world.chain++;
  world.combo = Math.min(16, 1 + Math.floor(world.chain / 3));
  world.maxCombo = Math.max(world.maxCombo, world.combo);
  world.comboTime = 4;
  const points = ENEMIES[enemy.kind].points * world.combo;
  world.score += points;
  world.energy = Math.min(MAX_ENERGY, world.energy + 2.5);
  label(world, `+${points}`, enemy.x, enemy.y, '#ffd68a');
  burst(world, enemy.x, enemy.y, '#ff8bb3', 20);
  world.events.push('kill');
  // A reliable weapon drop every fifth kill makes progression independent of luck.
  if (world.kills % 5 === 0 || random(world) < 0.15) {
    const kind = world.kills % 5 === 0 ? 'weapon' : world.kills % 7 === 0 ? 'shield' : 'energy';
    world.pickups.push({ x: enemy.x, y: enemy.y, kind, age: 0 });
  }
}

export function collect(world, item) {
  const p = world.player;
  if (item.kind === 'weapon') {
    p.weapon = Math.min(3, p.weapon + 1);
    world.score += 300 * world.combo;
    label(world, `WEAPON ${['', 'I', 'II', 'III'][p.weapon]}`, p.x, p.y - 28, '#80f6ff');
  } else if (item.kind === 'shield') {
    p.shield = Math.min(3, p.shield + 1);
    label(world, 'SHIELD +', p.x, p.y - 28, '#a789ff');
  } else {
    world.energy = Math.min(MAX_ENERGY, world.energy + 22);
    label(world, '+22 ENERGY', p.x, p.y - 28, '#ffd68a');
  }
  item.dead = true;
  burst(world, item.x, item.y, '#80f6ff', 16);
  world.events.push('pickup');
}

export function damagePlayer(world) {
  const p = world.player;
  if (p.invuln > 0 || world.mode !== 'playing') return false;
  p.invuln = 1.65;
  world.chain = 0;
  world.combo = 1;
  world.comboTime = 0;
  world.shake = 0.45;
  world.flash = 0.12;
  if (p.shield > 0) {
    p.shield--;
    label(world, 'SHIELD BROKEN', p.x, p.y - 30, '#a789ff');
    world.events.push('shield');
  } else {
    p.lives--;
    p.weapon = Math.max(1, p.weapon - 1);
    burst(world, p.x, p.y, '#ff5a9c', 28);
    world.events.push('hit');
  }
  // The recovery pocket prevents one dense pattern from taking multiple lives.
  world.bullets = world.bullets.filter(b => distance2(b, p) > 100 * 100);
  if (p.lives <= 0) finishWorld(world, false);
  return true;
}

export function pulse(world) {
  if (world.mode !== 'playing' || world.energy < MAX_ENERGY) return false;
  world.score += world.bullets.length * 15 * world.combo;
  world.energy = 0;
  world.pulses++;
  world.pulseAge = 0;
  world.shake = 0.25;
  world.bullets.length = 0;
  world.player.invuln = Math.max(1, world.player.invuln);
  for (const e of world.enemies) {
    e.hp -= 12;
    e.hit = 0.15;
    if (e.hp <= 0) rewardKill(world, e);
  }
  if (world.boss) world.boss.hp = Math.max(0, world.boss.hp - 55);
  label(world, 'ION PULSE', world.player.x, world.player.y - 50, '#80f6ff');
  world.events.push('pulse');
  return true;
}

export function finishWorld(world, victory) {
  if (world.mode === 'results') return;
  if (victory) world.score += 25000 + world.player.lives * 4000;
  world.mode = 'results';
  world.best = Math.max(world.best, world.score);
  world.result = { victory, score: world.score, graze: world.graze, kills: world.kills, pulses: world.pulses, combo: world.maxCombo, seconds: world.t };
  world.events.push(victory ? 'victory' : 'defeat');
}

function movePlayer(world, input, dt) {
  const p = world.player;
  world.focused = Boolean(input.focus);
  const speed = world.focused ? 135 : 300;
  let dx = Number(input.right || false) - Number(input.left || false);
  let dy = Number(input.down || false) - Number(input.up || false);
  const keyboard = dx !== 0 || dy !== 0;
  if (!keyboard && input.pointer) {
    dx = input.pointer.x - p.x;
    dy = input.pointer.y - p.y;
    const length = Math.hypot(dx, dy);
    if (length > 0) {
      const travel = Math.min(length, speed * dt);
      p.x += dx / length * travel;
      p.y += dy / length * travel;
    }
  } else if (keyboard) {
    const length = Math.hypot(dx, dy);
    p.x += dx / length * speed * dt;
    p.y += dy / length * speed * dt;
  }
  p.x = clamp(p.x, 14, WIDTH - 14);
  p.y = clamp(p.y, 24, HEIGHT - 20);
  p.invuln = Math.max(0, p.invuln - dt);
  p.fire -= dt;
  if (p.fire <= 0) {
    p.fire += 0.11;
    const lanes = p.weapon === 3 ? [-0.14, -0.07, 0, 0.07, 0.14] : p.weapon === 2 ? [-0.07, 0, 0.07] : [0];
    for (const angle of lanes) {
      world.shots.push({ x: p.x + Math.sin(angle) * 32, y: p.y - 20, vx: Math.sin(angle) * 560, vy: -Math.cos(angle) * 560, damage: 1, dead: false });
    }
    world.events.push('shot');
  }
}

function advanceWave(world, dt) {
  if (world.wave >= WAVES.length) {
    if (!world.boss) {
      world.boss = createBoss();
      world.banner = 'THE CHOIR';
      world.bannerTime = 3;
      world.bullets.length = 0;
      world.enemies.length = 0;
      world.events.push('boss');
    }
    return;
  }
  const spec = WAVES[world.wave];
  world.waveTime += dt;
  world.spawnClock -= dt;
  if (world.spawnClock <= 0 && world.waveTime < spec.seconds - 2) {
    const kind = spec.mix[world.spawnCount % spec.mix.length];
    const column = (world.spawnCount * 137.5 + 60) % 380 + 50;
    spawnEnemy(world, kind, column);
    if (world.wave >= 3 && world.spawnCount % 3 === 0) spawnEnemy(world, 'scout', WIDTH - column);
    world.spawnCount++;
    world.spawnClock += spec.interval;
  }
  if (world.waveTime >= spec.seconds) {
    world.wave++;
    world.waveTime = 0;
    world.spawnClock = 1;
    world.energy = Math.min(MAX_ENERGY, world.energy + 15);
    if (world.wave < WAVES.length) {
      world.banner = WAVES[world.wave].name;
      world.bannerTime = 2.8;
      world.events.push('wave');
    }
  }
}

function updateEnemies(world, dt) {
  for (const e of world.enemies) {
    const spec = ENEMIES[e.kind];
    e.age += dt;
    e.hit = Math.max(0, e.hit - dt);
    e.y += spec.speed * dt;
    if (e.kind === 'weaver') e.x = clamp(e.originX + Math.sin(e.age * 2.3) * 68, 23, WIDTH - 23);
    else if (e.kind === 'scout') e.x = clamp(e.originX + Math.sin(e.age * 1.2) * 24, 20, WIDTH - 20);
    e.fire -= dt;
    if (e.fire <= 0 && e.y > 12 && e.y < HEIGHT - 110) {
      e.fire += spec.cooldown;
      if (e.kind === 'scout') aimedFan(world, e, 1, 0, 139 + world.wave * 5, '#ff5a9c');
      if (e.kind === 'fan') aimedFan(world, e, 5, 0.22, 110 + world.wave * 5, '#ff8fb8');
      if (e.kind === 'weaver') aimedFan(world, e, 3, 0.15, 136 + world.wave * 6, '#a789ff');
      if (e.kind === 'lancer') {
        for (let j = 0; j < 10; j++) fireBullet(world, e.x, e.y, j * Math.PI / 5 + e.age * 0.3, 102, 4.5, '#ffd68a');
      }
    }
    if (!e.dead && distance2(e, world.player) < (e.radius + 3) ** 2) damagePlayer(world);
  }
  world.enemies = world.enemies.filter(e => !e.dead && e.y < HEIGHT + 40);
}

function updateProjectiles(world, dt) {
  for (const shot of world.shots) {
    shot.x += shot.vx * dt;
    shot.y += shot.vy * dt;
    for (const e of world.enemies) {
      if (!e.dead && distance2(shot, e) < (e.radius + 5) ** 2) {
        e.hp -= shot.damage;
        e.hit = 0.08;
        shot.dead = true;
        if (e.hp <= 0) rewardKill(world, e);
        break;
      }
    }
    const b = world.boss;
    if (!shot.dead && b && b.y > 30 && Math.abs(shot.x - b.x) < 62 && Math.abs(shot.y - b.y) < 37) {
      b.hp = Math.max(0, b.hp - shot.damage);
      b.hit = 0.06;
      shot.dead = true;
    }
  }
  world.shots = world.shots.filter(s => !s.dead && s.y > -25 && s.x > -15 && s.x < WIDTH + 15);
  for (const b of world.bullets) {
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    b.age += dt;
    const d = distance2(b, world.player);
    if (d < (b.radius + world.player.radius) ** 2) {
      if (damagePlayer(world)) b.dead = true;
    } else if (!b.grazed && d < (b.radius + 22) ** 2 && world.player.invuln <= 0) {
      b.grazed = true;
      world.graze++;
      world.score += 25 * world.combo;
      world.energy = Math.min(MAX_ENERGY, world.energy + 3);
      burst(world, b.x, b.y, '#80f6ff', 3);
      world.events.push('graze');
    }
  }
  world.bullets = world.bullets.filter(b => !b.dead && b.x > -30 && b.x < WIDTH + 30 && b.y > -60 && b.y < HEIGHT + 35 && b.age < 12);
}

export function stepWorld(world, input = {}, dt = 1 / 60) {
  if (world.mode !== 'playing') return;
  dt = clamp(dt, 0, 1 / 20);
  world.events.length = 0;
  world.t += dt;
  world.tick++;
  world.pulseAge += dt;
  world.shake = Math.max(0, world.shake - dt);
  world.flash = Math.max(0, world.flash - dt);
  world.bannerTime = Math.max(0, world.bannerTime - dt);
  world.comboTime = Math.max(0, world.comboTime - dt);
  if (world.comboTime === 0) { world.chain = 0; world.combo = 1; }
  movePlayer(world, input, dt);
  if (input.pulse) pulse(world);
  advanceWave(world, dt);
  updateEnemies(world, dt);
  if (world.boss) updateBoss(world, dt);
  updateProjectiles(world, dt);
  for (const item of world.pickups) {
    item.age += dt;
    const d = Math.sqrt(distance2(item, world.player));
    if (d < 105 && d > 0) {
      item.x += (world.player.x - item.x) / d * 165 * dt;
      item.y += (world.player.y - item.y) / d * 165 * dt;
    } else item.y += 51 * dt;
    if (d < 23) collect(world, item);
  }
  world.pickups = world.pickups.filter(item => !item.dead && item.y < HEIGHT + 30);
  for (const p of world.particles) { p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt; }
  world.particles = world.particles.filter(p => p.life > 0);
  for (const l of world.labels) { l.y -= 22 * dt; l.life -= dt; }
  world.labels = world.labels.filter(l => l.life > 0);
  if (world.boss?.hp === 0 && world.mode === 'playing') {
    burst(world, world.boss.x, world.boss.y, '#ffd68a', 80);
    finishWorld(world, true);
  }
}
