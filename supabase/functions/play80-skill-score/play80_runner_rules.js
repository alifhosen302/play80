(function (root, factory) {
  const rules = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = rules;
  else root.Play80Runner = rules;
})(globalThis, function () {
  'use strict';
  const STEP = 1 / 60;
  const profiles = {
    temple: ['barrier', 'arch', 'gap'],
    subway: ['train', 'barrier', 'arch'],
    coinrun: ['barrier', 'gap'],
  };

  function start(game, seed) {
    if (!Object.hasOwn(profiles, game)) throw new RangeError('Unknown runner');
    return {game, seed: seed >>> 0, distance: 0, lane: 1, lift: 0, velocity: 0,
      slide: 0, shield: 0, magnet: 0, stumble: 0, strikes: 0, coins: 0,
      objects: [], nextSpawn: 30, status: 'running'};
  }

  function random(state, max) {
    state.seed = (Math.imul(1664525, state.seed) + 1013904223) >>> 0;
    return Math.floor(state.seed / 4294967296 * max);
  }

  function input(state, action) {
    if (state.status !== 'running') return;
    if (action === 'left' || action === 'right') {
      state.lane = Math.max(0, Math.min(2, state.lane + (action === 'left' ? -1 : 1)));
    } else if (action === 'jump' && state.lift === 0 && state.velocity === 0) {
      state.slide = 0;
      state.velocity = 290;
    } else if (action === 'slide' && state.lift === 0 && state.velocity === 0) {
      state.slide = 0.68;
    }
  }

  function spawn(state) {
    const roll = random(state, 12);
    const kinds = profiles[state.game];
    const kind = roll < 4 ? 'coin' : roll === 4 ? 'shield'
      : roll === 5 ? 'magnet' : kinds[random(state, kinds.length)];
    state.objects.push({kind, lane: random(state, 3), distance: state.nextSpawn + 76});
    state.nextSpawn += 22 + random(state, 10);
  }

  function resolve(state, object) {
    if (object.kind === 'coin' && (object.lane === state.lane || state.magnet > 0)) {
      state.coins++;
      return 'coin';
    }
    if (object.lane !== state.lane) return null;
    if (object.kind === 'shield' || object.kind === 'magnet') {
      state[object.kind] = 8;
      return 'power';
    }
    if (object.kind === 'coin') return null;
    if (object.kind === 'arch' && state.slide > 0) return null;
    if (object.kind === 'barrier' && state.lift >= 28) return null;
    if (object.kind === 'gap' && state.lift >= 35) return null;
    if (state.shield > 0) {
      state.shield = 0;
      return 'shield';
    }
    if (state.game === 'temple' && object.kind !== 'gap' && state.strikes === 0) {
      state.strikes++;
      state.stumble = 2.5;
      return 'stumble';
    }
    state.status = 'ended';
    return 'crash';
  }

  function step(state) {
    if (state.status !== 'running') return null;
    const speed = (23 + Math.min(22, state.distance / 95)) * (state.stumble > 0 ? 0.65 : 1);
    state.distance += speed * STEP;
    for (const timer of ['slide', 'shield', 'magnet', 'stumble']) {
      state[timer] = Math.max(0, state[timer] - STEP);
    }
    if (state.velocity !== 0 || state.lift !== 0) {
      state.lift += state.velocity * STEP;
      state.velocity -= 780 * STEP;
      if (state.lift <= 0) { state.lift = 0; state.velocity = 0; }
    }
    if (state.distance >= state.nextSpawn) spawn(state);
    let event = null;
    while (state.objects.length && state.objects[0].distance <= state.distance) {
      event = resolve(state, state.objects.shift()) || event;
      if (state.status === 'ended') break;
    }
    return event;
  }

  const score = state => Math.floor(state.distance) + state.coins * 20;
  return {STEP, start, input, step, score};
});
