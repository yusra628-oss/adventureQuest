/**
 * CSS Grid 2D Board Renderer for LogicQuest.
 * Uses GPU-accelerated transform for explorer movement (60fps, zero reflow loops).
 */

import { h, clear } from './dom.js';
import { icon } from './icons.js';
import { createInitialState } from '../engine/simulator.js';

/**
 * Compute responsive square cell size so any grid fits cleanly without overflow.
 * @param {number} rows
 * @param {number} cols
 * @returns {string}
 */
function computeCellSize(rows, cols) {
  const isCompact = typeof window !== 'undefined' && window.innerWidth < 960;
  const maxW = isCompact ? Math.min(window.innerWidth - 56, 360) : Math.min(window.innerWidth * 0.48, 520);
  const maxH = isCompact ? Math.max(window.innerHeight * 0.22, 148) : Math.max(window.innerHeight - 280, 260);
  const raw = Math.floor(Math.min((maxW - cols * 3) / cols, (maxH - rows * 3) / rows));
  const clamped = Math.max(36, Math.min(76, raw));
  return `${clamped}px`;
}

/**
 * Create a controllable grid view instance bound to a mission.
 * @param {object} mission
 * @param {{ avatar: string, fast: boolean }} opts
 */
export function createGridView(mission, opts) {
  const initState = createInitialState(mission);
  const rows = initState.rows;
  const cols = initState.cols;

  const tileEls = new Map();     // "r,c" -> HTMLElement
  const spriteSlots = new Map(); // "r,c" -> HTMLElement (for crystal/key/door icon swap)

  const gridEl = h('div', {
    className: 'game-grid',
    role: 'grid',
    'aria-label': `${mission.title} game board, ${rows} rows by ${cols} columns`,
    style: {
      '--rows': String(rows),
      '--cols': String(cols),
      '--cell-size': computeCellSize(rows, cols)
    }
  });

  // Build static tile grid once (DOM efficiency: NFR-PF-04)
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const key = `${r},${c}`;
      const baseType = initState.tiles[r][c];
      const isAlt = (r + c) % 2 === 1;
      const tile = h('div', {
        className: `grid-tile${isAlt ? ' alt' : ''}${baseType === '#' ? ' wall' : ''}${baseType === 'G' ? ' goal' : ''}`,
        dataset: { key },
        role: 'gridcell',
        'aria-label': tileLabel(baseType, r, c)
      });

      const slot = h('div', { className: 'tile-sprite' });
      if (baseType === '#') {
        slot.appendChild(icon('wall', 'icon'));
      } else if (baseType === 'G') {
        slot.classList.add('goal-glow');
        slot.appendChild(icon('goal', 'icon'));
      }
      tile.appendChild(slot);

      tile.appendChild(h('span', { className: 'tile-coord', text: `${r + 1},${c + 1}`, 'aria-hidden': 'true' }));
      tileEls.set(key, tile);
      spriteSlots.set(key, slot);
      gridEl.appendChild(tile);
    }
  }

  // Explorer entity overlay
  const explorerInner = h('div', { className: 'explorer-inner' }, icon('explorer', 'icon-lg', { avatar: opts.avatar }));
  const explorerEl = h('div', {
    className: `explorer-entity${opts.fast ? ' fast' : ''}`,
    'aria-hidden': 'true'
  }, explorerInner);
  gridEl.appendChild(explorerEl);

  const frameEl = h('div', { className: 'board-frame' }, gridEl);

  // Build legend showing only tiles used in this mission
  const legendItems = [
    h('span', { className: 'legend-item' }, icon('explorer', 'icon-sm', { avatar: opts.avatar }), 'Explorer'),
    h('span', { className: 'legend-item' }, icon('goal', 'icon-sm'), 'Beacon')
  ];
  if (initState.totalCrystals > 0) {
    legendItems.push(h('span', { className: 'legend-item' }, icon('crystal', 'icon-sm'), 'Crystal'));
  }
  if (initState.remainingKeys.size > 0) {
    legendItems.push(h('span', { className: 'legend-item' }, icon('key', 'icon-sm'), 'Key'));
  }
  if (initState.closedDoors.size > 0) {
    legendItems.push(h('span', { className: 'legend-item' }, icon('door', 'icon-sm'), 'Gate (stand beside + Open Gate)'));
  }

  const root = h(
    'div',
    { className: 'board-wrapper' },
    h('div', { style: { display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '10px' } },
      frameEl,
      h('div', { className: 'board-legend' }, legendItems)
    )
  );

  let resizeRaf = null;
  function handleResize() {
    if (resizeRaf) cancelAnimationFrame(resizeRaf);
    resizeRaf = requestAnimationFrame(() => {
      gridEl.style.setProperty('--cell-size', computeCellSize(rows, cols));
    });
  }
  window.addEventListener('resize', handleResize);

  function clearTileHighlights() {
    for (const el of tileEls.values()) {
      el.classList.remove('tile-pulse', 'tile-error');
    }
  }

  /**
   * Apply a state snapshot (or reset to initial) onto the existing DOM nodes.
   * @param {object} snapshot
   * @param {{ mode?: 'idle' | 'running' | 'error' | 'victory', errorTarget?: { r: number, c: number } | null }} [fx]
   */
  function renderState(snapshot, fx = {}) {
    clearTileHighlights();
    const crystalSet = new Set(snapshot.remainingCrystals);
    const keySet = new Set(snapshot.remainingKeys);
    const closedDoorSet = new Set(snapshot.closedDoors);
    const openedDoorSet = new Set(snapshot.openedDoors);

    for (const [key, tile] of tileEls.entries()) {
      const [r, c] = key.split(',').map(Number);
      const baseType = initState.tiles[r][c];
      const slot = spriteSlots.get(key);

      tile.classList.remove('door-closed', 'door-open');

      if (baseType === '#') continue;

      if (closedDoorSet.has(key)) {
        tile.classList.add('door-closed');
        clear(slot);
        slot.className = 'tile-sprite';
        slot.appendChild(icon('door', 'icon', { open: false }));
      } else if (openedDoorSet.has(key)) {
        tile.classList.add('door-open');
        clear(slot);
        slot.className = 'tile-sprite';
        slot.appendChild(icon('door', 'icon', { open: true }));
      } else if (crystalSet.has(key)) {
        clear(slot);
        slot.className = 'tile-sprite crystal-glow';
        slot.appendChild(icon('crystal', 'icon'));
      } else if (keySet.has(key)) {
        clear(slot);
        slot.className = 'tile-sprite key-glow';
        slot.appendChild(icon('key', 'icon'));
      } else if (baseType === 'G') {
        clear(slot);
        slot.className = 'tile-sprite goal-glow';
        slot.appendChild(icon('goal', 'icon'));
      } else {
        clear(slot);
        slot.className = 'tile-sprite';
      }
    }

    // Move explorer via GPU transform variables
    explorerEl.style.setProperty('--row', String(snapshot.pos.r));
    explorerEl.style.setProperty('--col', String(snapshot.pos.c));

    explorerEl.classList.remove('state-running', 'state-error', 'state-victory');
    if (fx.mode === 'running') {
      explorerEl.classList.add('state-running');
    } else if (fx.mode === 'error') {
      explorerEl.classList.add('state-error');
      const errPos = fx.errorTarget || snapshot.pos;
      const errTile = tileEls.get(`${errPos.r},${errPos.c}`);
      if (errTile) errTile.classList.add('tile-error');
    } else if (fx.mode === 'victory') {
      explorerEl.classList.add('state-victory');
      const gTile = tileEls.get(`${snapshot.pos.r},${snapshot.pos.c}`);
      if (gTile) gTile.classList.add('tile-pulse');
    }
  }

  function setSpeed(fast) {
    explorerEl.classList.toggle('fast', Boolean(fast));
  }

  function reset() {
    renderState({
      pos: { r: initState.pos.r, c: initState.pos.c },
      remainingCrystals: [...initState.remainingCrystals],
      remainingKeys: [...initState.remainingKeys],
      closedDoors: [...initState.closedDoors],
      openedDoors: [...initState.openedDoors]
    }, { mode: 'idle' });
  }

  function destroy() {
    if (resizeRaf) cancelAnimationFrame(resizeRaf);
    window.removeEventListener('resize', handleResize);
  }

  reset();

  return {
    root,
    renderState,
    setSpeed,
    reset,
    destroy
  };
}

function tileLabel(baseType, r, c) {
  const pos = `row ${r + 1}, column ${c + 1}`;
  if (baseType === '#') return `Wall at ${pos}`;
  if (baseType === 'G') return `Goal beacon at ${pos}`;
  return `Path at ${pos}`;
}
