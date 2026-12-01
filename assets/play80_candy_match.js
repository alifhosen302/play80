/* Original Candy Match rules shared by the local renderer and deterministic tests. */
(function (root, factory) {
  const engine = factory();
  if (typeof module === 'object' && module.exports) module.exports = engine;
  else root.PLAY80Candy = engine;
})(typeof globalThis === 'undefined' ? this : globalThis, function () {
  'use strict';

  const SIZE = 8;
  const CELLS = SIZE * SIZE;
  const COLORS = 6;
  const MAX_CASCADES = 32;
  const LEVELS = [
    { moves: 24, targetScore: 750, collectColor: null, collectCount: 0, layers: {} },
    { moves: 23, targetScore: 900, collectColor: 0, collectCount: 12, layers: {} },
    { moves: 22, targetScore: 1050, collectColor: 2, collectCount: 12, layers: { 27: 1, 28: 1, 35: 1, 36: 1 } },
    { moves: 23, targetScore: 1300, collectColor: 4, collectCount: 15, layers: { 18: 1, 21: 1, 27: 2, 28: 2, 35: 2, 36: 2, 42: 1, 45: 1 } },
  ].map(level => Object.freeze({ ...level, layers: Object.freeze(level.layers) }));
  Object.freeze(LEVELS);

  const rowOf = i => Math.floor(i / SIZE);
  const colOf = i => i % SIZE;
  const regular = color => ({ color, special: null });

  function randomIndex(state, length) {
    let bits = state.rngState;
    bits ^= bits << 13;
    bits ^= bits >>> 17;
    bits ^= bits << 5;
    state.rngState = bits >>> 0;
    return Math.floor((state.rngState / 4294967296) * length);
  }

  function findRuns(board) {
    const runs = [];
    for (const direction of ['row', 'column']) {
      const stride = direction === 'row' ? 1 : SIZE;
      for (let line = 0; line < SIZE; line++) {
        const origin = direction === 'row' ? line * SIZE : line;
        for (let cursor = 0; cursor < SIZE;) {
          const first = origin + cursor * stride;
          const color = board[first]?.color;
          let end = cursor + 1;
          while (color != null && end < SIZE && board[origin + end * stride]?.color === color) end++;
          if (end - cursor >= 3) {
            const cells = Array.from({ length: end - cursor }, (_, step) => first + step * stride);
            runs.push({ direction, color, cells });
          }
          cursor = end;
        }
      }
    }
    return runs;
  }

  function pairedSpecials(a, b) {
    return a.special === 'prism' || b.special === 'prism' || (a.special && b.special);
  }

  function findLegalSwap(board) {
    for (let first = 0; first < CELLS; first++) {
      const neighbors = [];
      if (colOf(first) < SIZE - 1) neighbors.push(first + 1);
      if (rowOf(first) < SIZE - 1) neighbors.push(first + SIZE);
      for (const second of neighbors) {
        const a = board[first];
        const b = board[second];
        if (pairedSpecials(a, b)) return [first, second];
        if (a.color === b.color) continue;
        const changed = board.slice();
        changed[first] = b;
        changed[second] = a;
        if (findRuns(changed).some(run => run.cells.includes(first) || run.cells.includes(second))) return [first, second];
      }
    }
    return null;
  }

  function freshBoard(state) {
    for (let attempt = 0; attempt < 24; attempt++) {
      const board = [];
      for (let i = 0; i < CELLS; i++) {
        const choices = [];
        for (let color = 0; color < COLORS; color++) {
          const triplesLeft = colOf(i) > 1 && board[i - 1].color === color && board[i - 2].color === color;
          const triplesUp = rowOf(i) > 1 && board[i - SIZE].color === color && board[i - 2 * SIZE].color === color;
          if (!triplesLeft && !triplesUp) choices.push(color);
        }
        board.push(regular(choices[randomIndex(state, choices.length)]));
      }
      if (findLegalSwap(board)) return board;
    }
    const offset = randomIndex(state, COLORS);
    const board = Array.from({ length: CELLS }, (_, i) => regular((rowOf(i) + colOf(i) + offset) % COLORS));
    board[2] = regular(offset);
    board[SIZE + 1] = regular(offset);
    return board;
  }

  function start(levelIndex = 0, seed = Date.now()) {
    if (!Number.isInteger(levelIndex) || !LEVELS[levelIndex]) throw new RangeError('Unknown Candy Match level');
    if (!Number.isSafeInteger(seed)) throw new RangeError('Invalid Candy Match seed');
    const level = LEVELS[levelIndex];
    const state = {
      board: [], moves: level.moves, score: 0, collected: Array(COLORS).fill(0),
      layers: Array.from({ length: CELLS }, (_, index) => level.layers[index] || 0),
      status: 'playing', levelIndex, rngState: (seed >>> 0) || 0x9e3779b9,
    };
    state.board = freshBoard(state);
    return state;
  }

  function resolveMatches(board, runs, preferredCells) {
    const remaining = runs.slice();
    const replacements = new Map();
    const clear = new Set();
    while (remaining.length) {
      const group = [remaining.shift()];
      const cells = new Set(group[0].cells);
      for (let index = 0; index < remaining.length;) {
        const run = remaining[index];
        if (run.cells.some(cell => cells.has(cell))) {
          group.push(run);
          run.cells.forEach(cell => cells.add(cell));
          remaining.splice(index, 1);
          index = 0;
        } else {
          index++;
        }
      }
      cells.forEach(cell => clear.add(cell));
      const longest = group.reduce((best, run) => run.cells.length > best.cells.length ? run : best);
      const rowCells = new Set(group.filter(run => run.direction === 'row').flatMap(run => run.cells));
      const crossings = group.filter(run => run.direction === 'column').flatMap(run => run.cells).filter(cell => rowCells.has(cell));
      const special = longest.cells.length >= 5 ? 'prism' : crossings.length ? 'blast'
        : longest.cells.length === 4 ? longest.direction : null;
      if (!special) continue;
      const candidates = special === 'blast' ? crossings : longest.cells;
      const eligible = candidates.filter(cell => !board[cell].special);
      const anchor = preferredCells.find(cell => eligible.includes(cell)) ?? eligible[0];
      if (anchor != null) replacements.set(anchor, { color: special === 'prism' ? null : longest.color, special });
    }
    return { clear, replacements };
  }

  function effectCells(board, index, special) {
    const row = rowOf(index);
    const col = colOf(index);
    switch (special) {
      case 'row': return Array.from({ length: SIZE }, (_, n) => row * SIZE + n);
      case 'column': return Array.from({ length: SIZE }, (_, n) => n * SIZE + col);
      case 'blast':
        return Array.from({ length: CELLS }, (_, n) => n)
          .filter(n => Math.abs(rowOf(n) - row) <= 1 && Math.abs(colOf(n) - col) <= 1);
      case 'prism': {
        const target = board.find(tile => tile?.color != null)?.color;
        return board.flatMap((tile, n) => tile?.color === target ? [n] : []);
      }
      default: return [];
    }
  }

  function triggerPair(board, first, second) {
    const clear = new Set([first, second]);
    const a = board[first];
    const b = board[second];
    if (a.special === 'prism' && b.special === 'prism') {
      board.forEach((_, index) => clear.add(index));
    } else if (a.special === 'prism' || b.special === 'prism') {
      const target = a.special === 'prism' ? b : a;
      board.forEach((tile, index) => {
        if (tile.color !== target.color) return;
        clear.add(index);
        effectCells(board, index, target.special).forEach(cell => clear.add(cell));
      });
    }
    return { clear, replacements: new Map(), resolvedPrisms: [first, second].filter(index => board[index].special === 'prism') };
  }

  function removeAndRefill(state, step, cascade) {
    const board = state.board.slice();
    const resolved = new Set(step.resolvedPrisms);
    // Set iteration visits chained specials appended during traversal. Each tile activates once.
    for (const cell of step.clear) {
      if (!resolved.has(cell)) effectCells(board, cell, board[cell].special).forEach(n => step.clear.add(n));
    }
    const removed = [];
    for (const cell of step.clear) {
      const replacement = step.replacements.get(cell);
      if (replacement) {
        board[cell] = replacement;
        continue;
      }
      if (board[cell].color != null) state.collected[board[cell].color]++;
      if (state.layers[cell]) state.layers[cell]--;
      board[cell] = null;
      removed.push(cell);
    }
    state.score += removed.length * 10 * cascade + step.replacements.size * 20;
    for (let col = 0; col < SIZE; col++) {
      let destination = (SIZE - 1) * SIZE + col;
      for (let origin = destination; origin >= 0; origin -= SIZE) {
        if (!board[origin]) continue;
        board[destination] = board[origin];
        destination -= SIZE;
      }
      for (; destination >= 0; destination -= SIZE) board[destination] = regular(randomIndex(state, COLORS));
    }
    state.board = board;
    return removed;
  }

  function swap(previous, first, second) {
    const reject = reason => ({ ok: false, reason, state: previous, frames: [], reshuffled: false });
    if (previous.status !== 'playing') return reject('finished');
    const valid = i => Number.isInteger(i) && i >= 0 && i < CELLS;
    if (!valid(first) || !valid(second) ||
        Math.abs(rowOf(first) - rowOf(second)) + Math.abs(colOf(first) - colOf(second)) !== 1) {
      return reject('not-adjacent');
    }
    const board = previous.board.slice();
    [board[first], board[second]] = [board[second], board[first]];
    const pair = pairedSpecials(board[first], board[second]);
    let runs = findRuns(board);
    if (!pair && !runs.some(run => run.cells.includes(first) || run.cells.includes(second))) return reject('no-match');
    const state = {
      ...previous, board, moves: previous.moves - 1, collected: previous.collected.slice(), layers: previous.layers.slice(),
    };
    const frames = [];
    let step = pair ? triggerPair(board, first, second) : resolveMatches(board, runs, [second, first]);
    for (let cascade = 1; step.clear.size && cascade <= MAX_CASCADES; cascade++) {
      const beforeCascade = state.board;
      const removed = removeAndRefill(state, step, cascade);
      frames.push({ previous: beforeCascade, board: state.board, removed, score: state.score, cascade, layers: state.layers.slice() });
      runs = findRuns(state.board);
      step = resolveMatches(state.board, runs, []);
    }
    const level = LEVELS[state.levelIndex];
    if (state.score >= level.targetScore && (level.collectColor == null || state.collected[level.collectColor] >= level.collectCount)
        && !state.layers.some(Boolean)) {
      state.status = 'won';
    } else if (state.moves === 0) {
      state.status = 'lost';
    }
    // A capped cascade must not leave an unresolved board, including on the final move.
    const reshuffled = runs.length > 0 || (state.status === 'playing' && !findLegalSwap(state.board));
    if (reshuffled) state.board = freshBoard(state);
    return { ok: true, reason: null, state, frames, reshuffled };
  }

  return Object.freeze({ SIZE, LEVELS, start, swap, findRuns, findLegalSwap });
});
