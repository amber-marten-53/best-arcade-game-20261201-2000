import { fireBullet, aimedFan, label } from './world.js';

export const CHOIR_PHASES = ['ANTIPHON', 'DISSONANCE', 'LAST REFRAIN'];

export function createBoss() {
  return { x: 240, y: -70, hp: 840, maxHp: 840, age: 0, phase: 1, fire: 1.4, fan: 2.4, ring: 0, hit: 0, transition: 0, tell: 0 };
}

export function bossPhase(hp, maximum = 840) {
  return hp > maximum * 2 / 3 ? 1 : hp > maximum / 3 ? 2 : 3;
}

export function updateBoss(world, dt) {
  const b = world.boss;
  b.age += dt;
  b.hit = Math.max(0, b.hit - dt);
  b.transition = Math.max(0, b.transition - dt);
  b.y += (105 - b.y) * Math.min(1, dt * 1.8);
  b.x = 240 + Math.sin(b.age * (0.45 + b.phase * 0.05)) * (70 + b.phase * 12);
  const next = bossPhase(b.hp, b.maxHp);
  if (next !== b.phase) {
    b.phase = next;
    b.transition = 1.4;
    b.fire = 1;
    b.fan = 1.6;
    world.bullets.length = 0;
    world.energy = Math.min(100, world.energy + 25);
    world.banner = CHOIR_PHASES[next - 1];
    world.bannerTime = 2.2;
    label(world, `PHASE ${next} / 3`, b.x, b.y + 55, '#ffd68a');
    world.events.push('phase');
  }
  if (b.y < 80 || b.transition > 0) return;
  b.fire -= dt;
  b.fan -= dt;
  b.tell = b.fan < 0.55 ? 1 - b.fan / 0.55 : 0;
  if (b.fire <= 0) {
    b.ring++;
    const count = 18 + b.phase * 4;
    const rotation = b.ring * 0.19;
    // Two omitted spokes form moving corridors through each ring.
    for (let i = 0; i < count; i++) {
      if (i === b.ring % count || i === (b.ring + 1) % count) continue;
      const a = i / count * Math.PI * 2 + rotation;
      fireBullet(world, b.x, b.y + 12, a, 87 + b.phase * 13, 4.5, b.phase === 2 ? '#a789ff' : '#ff6aab');
    }
    b.fire += b.phase === 3 ? 0.64 : b.phase === 2 ? 0.85 : 1.08;
  }
  if (b.fan <= 0) {
    const count = b.phase === 3 ? 7 : 5;
    aimedFan(world, { x: b.x - 56, y: b.y + 23 }, count, 0.14, 145 + b.phase * 8, '#ffd68a');
    aimedFan(world, { x: b.x + 56, y: b.y + 23 }, count, 0.14, 145 + b.phase * 8, '#ffd68a');
    b.fan += b.phase === 3 ? 1.65 : 2.3;
  }
}
