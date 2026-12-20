/**
 * Pure-JS Deterministic Simulation Engine for LogicQuest (Phase 2 V1).
 * Supports sequencing, I/O, variables, 1D arrays, conditionals, and loops.
 * Strictly zero DOM, window, timer, or audio dependencies (DP-02, DP-03).
 */

import { VALID_BLOCK_TYPES, VALID_CONDITIONS } from '../data/blocks.js';

export const MAX_STEPS = 200;

const MOVE_DELTAS = {
  move_right: { dr: 0, dc: 1, label: 'right (east)' },
  move_left: { dr: 0, dc: -1, label: 'left (west)' },
  move_up: { dr: -1, dc: 0, label: 'up (north)' },
  move_down: { dr: 1, dc: 0, label: 'down (south)' }
};

/**
 * Parse a mission grid layout into a fresh mutable simulation state.
 * Guarantees source mission objects are never mutated.
 * @param {object} mission
 */
export function createInitialState(mission) {
  const rows = mission.grid.rows;
  const cols = mission.grid.cols;
  const tiles = [];
  let start = { r: 0, c: 0 };
  const goals = new Set();
  const crystals = new Set();
  const keys = new Set();
  const doors = new Set();

  for (let r = 0; r < rows; r++) {
    const tokens = mission.grid.layout[r].trim().split(/\s+/);
    const rowArr = [];
    for (let c = 0; c < cols; c++) {
      const ch = tokens[c];
      const key = `${r},${c}`;
      if (ch === 'S') {
        start = { r, c };
        rowArr.push('.');
      } else if (ch === 'G') {
        goals.add(key);
        rowArr.push('G');
      } else if (ch === 'C') {
        crystals.add(key);
        rowArr.push('.');
      } else if (ch === 'K') {
        keys.add(key);
        rowArr.push('.');
      } else if (ch === 'D') {
        doors.add(key);
        rowArr.push('D');
      } else if (ch === '#') {
        rowArr.push('#');
      } else {
        rowArr.push('.');
      }
    }
    tiles.push(rowArr);
  }

  const initialEnergy =
    typeof mission.initialEnergy === 'number' && Number.isFinite(mission.initialEnergy)
      ? Math.floor(mission.initialEnergy)
      : 0;
  const initialArray = Array.isArray(mission.initialArray)
    ? mission.initialArray.map((n) => Math.floor(Number(n)))
    : null;

  return {
    rows,
    cols,
    tiles,
    pos: { r: start.r, c: start.c },
    goals,
    remainingCrystals: crystals,
    totalCrystals: crystals.size,
    remainingKeys: keys,
    keysHeld: 0,
    closedDoors: doors,
    openedDoors: new Set(),
    inputQueue: Array.isArray(mission.inputQueue) ? [...mission.inputQueue] : [],
    inputIndex: 0,
    rune: null,
    energy: initialEnergy,
    slots: initialArray,
    outputs: [],
    collectedCrystals: 0,
    stepCount: 0
  };
}

function snapshotState(state) {
  return {
    pos: { r: state.pos.r, c: state.pos.c },
    remainingCrystals: [...state.remainingCrystals],
    remainingKeys: [...state.remainingKeys],
    closedDoors: [...state.closedDoors],
    openedDoors: [...state.openedDoors],
    keysHeld: state.keysHeld,
    collectedCrystals: state.collectedCrystals,
    rune: state.rune,
    energy: state.energy,
    slots: state.slots ? [...state.slots] : null,
    outputs: [...state.outputs]
  };
}

/**
 * Count total command + container blocks in an AST recursively (ACC-06).
 * @param {Array<object>} ast
 * @returns {number}
 */
export function countAstBlocks(ast) {
  if (!Array.isArray(ast)) return 0;
  let total = 0;
  for (const node of ast) {
    if (!node || typeof node !== 'object') continue;
    total += 1;
    if (Array.isArray(node.body)) total += countAstBlocks(node.body);
    if (Array.isArray(node.elseBody)) total += countAstBlocks(node.elseBody);
  }
  return total;
}

function findAdjacentClosedDoor(state) {
  const dirs = [
    [0, 1],
    [1, 0],
    [0, -1],
    [-1, 0]
  ];
  for (const [dr, dc] of dirs) {
    const key = `${state.pos.r + dr},${state.pos.c + dc}`;
    if (state.closedDoors.has(key)) return key;
  }
  return null;
}

