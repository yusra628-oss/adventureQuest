/**
 * World metadata for LogicQuest (Phase 2 V1 — All 5 Core Worlds Playable!).
 */

export const WORLDS = [
  {
    id: 1,
    slug: 'village-of-instructions',
    name: 'Village of Instructions',
    shardName: 'Shard of Sequence',
    tagline: 'Restore the broken helper paths, gates, and village beacon.',
    concepts: ['Sequencing', 'Decomposition', 'Task Order', 'Input / Output'],
    cppFocus: 'Statements, execution order, cin & cout',
    missionFile: './js/data/missions/world1.json',
    unlockedByDefault: true,
    accent: '#06b6d4',
    phase: 'MVP'
  },
  {
    id: 2,
    slug: 'castle-of-decisions',
    name: 'Castle of Decisions',
    shardName: 'Shard of Logic',
    tagline: 'Master rune variables, true/false sensors, branching gates & bug fixes.',
    concepts: ['Variables', 'Conditions', 'Branching', 'Debugging'],
    cppFocus: 'int, if, if-else, comparisons & && / ||',
    missionFile: './js/data/missions/world2.json',
    unlockedByDefault: false,
    accent: '#8b5cf6',
    phase: 'V1'
  },
  {
    id: 3,
    slug: 'forest-of-repetition',
    name: 'Forest of Repetition',
    shardName: 'Shard of Rhythm',
    tagline: 'Recognize patterns and tame looping forest paths with fewer blocks.',
    concepts: ['Patterns', 'For Loops', 'While Loops', 'Debugging'],
    cppFocus: 'for, while, do-while & stopping rules',
    missionFile: './js/data/missions/world3.json',
    unlockedByDefault: false,
    accent: '#f59e0b',
    phase: 'V1'
  },
  {
    id: 4,
    slug: 'temple-of-memory',
    name: 'Temple of Memory',
    shardName: 'Shard of Order',
    tagline: 'Organize numbered pedestals using 0-based indexing and value swaps.',
    concepts: ['Arrays', 'Indexing', 'Swapping', 'Debugging'],
    cppFocus: '1D arrays, slots[i], traversal & swap()',
    missionFile: './js/data/missions/world4.json',
    unlockedByDefault: false,
    accent: '#14b8a6',
    phase: 'V1'
  },
  {
    id: 5,
    slug: 'kingdom-of-algorithms',
    name: 'Kingdom of Algorithms',
    shardName: 'The Logic Core',
    tagline: 'Combine loops, logic, memory & debugging to reforge the Logic Crystal.',
    concepts: ['Algorithms', 'Nested Loops', 'Efficiency', 'Combined Logic'],
    cppFocus: 'Nested loops, combined if + loops & multi-step logic',
    missionFile: './js/data/missions/world5.json',
    unlockedByDefault: false,
    accent: '#f43f5e',
    phase: 'V1'
  }
];
