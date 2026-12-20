/**
 * Pure-JS Recursive AST-to-C++ Transpiler with Exact Line-Map Precision (ACC-01..ACC-05).
 * Supports sequencing, I/O, variables, 1D arrays, if/if-else, repeat(for), while & do-while.
 * Zero DOM dependencies (DP-02).
 */

import { CONDITION_DEFS } from '../data/blocks.js';

const SIMPLE_CPP = {
  move_right: { code: 'moveRight();', explanation: 'Game command: moves the explorer 1 tile right (east).' },
  move_left: { code: 'moveLeft();', explanation: 'Game command: moves the explorer 1 tile left (west).' },
  move_up: { code: 'moveUp();', explanation: 'Game command: moves the explorer 1 tile up (north).' },
  move_down: { code: 'moveDown();', explanation: 'Game command: moves the explorer 1 tile down (south).' },
  collect: { code: 'collect();', explanation: 'Game command: picks up a Knowledge Crystal or Key on the current tile.' },
  open_door: { code: 'openDoor();', explanation: 'Game command: unlocks an adjacent closed gate using a Key.' },
  read_input: { code: 'cin >> rune;', explanation: 'C++ input: >> reads the incoming word into the string variable "rune".' },
  say: { code: 'cout << rune;', explanation: 'C++ output: << sends the value of "rune" to the Output Console.' },
  say_energy: { code: 'cout << energy;', explanation: 'C++ output: prints the integer variable "energy".' }
};

function scanAstFeatures(ast, out = { io: false, energy: false, array: false, swap: false }) {
  if (!Array.isArray(ast)) return out;
  for (const b of ast) {
    if (!b || typeof b !== 'object') continue;
    if (b.type === 'read_input' || b.type === 'say') out.io = true;
    if (b.type === 'set_energy' || b.type === 'change_energy' || b.type === 'say_energy') out.energy = true;
    if (typeof b.condition === 'string' && b.condition.startsWith('energy_')) out.energy = true;
    if (b.type === 'arr_set' || b.type === 'arr_swap' || b.type === 'say_arr') out.array = true;
    if (b.type === 'arr_swap') out.swap = true;
    if (Array.isArray(b.body)) scanAstFeatures(b.body, out);
    if (Array.isArray(b.elseBody)) scanAstFeatures(b.elseBody, out);
  }
  return out;
}

function condCpp(condId) {
  return CONDITION_DEFS[condId]?.cpp || 'false';
}

/**
 * Transpile a visual block AST into accurate, indented C++ with exact line mapping.
 *
 * @param {Array<object>} ast
 * @param {{ showBoilerplate?: boolean, initialEnergy?: number, initialArray?: number[] | null }} [options]
 */
