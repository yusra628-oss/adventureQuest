/**
 * Canonical block, condition & category definitions for LogicQuest (Phase 2 V1).
 * Single source of truth for labels, categories, colors, icons, defaults & C++ hints.
 * Pure JS (zero DOM dependencies).
 */

export const BLOCK_CATEGORIES = {
  motion: { id: 'motion', label: 'Move', color: '#3b82f6' },
  action: { id: 'action', label: 'Action', color: '#10b981' },
  io: { id: 'io', label: 'Input / Output', color: '#14b8a6' },
  memory: { id: 'memory', label: 'Memory', color: '#0ea5e9' },
  logic: { id: 'logic', label: 'Logic', color: '#8b5cf6' },
  loop: { id: 'loop', label: 'Loops', color: '#f59e0b' }
};

/** Supported boolean sensor / condition expressions for If, While & Do-While blocks. */
export const CONDITION_DEFS = {
  path_right_clear: { id: 'path_right_clear', label: 'Right path clear', cpp: 'canMoveRight()' },
  path_left_clear: { id: 'path_left_clear', label: 'Left path clear', cpp: 'canMoveLeft()' },
  path_up_clear: { id: 'path_up_clear', label: 'Up path clear', cpp: 'canMoveUp()' },
  path_down_clear: { id: 'path_down_clear', label: 'Down path clear', cpp: 'canMoveDown()' },
  on_crystal: { id: 'on_crystal', label: 'On a crystal', cpp: 'onCrystal()' },
  on_key: { id: 'on_key', label: 'On a key', cpp: 'onKey()' },
  has_key: { id: 'has_key', label: 'Holding a key', cpp: 'hasKey()' },
  door_nearby: { id: 'door_nearby', label: 'Next to closed gate', cpp: 'gateNearby()' },
  not_at_goal: { id: 'not_at_goal', label: 'Not at Beacon', cpp: '!atGoal()' },
  energy_gt_0: { id: 'energy_gt_0', label: 'energy > 0', cpp: 'energy > 0' },
  energy_lt_3: { id: 'energy_lt_3', label: 'energy < 3', cpp: 'energy < 3' },
  energy_eq_3: { id: 'energy_eq_3', label: 'energy == 3', cpp: 'energy == 3' },
  keys_and_door: { id: 'keys_and_door', label: 'Has key AND gate nearby', cpp: 'hasKey() && gateNearby()' },
  crystal_or_key: { id: 'crystal_or_key', label: 'On crystal OR key', cpp: 'onCrystal() || onKey()' }
};

export const VALID_CONDITIONS = new Set(Object.keys(CONDITION_DEFS));