function canMoveDir(state, dr, dc) {
  const nr = state.pos.r + dr;
  const nc = state.pos.c + dc;
  if (nr < 0 || nr >= state.rows || nc < 0 || nc >= state.cols) return false;
  if (state.tiles[nr][nc] === '#') return false;
  if (state.closedDoors.has(`${nr},${nc}`)) return false;
  return true;
}

/**
 * Evaluate a boolean condition sensor against the live state.
 * @param {ReturnType<typeof createInitialState>} state
 * @param {string} cond
 * @returns {boolean}
 */
function evaluateCondition(state, cond) {
  const posKey = `${state.pos.r},${state.pos.c}`;
  switch (cond) {
    case 'path_right_clear':
      return canMoveDir(state, 0, 1);
    case 'path_left_clear':
      return canMoveDir(state, 0, -1);
    case 'path_up_clear':
      return canMoveDir(state, -1, 0);
    case 'path_down_clear':
      return canMoveDir(state, 1, 0);
    case 'on_crystal':
      return state.remainingCrystals.has(posKey);
    case 'on_key':
      return state.remainingKeys.has(posKey);
    case 'has_key':
      return state.keysHeld > 0;
    case 'door_nearby':
      return findAdjacentClosedDoor(state) !== null;
    case 'not_at_goal':
      return !state.goals.has(posKey);
    case 'energy_gt_0':
      return state.energy > 0;
    case 'energy_lt_3':
      return state.energy < 3;
    case 'energy_eq_3':
      return state.energy === 3;
    case 'keys_and_door':
      return state.keysHeld > 0 && findAdjacentClosedDoor(state) !== null;
    case 'crystal_or_key':
      return state.remainingCrystals.has(posKey) || state.remainingKeys.has(posKey);
    default:
      return false;
  }
}

function checkGoals(mission, state) {
  const goal = mission.goal || {};
  const posKey = `${state.pos.r},${state.pos.c}`;

  if (goal.collectAllCrystals && state.remainingCrystals.size > 0) {
    const left = state.remainingCrystals.size;
    return {
      passed: false,
      failureReason: 'CRYSTALS_MISSING',
      message: `${left === 1 ? 'One Knowledge Crystal is' : `${left} Knowledge Crystals are`} still left on the map! Collect ${left === 1 ? 'it' : 'them'} before finishing.`
    };
  }

  if (typeof goal.targetEnergy === 'number' && state.energy !== goal.targetEnergy) {
    return {
      passed: false,
      failureReason: 'ENERGY_MISMATCH',
      message: `Expected energy to be ${goal.targetEnergy}, but it is currently ${state.energy}.`
    };
  }

  if (Array.isArray(goal.targetArray)) {
    const actual = state.slots || [];
    const match =
      actual.length === goal.targetArray.length &&
      goal.targetArray.every((v, i) => actual[i] === v);
    if (!match) {
      return {
        passed: false,
        failureReason: 'ARRAY_MISMATCH',
        message: `Expected slots [${goal.targetArray.join(', ')}], but got [${actual.join(', ')}]. Check your 0-based indexes!`
      };
    }
  }

  if (Array.isArray(goal.expectedOutputs) && goal.expectedOutputs.length > 0) {
    const expected = goal.expectedOutputs;
    const actual = state.outputs;
    const match =
      actual.length === expected.length &&
      expected.every((val, i) => String(actual[i]) === String(val));
    if (!match) {
      if (actual.length === 0) {
        return {
          passed: false,
          failureReason: 'OUTPUT_MISSING',
          message: `The Beacon expects output "${expected.join(', ')}", but nothing was printed yet.`
        };
      }
      return {
        passed: false,
        failureReason: 'OUTPUT_MISMATCH',
        message: `Expected output "${expected.join(', ')}", but got "${actual.join(', ')}".`
      };
    }
  }

  if (goal.reachGoal !== false && !state.goals.has(posKey)) {
    return {
      passed: false,
      failureReason: 'GOAL_NOT_REACHED',
      message: 'Your program finished, but Byte did not reach the golden Beacon tile yet.'
    };
  }

  return { passed: true, failureReason: null, message: 'Mission complete! Every objective was satisfied.' };
}

/**
 * Deterministically simulate a student AST (including nested blocks) on a mission.
 * Never mutates the mission or AST inputs.
 */
