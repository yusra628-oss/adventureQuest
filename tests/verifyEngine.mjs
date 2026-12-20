/**
 * Headless Automated Verification Suite for LogicQuest Engine & World 1 Missions.
 * Run: node tests/verifyEngine.mjs
 */

import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { performance } from 'node:perf_hooks';

import { simulate } from '../js/engine/simulator.js';
import { validateMissionSchema, evaluateStars, mergeBestProgress } from '../js/engine/validator.js';
import { transpileToCpp } from '../js/engine/cppGen.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const world1Path = resolve(__dirname, '../js/data/missions/world1.json');

let passedCount = 0;
function test(name, fn) {
  try {
    fn();
    passedCount += 1;
    console.log(`  PASS  ${name}`);
  } catch (err) {
    console.error(`  FAIL  ${name}`);
    console.error(`        ${err.message}`);
    process.exitCode = 1;
  }
}

function mkAst(types) {
  return types.map((type, idx) => ({ id: `t_${idx + 1}`, type }));
}

async function run() {
  console.log('\nLogicQuest Engine & Mission Verification Suite\n');
  const raw = await readFile(world1Path, 'utf8');
  const pack = JSON.parse(raw);
  const missions = pack.missions;

  assert.ok(Array.isArray(missions) && missions.length === 6, 'World 1 must contain 6 missions.');

  // 1. Unique IDs & schema validation
  const seenIds = new Set();
  for (const m of missions) {
    test(`Schema valid: ${m.id} (${m.title})`, () => {
      assert.ok(!seenIds.has(m.id), `Duplicate mission ID: ${m.id}`);
      seenIds.add(m.id);
      const check = validateMissionSchema(m);
      assert.equal(check.valid, true, check.errors.join('; '));
    });
  }

  // 2. Reference & Par solutions + determinism + immutability + performance
  for (const m of missions) {
    test(`Reference & Par pass + deterministic + immutable + <20ms: ${m.id}`, () => {
      const snapshotBefore = JSON.stringify(m);

      const t0 = performance.now();
      const res1 = simulate(m, m.referenceSolution);
      const elapsed = performance.now() - t0;

      const res2 = simulate(m, m.referenceSolution);

      assert.equal(res1.passed, true, `Reference solution failed: ${res1.message}`);
      assert.deepEqual(res1, res2, 'Simulation must be strictly deterministic.');
      assert.equal(JSON.stringify(m), snapshotBefore, 'Mission object must never be mutated.');
      assert.ok(elapsed < 20, `Simulation too slow: ${elapsed.toFixed(2)}ms`);

      if (Array.isArray(m.parSolution)) {
        const parRes = simulate(m, m.parSolution);
        assert.equal(parRes.passed, true, `Par solution failed: ${parRes.message}`);
        const stars = evaluateStars({
          passed: parRes.passed,
          maxHintTierUsed: 0,
          blockCount: parRes.stats.blockCount,
          parBlocks: m.parBlocks
        });
        assert.equal(stars.total, 3, `Par solution should earn 3 stars on ${m.id}, got ${stars.total}`);
      }
    });
  }

  // 3. Outcome-based multiple valid solutions (DP-05)
  const byId = Object.fromEntries(missions.map((m) => [m.id, m]));

  test('Multiple valid solutions: w1_m02 alternate 7-block sequence accepted (2 stars)', () => {
    const alt = mkAst([
      'collect', 'move_right', 'move_right', 'move_down',
      'collect', 'move_right', 'move_down'
    ]);
    const res = simulate(byId.w1_m02, alt);
    assert.equal(res.passed, true, res.message);
    const stars = evaluateStars({
      passed: res.passed,
      maxHintTierUsed: 0,
      blockCount: res.stats.blockCount,
      parBlocks: byId.w1_m02.parBlocks
    });
    assert.equal(stars.solved, true);
    assert.equal(stars.independent, true);
    assert.equal(stars.efficient, false, 'Longer 7-block route should not earn 6-block Par star.');
  });

  test('Multiple valid solutions: w1_m05 echo at end works identically', () => {
    const alt = mkAst([
      'move_right', 'move_right', 'move_up', 'collect',
      'move_down', 'move_right', 'move_right', 'read_input', 'say'
    ]);
    const res = simulate(byId.w1_m05, alt);
    assert.equal(res.passed, true, res.message);
  });

  test('Multiple valid solutions: w1_m06 key-first + south-side gate unlock works', () => {
    const alt = mkAst([
      'move_right', 'move_down', 'move_right', 'move_right', 'move_right',
      'move_up', 'collect', 'move_down', 'move_left', 'move_left', 'move_left',
      'move_down', 'collect', 'move_down', 'move_right', 'move_right', 'move_right',
      'open_door', 'move_up', 'move_right', 'read_input', 'say'
    ]);
    const res = simulate(byId.w1_m06, alt);
    assert.equal(res.passed, true, res.message);
  });

  // 4. Negative & Edge-case diagnostics
  test('Edge case: EMPTY_PROGRAM', () => {
    const res = simulate(byId.w1_m01, []);
    assert.equal(res.passed, false);
    assert.equal(res.failureReason, 'EMPTY_PROGRAM');
  });

  test('Edge case: MAX_BLOCKS_EXCEEDED', () => {
    const res = simulate(byId.w1_m01, mkAst(Array(9).fill('move_right')));
    assert.equal(res.passed, false);
    assert.equal(res.failureReason, 'MAX_BLOCKS_EXCEEDED');
  });

  test('Edge case: BLOCK_NOT_ALLOWED', () => {
    const res = simulate(byId.w1_m01, mkAst(['move_left']));
    assert.equal(res.passed, false);
    assert.equal(res.failureReason, 'BLOCK_NOT_ALLOWED');
  });

  test('Edge case: OUT_OF_BOUNDS', () => {
    const res = simulate(byId.w1_m01, mkAst(['move_right', 'move_right', 'move_right', 'move_right']));
    assert.equal(res.passed, false);
    assert.equal(res.failureReason, 'OUT_OF_BOUNDS');
    assert.equal(res.failedStep, 4);
  });

  test('Edge case: COLLISION_WALL', () => {
    const res = simulate(byId.w1_m02, mkAst(['move_down']));
    assert.equal(res.passed, false);
    assert.equal(res.failureReason, 'COLLISION_WALL');
    assert.equal(res.failedStep, 1);
  });

  test('Edge case: GOAL_NOT_REACHED', () => {
    const res = simulate(byId.w1_m01, mkAst(['move_right', 'move_right']));
    assert.equal(res.passed, false);
    assert.equal(res.failureReason, 'GOAL_NOT_REACHED');
  });

  test('Edge case: CRYSTALS_MISSING when stepping onto Goal without collecting', () => {
    const res = simulate(byId.w1_m02, mkAst(['move_right', 'move_right', 'move_right', 'move_down', 'move_down']));
    assert.equal(res.passed, false);
    assert.equal(res.failureReason, 'CRYSTALS_MISSING');
  });

  test('Edge case: KEY_REQUIRED when unlocking gate without key', () => {
    const res = simulate(byId.w1_m04, mkAst(['move_right', 'move_right', 'move_down', 'move_down', 'open_door']));
    assert.equal(res.passed, false);
    assert.equal(res.failureReason, 'KEY_REQUIRED');
  });

  test('Edge case: DOOR_LOCKED when walking into closed gate', () => {
    const res = simulate(byId.w1_m04, mkAst(['move_right', 'move_right', 'move_down', 'move_down', 'move_left']));
    assert.equal(res.passed, false);
    assert.equal(res.failureReason, 'DOOR_LOCKED');
  });

  test('Edge case: NO_DOOR_NEARBY', () => {
    const res = simulate(byId.w1_m04, mkAst(['open_door']));
    assert.equal(res.passed, false);
    assert.equal(res.failureReason, 'NO_DOOR_NEARBY');
  });

  test('Edge case: RUNE_EMPTY when calling say before read_input', () => {
    const res = simulate(byId.w1_m05, mkAst(['say']));
    assert.equal(res.passed, false);
    assert.equal(res.failureReason, 'RUNE_EMPTY');
  });

  test('Edge case: NO_INPUT_LEFT when reading input twice', () => {
    const res = simulate(byId.w1_m05, mkAst(['read_input', 'read_input']));
    assert.equal(res.passed, false);
    assert.equal(res.failureReason, 'NO_INPUT_LEFT');
  });

  test('Edge case: OUTPUT_MISSING when reaching Goal without echo', () => {
    const res = simulate(byId.w1_m05, mkAst(['move_right', 'move_right', 'move_up', 'collect', 'move_down', 'move_right', 'move_right']));
    assert.equal(res.passed, false);
    assert.equal(res.failureReason, 'OUTPUT_MISSING');
  });

  test('Edge case: maxSteps safety cap triggers INFINITE_LOOP_DETECTED', () => {
    const res = simulate(byId.w1_m01, mkAst(['move_right', 'move_right', 'move_right']), { maxSteps: 2 });
    assert.equal(res.passed, false);
    assert.equal(res.failureReason, 'INFINITE_LOOP_DETECTED');
  });

  test('Edge case: COLLECT_EMPTY is harmless and non-fatal', () => {
    const res = simulate(byId.w1_m02, mkAst(['collect', 'move_right', 'move_right', 'move_down', 'collect', 'move_right', 'move_down']));
    assert.equal(res.passed, true, res.message);
  });

  // 5. C++ Transpiler Accuracy
  test('Transpiler: Minimal C++ without <string> for non-IO program', () => {
    const ast = mkAst(['move_right', 'collect']);
    const out = transpileToCpp(ast, { showBoilerplate: true });
    assert.ok(out.code.includes('#include <iostream>'));
    assert.ok(!out.code.includes('#include <string>'), 'Should not include <string> when unused.');
    assert.ok(!out.code.includes('string rune;'));
    const opens = (out.code.match(/\{/g) || []).length;
    const closes = (out.code.match(/\}/g) || []).length;
    assert.equal(opens, closes, 'Braces must be balanced.');
    assert.equal(out.lines.filter((l) => l.blockId === 't_1').length, 1);
    assert.equal(out.lines.filter((l) => l.blockId === 't_2').length, 1);
    assert.ok(out.lines.every((l) => l.explanation.length > 5));
  });

  test('Transpiler: Includes <string> and declares rune for IO program', () => {
    const ast = mkAst(['read_input', 'say']);
    const out = transpileToCpp(ast, { showBoilerplate: true });
    assert.ok(out.code.includes('#include <string>'));
    assert.ok(out.code.includes('string rune;'));
    assert.ok(out.code.includes('cin >> rune;'));
    assert.ok(out.code.includes('cout << rune;'));
  });

  test('Transpiler: Raw view hides boilerplate frame', () => {
    const ast = mkAst(['move_right']);
    const out = transpileToCpp(ast, { showBoilerplate: false });
    assert.equal(out.code, 'moveRight();');
    assert.equal(out.lines[0].blockId, 't_1');
  });

  // 6. Star & Non-Farming Reward Integrity
  test('Rewards: Monotonic star merge and anti-farming replay', () => {
    const first = mergeBestProgress(
      null,
      { solved: true, independent: false, efficient: false, total: 1 },
      { xp: 50, crystals: 10 },
      5
    );
    assert.equal(first.xpDelta, 50);
    assert.equal(first.crystalsDelta, 10);
    assert.equal(first.isFirstCompletion, true);

    const repeatSame = mergeBestProgress(
      first.record,
      { solved: true, independent: false, efficient: false, total: 1 },
      { xp: 50, crystals: 10 },
      5
    );
    assert.equal(repeatSame.xpDelta, 0, 'Must not farm XP on identical replay.');
    assert.equal(repeatSame.crystalsDelta, 0, 'Must not farm crystals on identical replay.');

    const improved = mergeBestProgress(
      repeatSame.record,
      { solved: true, independent: true, efficient: true, total: 3 },
      { xp: 50, crystals: 10 },
      3
    );
    assert.equal(improved.xpDelta, 40, 'Should award only new bonus stars (15 + 25).');
    assert.equal(improved.crystalsDelta, 15, 'Should award only new bonus crystals (5 + 10).');
    assert.equal(improved.record.stars.total, 3);
    assert.equal(improved.record.bestBlocks, 3);

    const worseReplay = mergeBestProgress(
      improved.record,
      { solved: true, independent: false, efficient: false, total: 1 },
      { xp: 50, crystals: 10 },
      7
    );
    assert.equal(worseReplay.record.stars.total, 3, 'Never downgrade previously earned stars.');
    assert.equal(worseReplay.record.bestBlocks, 3, 'Never worsen best block record.');
    assert.equal(worseReplay.xpDelta, 0);
  });

  console.log(`\nCompleted: ${passedCount} checks passed.\n`);
  if (process.exitCode) {
    process.exit(process.exitCode);
  }
}

run().catch((err) => {
  console.error('Fatal verifier error:', err);
  process.exit(1);
});