/** @type {Record<string, object>} */
export const BLOCK_DEFS = {
  move_right: {
    type: 'move_right',
    label: 'Move Right',
    category: 'motion',
    icon: 'arrow_right',
    cppPreview: 'moveRight();',
    description: 'Steps the explorer 1 tile to the east (right).'
  },
  move_left: {
    type: 'move_left',
    label: 'Move Left',
    category: 'motion',
    icon: 'arrow_left',
    cppPreview: 'moveLeft();',
    description: 'Steps the explorer 1 tile to the west (left).'
  },
  move_up: {
    type: 'move_up',
    label: 'Move Up',
    category: 'motion',
    icon: 'arrow_up',
    cppPreview: 'moveUp();',
    description: 'Steps the explorer 1 tile to the north (up).'
  },
  move_down: {
    type: 'move_down',
    label: 'Move Down',
    category: 'motion',
    icon: 'arrow_down',
    cppPreview: 'moveDown();',
    description: 'Steps the explorer 1 tile to the south (down).'
  },
  collect: {
    type: 'collect',
    label: 'Collect',
    category: 'action',
    icon: 'crystal',
    cppPreview: 'collect();',
    description: 'Picks up a Knowledge Crystal or Key on your current tile.'
  },
  open_door: {
    type: 'open_door',
    label: 'Open Gate',
    category: 'action',
    icon: 'door',
    cppPreview: 'openDoor();',
    description: 'Unlocks an adjacent closed gate if you are carrying a Key.'
  },
  read_input: {
    type: 'read_input',
    label: 'Read Rune',
    category: 'io',
    icon: 'scroll_in',
    cppPreview: 'cin >> rune;',
    description: 'Reads the mission input word into the rune variable (C++ input).'
  },
  say: {
    type: 'say',
    label: 'Echo Rune',
    category: 'io',
    icon: 'scroll_out',
    cppPreview: 'cout << rune;',
    description: 'Prints the stored rune word to the Output Console (C++ output).'
  },
  // Memory / Variables (Bridge 1.5 + World 2+)
  set_energy: {
    type: 'set_energy',
    label: 'Set energy',
    category: 'memory',
    icon: 'var',
    cppPreview: 'energy = 3;',
    defaultParams: { value: 3 },
    params: [{ key: 'value', type: 'number', label: '=', min: 0, max: 9 }],
    description: 'Stores a whole number inside the integer variable energy.'
  },
  change_energy: {
    type: 'change_energy',
    label: 'Change energy',
    category: 'memory',
    icon: 'var',
    cppPreview: 'energy += 1;',
    defaultParams: { delta: 1 },
    params: [{ key: 'delta', type: 'number', label: '+=', min: -5, max: 5 }],
    description: 'Adds (or subtracts) an amount from the energy variable.'
  },
  say_energy: {
    type: 'say_energy',
    label: 'Print energy',
    category: 'memory',
    icon: 'scroll_out',
    cppPreview: 'cout << energy;',
    description: 'Prints the current number stored in energy to Output.'
  },
  // 1D Arrays (World 4 — Temple of Memory)
  arr_set: {
    type: 'arr_set',
    label: 'Set slot',
    category: 'memory',
    icon: 'array',
    cppPreview: 'slots[0] = 5;',
    defaultParams: { index: 0, value: 5 },
    params: [
      { key: 'index', type: 'number', label: 'index', min: 0, max: 5 },
      { key: 'value', type: 'number', label: '=', min: 0, max: 9 }
    ],
    description: 'Stores a number into slots[index] (0-based indexing!).'
  },
  arr_swap: {
    type: 'arr_swap',
    label: 'Swap slots',
    category: 'memory',
    icon: 'swap',
    cppPreview: 'swap(slots[0], slots[1]);',
    defaultParams: { indexA: 0, indexB: 1 },
    params: [
      { key: 'indexA', type: 'number', label: 'a', min: 0, max: 5 },
      { key: 'indexB', type: 'number', label: 'b', min: 0, max: 5 }
    ],
    description: 'Swaps the values stored at two array indexes.'
  },
  say_arr: {
    type: 'say_arr',
    label: 'Print slot',
    category: 'memory',
    icon: 'scroll_out',
    cppPreview: 'cout << slots[0];',
    defaultParams: { index: 0 },
    params: [{ key: 'index', type: 'number', label: 'index', min: 0, max: 5 }],
    description: 'Prints the value stored at slots[index] to Output.'
  },
  // Logic / Conditionals (World 2 — Castle of Decisions)
  if_cond: {
    type: 'if_cond',
    label: 'If',
    category: 'logic',
    icon: 'branch',
    container: true,
    hasElse: false,
    cppPreview: 'if (...) { }',
    defaultParams: { condition: 'on_crystal' },
    params: [{ key: 'condition', type: 'condition', label: '' }],
    description: 'Runs the blocks inside only when the condition is true.'
  },
  if_else: {
    type: 'if_else',
    label: 'If / Else',
    category: 'logic',
    icon: 'branch',
    container: true,
    hasElse: true,
    cppPreview: 'if (...) { } else { }',
    defaultParams: { condition: 'path_right_clear' },
    params: [{ key: 'condition', type: 'condition', label: '' }],
    description: 'Runs the first group if true, otherwise runs the Else group.'
  },
  // Loops (World 3 — Forest of Repetition)
  repeat: {
    type: 'repeat',
    label: 'Repeat',
    category: 'loop',
    icon: 'loop',
    container: true,
    hasElse: false,
    cppPreview: 'for (int i = 0; i < N; i++) { }',
    defaultParams: { count: 3 },
    params: [{ key: 'count', type: 'number', label: 'times', min: 1, max: 12 }],
    description: 'Repeats the blocks inside a fixed number of times (C++ for loop).'
  },
  while_cond: {
    type: 'while_cond',
    label: 'While',
    category: 'loop',
    icon: 'loop',
    container: true,
    hasElse: false,
    cppPreview: 'while (...) { }',
    defaultParams: { condition: 'not_at_goal' },
    params: [{ key: 'condition', type: 'condition', label: '' }],
    description: 'Repeats the blocks inside as long as the condition stays true.'
  },
  do_while: {
    type: 'do_while',
    label: 'Do While',
    category: 'loop',
    icon: 'loop',
    container: true,
    hasElse: false,
    cppPreview: 'do { } while (...);',
    defaultParams: { condition: 'not_at_goal' },
    params: [{ key: 'condition', type: 'condition', label: 'while' }],
    description: 'Runs the blocks inside once first, then repeats while true.'
  }
};

export const VALID_BLOCK_TYPES = new Set(Object.keys(BLOCK_DEFS));
export const CONTAINER_BLOCK_TYPES = new Set(
  Object.values(BLOCK_DEFS)
    .filter((d) => d.container)
    .map((d) => d.type)
);

/**
 * Create a clean new AST block node with sensible defaults.
 * @param {string} type
 * @param {string} id
 */
export function createBlockNode(type, id) {
  const def = BLOCK_DEFS[type];
  const node = { id, type };
  if (def?.defaultParams) {
    Object.assign(node, def.defaultParams);
  }
  if (def?.container) {
    node.body = [];
    if (def.hasElse) node.elseBody = [];
  }
  return node;
}