export function simulate(mission, ast, options = {}) {
  const stepCap = typeof options.maxSteps === 'number' && options.maxSteps > 0 ? options.maxSteps : MAX_STEPS;
  const state = createInitialState(mission);
  const trace = [];
  const blockCount = countAstBlocks(ast);
  const allowedSet = Array.isArray(mission.allowedBlocks) ? new Set(mission.allowedBlocks) : null;

  const buildResult = (passed, failureReason, failedBlockId, failedStep, message) => ({
    passed,
    failureReason,
    failedBlockId,
    failedStep,
    message,
    trace,
    outputs: [...state.outputs],
    stats: {
      blockCount,
      stepsExecuted: state.stepCount,
      crystalsCollected: state.collectedCrystals,
      totalCrystals: state.totalCrystals,
      doorsOpened: state.openedDoors.size
    },
    finalState: snapshotState(state)
  });

  if (!Array.isArray(ast) || ast.length === 0) {
    return buildResult(false, 'EMPTY_PROGRAM', null, 0, 'Add at least one command block from the palette, then press Run!');
  }

  if (typeof mission.maxBlocks === 'number' && blockCount > mission.maxBlocks) {
    return buildResult(
      false,
      'MAX_BLOCKS_EXCEEDED',
      ast[0]?.id ?? null,
      0,
      `Your program uses ${blockCount} blocks, but this mission allows up to ${mission.maxBlocks}. Remove ${blockCount - mission.maxBlocks} block(s).`
    );
  }

  let abort = null;
  let lastBlockId = null;

  function tick(blockId) {
    state.stepCount += 1;
    lastBlockId = blockId;
    if (state.stepCount > stepCap) {
      trace.push({
        step: state.stepCount,
        blockId,
        event: 'INFINITE_LOOP_DETECTED',
        message: `Execution stopped after ${stepCap} steps to prevent an infinite loop.`,
        state: snapshotState(state)
      });
      abort = {
        failureReason: 'INFINITE_LOOP_DETECTED',
        failedBlockId: blockId,
        failedStep: state.stepCount,
        message: `Stopped after ${stepCap} steps — looks like an endless loop! Check your loop condition or count.`
      };
      return false;
    }
    return true;
  }

  function execBlock(block) {
    if (abort) return;
    if (!block || typeof block !== 'object' || !VALID_BLOCK_TYPES.has(block.type)) {
      abort = {
        failureReason: 'UNKNOWN_BLOCK',
        failedBlockId: block?.id ?? null,
        failedStep: state.stepCount + 1,
        message: 'Program contains an unrecognized command block.'
      };
      return;
    }
    if (allowedSet && !allowedSet.has(block.type)) {
      abort = {
        failureReason: 'BLOCK_NOT_ALLOWED',
        failedBlockId: block.id,
        failedStep: state.stepCount + 1,
        message: `Block "${block.type}" isn't unlocked in this mission.`
      };
      return;
    }

    // ---- Container blocks (control flow) ----
    if (block.type === 'if_cond' || block.type === 'if_else') {
      const cond = block.condition;
      if (!VALID_CONDITIONS.has(cond)) {
        abort = { failureReason: 'INVALID_CONDITION', failedBlockId: block.id, failedStep: state.stepCount + 1, message: 'Invalid condition on If block.' };
        return;
      }
      if (!tick(block.id)) return;
      const condVal = evaluateCondition(state, cond);
      trace.push({
        step: state.stepCount,
        blockId: block.id,
        event: 'CHECK_CONDITION',
        message: `Checked condition: ${condVal ? 'TRUE' : 'FALSE'}.`,
        state: snapshotState(state)
      });
      if (condVal) {
        execList(block.body);
      } else if (block.type === 'if_else' && Array.isArray(block.elseBody)) {
        execList(block.elseBody);
      }
      return;
    }

    if (block.type === 'repeat') {
      const rawCount = Number(block.count);
      const count = Number.isInteger(rawCount) && rawCount >= 0 ? rawCount : 0;
      if (count > 50) {
        abort = { failureReason: 'INFINITE_LOOP_DETECTED', failedBlockId: block.id, failedStep: state.stepCount + 1, message: 'Repeat count is too large! Keep it under 50.' };
        return;
      }
      for (let i = 0; i < count; i++) {
        if (!tick(block.id)) return;
        trace.push({
          step: state.stepCount,
          blockId: block.id,
          event: 'LOOP_ITER',
          message: `Loop iteration ${i + 1} of ${count} (i = ${i}).`,
          state: snapshotState(state)
        });
        execList(block.body);
        if (abort) return;
      }
      return;
    }

    if (block.type === 'while_cond') {
      const cond = block.condition;
      if (!VALID_CONDITIONS.has(cond)) {
        abort = { failureReason: 'INVALID_CONDITION', failedBlockId: block.id, failedStep: state.stepCount + 1, message: 'Invalid condition on While loop.' };
        return;
      }
      while (evaluateCondition(state, cond)) {
        if (!tick(block.id)) return;
        trace.push({
          step: state.stepCount,
          blockId: block.id,
          event: 'LOOP_ITER',
          message: 'While condition is TRUE — running loop body.',
          state: snapshotState(state)
        });
        if (!Array.isArray(block.body) || block.body.length === 0) {
          // Empty body while true would spin forever; let tick() hit cap naturally
          continue;
        }
        execList(block.body);
        if (abort) return;
      }
      return;
    }

    if (block.type === 'do_while') {
      const cond = block.condition;
      if (!VALID_CONDITIONS.has(cond)) {
        abort = { failureReason: 'INVALID_CONDITION', failedBlockId: block.id, failedStep: state.stepCount + 1, message: 'Invalid condition on Do-While loop.' };
        return;
      }
      do {
        if (!tick(block.id)) return;
        trace.push({
          step: state.stepCount,
          blockId: block.id,
          event: 'LOOP_ITER',
          message: 'Running Do-While loop body.',
          state: snapshotState(state)
        });
        execList(block.body);
        if (abort) return;
      } while (evaluateCondition(state, cond));
      return;
    }

    // ---- Atomic commands ----
    if (!tick(block.id)) return;
    const stepNum = state.stepCount;

    if (block.type in MOVE_DELTAS) {
      const { dr, dc, label } = MOVE_DELTAS[block.type];
      const nr = state.pos.r + dr;
      const nc = state.pos.c + dc;
      const nextKey = `${nr},${nc}`;

      if (nr < 0 || nr >= state.rows || nc < 0 || nc >= state.cols) {
        trace.push({
          step: stepNum,
          blockId: block.id,
          event: 'OUT_OF_BOUNDS',
          message: `Step ${stepNum} walked off the map edge moving ${label}.`,
          state: snapshotState(state)
        });
        abort = {
          failureReason: 'OUT_OF_BOUNDS',
          failedBlockId: block.id,
          failedStep: stepNum,
          message: `Step ${stepNum} walked off the edge of the map moving ${label}.`
        };
        return;
      }
      if (state.tiles[nr][nc] === '#') {
        trace.push({
          step: stepNum,
          blockId: block.id,
          event: 'COLLISION_WALL',
          target: { r: nr, c: nc },
          message: `Step ${stepNum} bumped into a stone wall moving ${label}.`,
          state: snapshotState(state)
        });
        abort = {
          failureReason: 'COLLISION_WALL',
          failedBlockId: block.id,
          failedStep: stepNum,
          message: `Step ${stepNum} bumped into a stone wall! Try turning earlier or checking your condition.`
        };
        return;
      }
      if (state.closedDoors.has(nextKey)) {
        trace.push({
          step: stepNum,
          blockId: block.id,
          event: 'DOOR_LOCKED',
          target: { r: nr, c: nc },
          message: `Step ${stepNum} hit a locked gate!`,
          state: snapshotState(state)
        });
        abort = {
          failureReason: 'DOOR_LOCKED',
          failedBlockId: block.id,
          failedStep: stepNum,
          message: `Step ${stepNum} hit a locked gate! Grab the Key and run Open Gate while standing next to it.`
        };
        return;
      }
      state.pos = { r: nr, c: nc };
      trace.push({
        step: stepNum,
        blockId: block.id,
        event: 'MOVE_OK',
        message: `Moved ${label} to row ${nr + 1}, col ${nc + 1}.`,
        state: snapshotState(state)
      });
      return;
    }

    if (block.type === 'collect') {
      const posKey = `${state.pos.r},${state.pos.c}`;
      if (state.remainingCrystals.has(posKey)) {
        state.remainingCrystals.delete(posKey);
        state.collectedCrystals += 1;
        trace.push({
          step: stepNum,
          blockId: block.id,
          event: 'COLLECT_CRYSTAL',
          message: `Collected a Knowledge Crystal! (${state.collectedCrystals}/${state.totalCrystals})`,
          state: snapshotState(state)
        });
      } else if (state.remainingKeys.has(posKey)) {
        state.remainingKeys.delete(posKey);
        state.keysHeld += 1;
        trace.push({
          step: stepNum,
          blockId: block.id,
          event: 'COLLECT_KEY',
          message: `Picked up a golden Key! (Keys held: ${state.keysHeld})`,
          state: snapshotState(state)
        });
      } else {
        trace.push({
          step: stepNum,
          blockId: block.id,
          event: 'COLLECT_EMPTY',
          message: 'Nothing to collect on this tile.',
          state: snapshotState(state)
        });
      }
      return;
    }

    if (block.type === 'open_door') {
      const doorKey = findAdjacentClosedDoor(state);
      if (!doorKey) {
        trace.push({
          step: stepNum,
          blockId: block.id,
          event: 'NO_DOOR_NEARBY',
          message: `Step ${stepNum}: No closed gate next to Byte to unlock.`,
          state: snapshotState(state)
        });
        abort = {
          failureReason: 'NO_DOOR_NEARBY',
          failedBlockId: block.id,
          failedStep: stepNum,
          message: `Step ${stepNum} used Open Gate, but there isn't a locked gate beside Byte.`
        };
        return;
      }
      if (state.keysHeld <= 0) {
        trace.push({
          step: stepNum,
          blockId: block.id,
          event: 'KEY_REQUIRED',
          message: `Step ${stepNum}: You need a Key to unlock this gate!`,
          state: snapshotState(state)
        });
        abort = {
          failureReason: 'KEY_REQUIRED',
          failedBlockId: block.id,
          failedStep: stepNum,
          message: `Step ${stepNum} tried to unlock the gate without a Key! Collect the golden Key first.`
        };
        return;
      }
      state.keysHeld -= 1;
      state.closedDoors.delete(doorKey);
      state.openedDoors.add(doorKey);
      trace.push({
        step: stepNum,
        blockId: block.id,
        event: 'DOOR_OPENED',
        message: 'Unlocked the gate! The path is now clear.',
        state: snapshotState(state)
      });
      return;
    }

    if (block.type === 'read_input') {
      if (state.inputIndex >= state.inputQueue.length) {
        trace.push({
          step: stepNum,
          blockId: block.id,
          event: 'NO_INPUT_LEFT',
          message: `Step ${stepNum}: No more input words waiting to be read.`,
          state: snapshotState(state)
        });
        abort = {
          failureReason: 'NO_INPUT_LEFT',
          failedBlockId: block.id,
          failedStep: stepNum,
          message: `Step ${stepNum} called Read Rune, but the input scroll is already empty!`
        };
        return;
      }
      state.rune = String(state.inputQueue[state.inputIndex]);
      state.inputIndex += 1;
      trace.push({
        step: stepNum,
        blockId: block.id,
        event: 'READ_INPUT',
        message: `Read input "${state.rune}" into variable rune.`,
        state: snapshotState(state)
      });
      return;
    }

    if (block.type === 'say') {
      if (state.rune === null) {
        trace.push({
          step: stepNum,
          blockId: block.id,
          event: 'RUNE_EMPTY',
          message: `Step ${stepNum}: Variable rune is empty — call Read Rune first!`,
          state: snapshotState(state)
        });
        abort = {
          failureReason: 'RUNE_EMPTY',
          failedBlockId: block.id,
          failedStep: stepNum,
          message: `Step ${stepNum} tried to echo rune before reading it! Place Read Rune before Echo Rune.`
        };
        return;
      }
      state.outputs.push(state.rune);
      trace.push({
        step: stepNum,
        blockId: block.id,
        event: 'OUTPUT_SENT',
        message: `Output echoed: "${state.rune}".`,
        state: snapshotState(state)
      });
      return;
    }

    if (block.type === 'set_energy') {
      const val = Number.isFinite(Number(block.value)) ? Math.floor(Number(block.value)) : 0;
      state.energy = val;
      trace.push({
        step: stepNum,
        blockId: block.id,
        event: 'VAR_UPDATE',
        message: `Set energy = ${val}.`,
        state: snapshotState(state)
      });
      return;
    }

    if (block.type === 'change_energy') {
      const delta = Number.isFinite(Number(block.delta)) ? Math.floor(Number(block.delta)) : 0;
      state.energy += delta;
      trace.push({
        step: stepNum,
        blockId: block.id,
        event: 'VAR_UPDATE',
        message: `Changed energy by ${delta >= 0 ? `+${delta}` : delta} → ${state.energy}.`,
        state: snapshotState(state)
      });
      return;
    }

    if (block.type === 'say_energy') {
      state.outputs.push(String(state.energy));
      trace.push({
        step: stepNum,
        blockId: block.id,
        event: 'OUTPUT_SENT',
        message: `Printed energy: ${state.energy}.`,
        state: snapshotState(state)
      });
      return;
    }

    if (block.type === 'arr_set' || block.type === 'arr_swap' || block.type === 'say_arr') {
      if (!Array.isArray(state.slots) || state.slots.length === 0) {
        abort = {
          failureReason: 'NO_ARRAY',
          failedBlockId: block.id,
          failedStep: stepNum,
          message: 'This mission does not have any memory array pedestals.'
        };
        return;
      }
      const len = state.slots.length;

      if (block.type === 'arr_set') {
        const idx = Math.floor(Number(block.index));
        const val = Math.floor(Number(block.value));
        if (!Number.isInteger(idx) || idx < 0 || idx >= len) {
          trace.push({
            step: stepNum,
            blockId: block.id,
            event: 'ARRAY_OUT_OF_BOUNDS',
            message: `Index ${idx} is out of bounds! Valid indexes are 0 to ${len - 1}.`,
            state: snapshotState(state)
          });
          abort = {
            failureReason: 'ARRAY_OUT_OF_BOUNDS',
            failedBlockId: block.id,
            failedStep: stepNum,
            message: `Array index ${idx} is out of bounds! Remember: a ${len}-slot array uses indexes 0..${len - 1}.`
          };
          return;
        }
        state.slots[idx] = val;
        trace.push({
          step: stepNum,
          blockId: block.id,
          event: 'ARRAY_UPDATE',
          message: `Updated slots[${idx}] = ${val}.`,
          state: snapshotState(state)
        });
        return;
      }

      if (block.type === 'arr_swap') {
        const a = Math.floor(Number(block.indexA));
        const b = Math.floor(Number(block.indexB));
        if (!Number.isInteger(a) || a < 0 || a >= len || !Number.isInteger(b) || b < 0 || b >= len) {
          trace.push({
            step: stepNum,
            blockId: block.id,
            event: 'ARRAY_OUT_OF_BOUNDS',
            message: `Swap index out of bounds! Valid indexes are 0 to ${len - 1}.`,
            state: snapshotState(state)
          });
          abort = {
            failureReason: 'ARRAY_OUT_OF_BOUNDS',
            failedBlockId: block.id,
            failedStep: stepNum,
            message: `Cannot swap indexes (${a}, ${b}) — valid 0-based indexes are 0..${len - 1}.`
          };
          return;
        }
        const tmp = state.slots[a];
        state.slots[a] = state.slots[b];
        state.slots[b] = tmp;
        trace.push({
          step: stepNum,
          blockId: block.id,
          event: 'ARRAY_UPDATE',
          message: `Swapped slots[${a}] and slots[${b}] → [${state.slots.join(', ')}].`,
          state: snapshotState(state)
        });
        return;
      }

      if (block.type === 'say_arr') {
        const idx = Math.floor(Number(block.index));
        if (!Number.isInteger(idx) || idx < 0 || idx >= len) {
          trace.push({
            step: stepNum,
            blockId: block.id,
            event: 'ARRAY_OUT_OF_BOUNDS',
            message: `Index ${idx} is out of bounds! Valid indexes are 0 to ${len - 1}.`,
            state: snapshotState(state)
          });
          abort = {
            failureReason: 'ARRAY_OUT_OF_BOUNDS',
            failedBlockId: block.id,
            failedStep: stepNum,
            message: `Array index ${idx} is out of bounds! A ${len}-slot array uses indexes 0..${len - 1}.`
          };
          return;
        }
        const v = state.slots[idx];
        state.outputs.push(String(v));
        trace.push({
          step: stepNum,
          blockId: block.id,
          event: 'OUTPUT_SENT',
          message: `Printed slots[${idx}] → ${v}.`,
          state: snapshotState(state)
        });
      }
    }
  }

  function execList(list) {
    if (!Array.isArray(list)) return;
    for (const child of list) {
      if (abort) return;
      execBlock(child);
    }
  }

  execList(ast);

  if (abort) {
    return buildResult(false, abort.failureReason, abort.failedBlockId, abort.failedStep, abort.message);
  }

  const check = checkGoals(mission, state);
  return buildResult(
    check.passed,
    check.failureReason,
    check.passed ? null : lastBlockId,
    check.passed ? null : state.stepCount,
    check.message
  );
}