export function transpileToCpp(ast, options = {}) {
  const showBoilerplate = Boolean(options.showBoilerplate);
  const safeAst = Array.isArray(ast) ? ast : [];
  const feat = scanAstFeatures(safeAst);
  if (typeof options.initialEnergy === 'number') feat.energy = true;
  if (Array.isArray(options.initialArray) && options.initialArray.length > 0) feat.array = true;

  const rawLines = [];
  const push = (text, blockId, isFrame, explanation) => {
    rawLines.push({ text, blockId: blockId ?? null, isFrame: Boolean(isFrame), explanation });
  };

  if (showBoilerplate) {
    push('#include <iostream>', null, true, 'Includes C++ input/output tools (cin and cout).');
    if (feat.io) push('#include <string>', null, true, 'Includes std::string to store text words like "SUN".');
    if (feat.swap) push('#include <algorithm>', null, true, 'Includes std::swap() to swap two values cleanly.');
    push('using namespace std;', null, true, 'Lets us write cin, cout, string, and swap without std::.');
    push('', null, true, 'Blank line for readability.');
    push('int main() {', null, true, 'Every C++ program starts executing at the top of main().');
    if (feat.io) push('    string rune;', null, true, 'Declares a text variable named "rune".');
    if (feat.energy) {
      const initE = typeof options.initialEnergy === 'number' ? options.initialEnergy : 0;
      push(`    int energy = ${initE};`, null, true, `Declares integer variable "energy" starting at ${initE}.`);
    }
    if (feat.array) {
      const arr = Array.isArray(options.initialArray) ? options.initialArray : [];
      push(
        `    int slots[${arr.length || 1}] = {${arr.join(', ')}};`,
        null,
        true,
        `Declares a 0-based array of ${arr.length} integer slots (indexes 0..${Math.max(0, arr.length - 1)}).`
      );
    }
  }

  const baseIndent = showBoilerplate ? 1 : 0;
  const pad = (lvl) => '    '.repeat(lvl);

  function emitList(list, lvl, depthTag = 0) {
    if (!Array.isArray(list) || list.length === 0) {
      if (depthTag === 0) {
        push(`${pad(lvl)}// Your blocks will appear here as C++ statements`, null, true, 'Comments start with // and are ignored by C++.');
      } else {
        push(`${pad(lvl)}// (empty)`, null, true, 'Add blocks inside this container to run them.');
      }
      return;
    }

    for (const block of list) {
      if (!block || typeof block !== 'object') continue;
      if (SIMPLE_CPP[block.type]) {
        const entry = SIMPLE_CPP[block.type];
        push(`${pad(lvl)}${entry.code}`, block.id, false, entry.explanation);
        continue;
      }

      if (block.type === 'set_energy') {
        const val = Number.isFinite(Number(block.value)) ? Math.floor(Number(block.value)) : 0;
        push(`${pad(lvl)}energy = ${val};`, block.id, false, `Assigns the number ${val} into the variable "energy".`);
        continue;
      }

      if (block.type === 'change_energy') {
        const d = Number.isFinite(Number(block.delta)) ? Math.floor(Number(block.delta)) : 0;
        const op = d >= 0 ? `+= ${d}` : `-= ${Math.abs(d)}`;
        push(`${pad(lvl)}energy ${op};`, block.id, false, `Updates "energy" by ${d >= 0 ? `+${d}` : d}.`);
        continue;
      }

      if (block.type === 'arr_set') {
        const idx = Math.floor(Number(block.index));
        const val = Math.floor(Number(block.value));
        push(`${pad(lvl)}slots[${idx}] = ${val};`, block.id, false, `Sets array element at 0-based index ${idx} to ${val}.`);
        continue;
      }

      if (block.type === 'arr_swap') {
        const a = Math.floor(Number(block.indexA));
        const b = Math.floor(Number(block.indexB));
        push(`${pad(lvl)}swap(slots[${a}], slots[${b}]);`, block.id, false, `Swaps values stored at index ${a} and index ${b}.`);
        continue;
      }

      if (block.type === 'say_arr') {
        const idx = Math.floor(Number(block.index));
        push(`${pad(lvl)}cout << slots[${idx}];`, block.id, false, `Prints the value stored at 0-based index ${idx}.`);
        continue;
      }

      if (block.type === 'if_cond') {
        const expr = condCpp(block.condition);
        push(`${pad(lvl)}if (${expr}) {`, block.id, false, `Checks if (${expr}) is true; if so, runs the lines inside { }.`);
        emitList(block.body, lvl + 1, depthTag + 1);
        push(`${pad(lvl)}}`, block.id, true, 'Closes the if block.');
        continue;
      }

      if (block.type === 'if_else') {
        const expr = condCpp(block.condition);
        push(`${pad(lvl)}if (${expr}) {`, block.id, false, `Runs the first branch if (${expr}) is true.`);
        emitList(block.body, lvl + 1, depthTag + 1);
        push(`${pad(lvl)}} else {`, block.id, true, 'Otherwise runs this fallback else branch.');
        emitList(block.elseBody, lvl + 1, depthTag + 1);
        push(`${pad(lvl)}}`, block.id, true, 'Closes the if/else statement.');
        continue;
      }

      if (block.type === 'repeat') {
        const count = Number.isInteger(Number(block.count)) ? Number(block.count) : 0;
        const loopVar = depthTag === 0 ? 'i' : depthTag === 1 ? 'j' : 'k';
        push(
          `${pad(lvl)}for (int ${loopVar} = 0; ${loopVar} < ${count}; ${loopVar}++) {`,
          block.id,
          false,
          `For loop: starts ${loopVar} at 0 and repeats ${count} times (0..${Math.max(0, count - 1)}).`
        );
        emitList(block.body, lvl + 1, depthTag + 1);
        push(`${pad(lvl)}}`, block.id, true, 'Closes the for loop; jumps back up to check the counter.');
        continue;
      }

      if (block.type === 'while_cond') {
        const expr = condCpp(block.condition);
        push(`${pad(lvl)}while (${expr}) {`, block.id, false, `While loop: keeps repeating as long as (${expr}) stays true.`);
        emitList(block.body, lvl + 1, depthTag + 1);
        push(`${pad(lvl)}}`, block.id, true, 'Closes the while loop and re-checks the condition.');
        continue;
      }

      if (block.type === 'do_while') {
        const expr = condCpp(block.condition);
        push(`${pad(lvl)}do {`, block.id, false, 'Do-while loop: runs the body once BEFORE checking the condition.');
        emitList(block.body, lvl + 1, depthTag + 1);
        push(`${pad(lvl)}} while (${expr});`, block.id, true, `Checks (${expr}) at the end; ends with a semicolon (;).`);
      }
    }
  }

  emitList(safeAst, baseIndent, 0);

  if (showBoilerplate) {
    push('    return 0;', null, true, 'Tells the operating system that the program finished cleanly.');
    push('}', null, true, 'Closing curly brace marking the end of main().');
  }

  const lines = rawLines.map((line, index) => ({ lineNum: index + 1, ...line }));
  return { code: lines.map((l) => l.text).join('\n'), lines };
}
