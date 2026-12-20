/**
 * Pure-JS Mission Schema Validator, Star Evaluator & Non-Farming Reward Merger.
 * Zero DOM dependencies (DP-02, ACC-06, ACC-07).
 */

import { VALID_BLOCK_TYPES } from '../data/blocks.js';

const VALID_TILES = new Set(['.', '#', 'S', 'G', 'C', 'K', 'D']);

export function validateMissionSchema(mission) {
  const errors = [];
  if (!mission || typeof mission !== 'object') {
    return { valid: false, errors: ['Mission must be an object.'] };
  }

  const reqStrings = ['id', 'title', 'story', 'type', 'difficulty', 'learningObjective'];
  for (const field of reqStrings) {
    if (typeof mission[field] !== 'string' || mission[field].trim() === '') {
      errors.push(`Missing or invalid string field "${field}".`);
    }
  }

  if (typeof mission.world !== 'number' || mission.world < 1) {
    errors.push('Field "world" must be a positive number.');
  }

  if (!Array.isArray(mission.objectives) || mission.objectives.length === 0) {
    errors.push('Field "objectives" must be a non-empty array.');
  }

  if (!Array.isArray(mission.concepts) || mission.concepts.length === 0) {
    errors.push('Field "concepts" must be a non-empty array.');
  }

  if (!Array.isArray(mission.hints) || mission.hints.length < 3) {
    errors.push('Field "hints" must contain at least 3 progressive hints.');
  }

  if (!Array.isArray(mission.allowedBlocks) || mission.allowedBlocks.length === 0) {
    errors.push('Field "allowedBlocks" must be a non-empty array.');
  } else {
    for (const b of mission.allowedBlocks) {
      if (!VALID_BLOCK_TYPES.has(b)) {
        errors.push(`Invalid block type "${b}" in allowedBlocks.`);
      }
    }
  }

  if (typeof mission.maxBlocks !== 'number' || mission.maxBlocks < 1) {
    errors.push('Field "maxBlocks" must be >= 1.');
  }
  if (typeof mission.parBlocks !== 'number' || mission.parBlocks < 1) {
    errors.push('Field "parBlocks" must be >= 1.');
  }
  if (
    typeof mission.parBlocks === 'number' &&
    typeof mission.maxBlocks === 'number' &&
    mission.parBlocks > mission.maxBlocks
  ) {
    errors.push(`parBlocks (${mission.parBlocks}) cannot exceed maxBlocks (${mission.maxBlocks}).`);
  }

  if (!mission.grid || typeof mission.grid !== 'object') {
    errors.push('Missing "grid" object.');
  } else {
    const { rows, cols, layout } = mission.grid;
    if (!Number.isInteger(rows) || rows < 1 || !Number.isInteger(cols) || cols < 1) {
      errors.push('Grid rows and cols must be positive integers.');
    } else if (!Array.isArray(layout) || layout.length !== rows) {
      errors.push(`Grid layout length must equal rows (${rows}).`);
    } else {
      let startCount = 0;
      let goalCount = 0;
      for (let r = 0; r < rows; r++) {
        const tokens = typeof layout[r] === 'string' ? layout[r].trim().split(/\s+/) : [];
        if (tokens.length !== cols) {
          errors.push(`Grid row ${r} has ${tokens.length} columns; expected ${cols}.`);
        }
        for (const t of tokens) {
          if (!VALID_TILES.has(t)) {
            errors.push(`Invalid tile symbol "${t}" at row ${r}.`);
          }
          if (t === 'S') startCount += 1;
          if (t === 'G') goalCount += 1;
        }
      }
      if (startCount !== 1) errors.push(`Grid must contain exactly 1 start "S" (found ${startCount}).`);
      if (goalCount < 1) errors.push('Grid must contain at least 1 goal "G".');
    }
  }

  if (!Array.isArray(mission.referenceSolution) || mission.referenceSolution.length === 0) {
    errors.push('Field "referenceSolution" must be a non-empty AST array.');
  }

  return { valid: errors.length === 0, errors };
}

export function evaluateStars({ passed, maxHintTierUsed, blockCount, parBlocks }) {
  if (!passed) {
    return { solved: false, independent: false, efficient: false, total: 0 };
  }
  const solved = true;
  const independent = maxHintTierUsed < 3;
  const efficient = blockCount <= parBlocks;
  const total = (solved ? 1 : 0) + (independent ? 1 : 0) + (efficient ? 1 : 0);
  return { solved, independent, efficient, total };
}

export function mergeBestProgress(previous, earned, baseReward = {}, blockCount = 0, meta = {}) {
  const prev = previous || {
    completed: false,
    stars: { solved: false, independent: false, efficient: false, total: 0 },
    bestBlocks: null,
    attempts: 0,
    lastCompletedAt: null
  };

  const baseXp = typeof baseReward.xp === 'number' ? baseReward.xp : 50;
  const baseCrystals = typeof baseReward.crystals === 'number' ? baseReward.crystals : 10;

  let xpDelta = 0;
  let crystalsDelta = 0;

  if (earned.solved && !prev.stars.solved) {
    xpDelta += baseXp;
    crystalsDelta += baseCrystals;
  }
  if (earned.independent && !prev.stars.independent) {
    xpDelta += 15;
    crystalsDelta += 5;
  }
  if (earned.efficient && !prev.stars.efficient) {
    xpDelta += 25;
    crystalsDelta += 10;
  }

  const mergedStars = {
    solved: prev.stars.solved || earned.solved,
    independent: prev.stars.independent || earned.independent,
    efficient: prev.stars.efficient || earned.efficient,
    total: 0
  };
  mergedStars.total =
    (mergedStars.solved ? 1 : 0) +
    (mergedStars.independent ? 1 : 0) +
    (mergedStars.efficient ? 1 : 0);

  const bestBlocks =
    earned.solved && (prev.bestBlocks === null || blockCount < prev.bestBlocks)
      ? blockCount
      : prev.bestBlocks;

  return {
    record: {
      completed: prev.completed || earned.solved,
      stars: mergedStars,
      bestBlocks,
      attempts: (prev.attempts || 0) + (meta.attemptsDelta || 0),
      lastCompletedAt: earned.solved ? meta.timestamp || new Date().toISOString() : prev.lastCompletedAt || null
    },
    xpDelta,
    crystalsDelta,
    isFirstCompletion: earned.solved && !prev.completed
  };
}
