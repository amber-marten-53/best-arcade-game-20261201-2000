export function createSound() {
  let context = null;
  let enabled = false;
  let lastGraze = -1;
  let melodyTimer = 0;
  let melodyIndex = 0;
  const ensureContext = () => {
    if (!context) {
      const Audio = globalThis.AudioContext || globalThis.webkitAudioContext;
      if (Audio) context = new Audio();
    }
    if (context?.state === 'suspended') void context.resume();
    return context;
  };
  const tone = (frequency, duration, type = 'sine', volume = 0.026, bend = 0) => {
    const c = ensureContext();
    if (!enabled || !c) return;
    const oscillator = c.createOscillator();
    const gain = c.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, c.currentTime);
    if (bend) oscillator.frequency.exponentialRampToValueAtTime(Math.max(24, frequency + bend), c.currentTime + duration);
    gain.gain.setValueAtTime(volume, c.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + duration);
    oscillator.connect(gain); gain.connect(c.destination);
    oscillator.start(); oscillator.stop(c.currentTime + duration + .01);
  };
  const startMusic = () => {
    if (!enabled || melodyTimer) return;
    const notes = [220, 293.66, 329.63, 440, 392, 329.63, 246.94, 293.66];
    melodyTimer = globalThis.setInterval(() => {
      if (!enabled) return;
      const note = notes[melodyIndex++ % notes.length];
      tone(note, .56, 'triangle', .008);
      if (melodyIndex % 4 === 1) tone(note / 2, .9, 'sine', .009);
    }, 580);
  };
  const stopMusic = () => { if (melodyTimer) globalThis.clearInterval(melodyTimer); melodyTimer = 0; };
  return {
    get enabled() { return enabled; },
    toggle() {
      enabled = !enabled;
      if (enabled) { ensureContext(); melodyIndex=0; startMusic(); tone(660,.09,'sine',.03,180); }
      else stopMusic();
      return enabled;
    },
    unlock() { if (enabled) { ensureContext(); startMusic(); } },
    play(events, now) {
      if (!enabled) return;
      if (events.includes('pulse')) { tone(90,.7,'sawtooth',.09,650); tone(440,.5,'sine',.045,-270); return; }
      if (events.includes('hit')) tone(110,.2,'triangle',.05,-80);
      else if (events.includes('shield')) tone(230,.14,'sine',.03,-90);
      if (events.includes('phase')) { tone(330,.35,'sine',.04,330); tone(510,.5,'triangle',.025,-150); }
      else if (events.includes('boss')) tone(146,.8,'triangle',.055,280);
      else if (events.includes('victory')) { tone(523,.6,'sine',.035,220); tone(659,.75,'sine',.025,260); }
      if (events.includes('wave')) tone(400,.12,'triangle',.022,160);
      if (events.includes('graze') && now - lastGraze > .17) { tone(740,.065,'sine',.012,280); lastGraze=now; }
      if (events.includes('kill')) tone(185,.07,'triangle',.018,95);
      if (events.includes('pickup')) tone(610,.13,'sine',.026,180);
    },
  };
}
