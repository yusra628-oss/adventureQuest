# LogicQuest — Software Requirements Specification (SRS)

**Project Name:** LogicQuest  
**Version:** 1.1 (Expanded UI/UX, Design Principles, Performance, Accuracy, Live Testing & Full Implementation Plan)  
**Target Platform:** Web Browser (Desktop, Tablet, Mobile)  
**Primary Taught Language:** C++  
**Initial Tech Stack:** HTML5, CSS3, JavaScript (ES Modules), Browser LocalStorage  

---

## 1. Purpose & Scope

### 1.1 Purpose
This document defines the complete functional, non-functional, educational, gameplay, technical, and data requirements for **LogicQuest**, an interactive 2D adventure-based educational game designed to teach absolute beginners programming and computational thinking.

### 1.2 Core Educational Philosophy
Unlike syntax-first coding platforms, LogicQuest follows a **Logic-First, Syntax-Second** pedagogy:
1. Learners analyze a problem inside a game environment.
2. Learners construct a visual logic solution without syntax errors.
3. Learners execute, observe, and debug their solution step by step.
4. Learners inspect the exact corresponding **C++ code** and gradually transition to editing and writing code.

### 1.3 Target Audience
- Primary: Students who have **never programmed before** and want to build logical thinking and programming fundamentals from scratch.
- Secondary (Future V3): Teachers and classrooms assigning and tracking beginner programming missions.

### 1.4 Release Phases (Priority Legend)
Requirements throughout this document are tagged with their target release phase:

| Tag | Phase | Description |
| :--- | :--- | :--- |
| **`[MVP]`** | Phase 1 — Vertical Slice | Playable browser prototype covering World 1 (5–6 missions), visual block editor, pure-JS puzzle engine, read-only C++ bridge, hints, stars, and LocalStorage saving. |
| **`[V1]`** | Phase 2 — Core Solo Game | All 5 core worlds, variables bridge, Debugging Detective Mode, Concept Mastery Dashboard, achievements, customization, and JSON save export/import. |
| **`[V2]`** | Phase 3 — Learning Lab | Editable C++ subset sandbox, standalone Puzzle/Algorithm/Daily modes, printable certificates, and zero-backend teacher JSON mission import/export. |
| **`[V3]`** | Phase 4 — Online Platform | User accounts & cloud sync, full Teacher & Classroom platform, optional sandboxed real C++ execution, and guardrailed AI Tutor. |

---

## 2. Game Concept, Storyline & World Requirements

### 2.1 Storyline Requirements
- **REQ-ST-01 `[MVP]`:** The game shall be set in **LogicLand**, where the central **Logic Crystal** has shattered into **5 Great Shards** (and collectible Knowledge Shards) due to a disturbance called *The Null Static*.
- **REQ-ST-02 `[MVP]`:** The player shall act as an Apprentice Explorer equipped with a *Rune Tablet* (visual command workspace) and guided by a floating lantern companion (**Byte**) whose visual state reflects execution feedback.
- **REQ-ST-03 `[V1]`:** Restoring a world's Great Shard shall visibly transform that world on the World Map and unlock progression toward the final challenge.
- **REQ-ST-04 `[V1]`:** The final world shall culminate in a multi-concept Boss Challenge restoring the Logic Crystal.
- **REQ-ST-05 `[MVP]`:** Story dialogue must be brief (1–3 sentences per beat), skippable, and integrated seamlessly into missions so gameplay remains fast-paced.

### 2.2 Curriculum & World Requirements

| World | Name | Required Logic Concepts | Required C++ Mapping | Priority |
| :--- | :--- | :--- | :--- | :--- |
| **World 1** | Village of Instructions | Instructions, sequencing, task decomposition, input/output, step order | Basic statements, sequential execution, `cout`, `cin` | **`[MVP]`** |
| **Bridge 1.5** | Vault of Runes (Variables Mini-Zone) | Storing and updating named values | `int`, `string`, assignment (`=`), basic data types | **`[V1]`** |
| **World 2** | Castle of Decisions | Conditions, true/false logic, branching paths, logical reasoning | `if`, `if-else`, `else if`, nested `if`, comparison & logical operators (`==`, `<`, `>`, `&&`, `\|\|`, `!`) | **`[V1]`** |
| **World 3** | Forest of Repetition | Pattern recognition, counting, loop termination, avoiding infinite loops | `for`, `while`, `do-while`, loop counters, basic `break` | **`[V1]`** |
| **World 4** | Temple of Memory | Organizing collections, 0-based positions/indexes, searching, traversal | 1D arrays, array indexing, traversing arrays, basic min/max/sum/swap | **`[V1]`** |
| **World 5** | Kingdom of Algorithms | Decomposition, combining concepts, planning, debugging, efficiency | Nested loops, combined conditionals & loops, basic algorithms | **`[V1]`** |
| **Future Worlds** | Worlds 6–10 | Functions, Strings, Structs/OOP, References/Pointers, Recursion | `void`/return functions, `std::string`, `class`/`struct`, `&`/`*`, recursion | **`[V2/V3]`** |

- **REQ-CR-01 `[V1]`:** Difficulty must progress gradually using a structured mission arc per concept: *Discover → Practice → Apply/Twist → Master/Debug*.
- **REQ-CR-02 `[MVP]`:** Every mission must explicitly define at least one measurable learning objective and concept tag(s).

---

## 3. Functional Requirements

### 3.1 User Profile & Character Management
- **FR-01 `[MVP]`:** The system must allow a student to start playing immediately with a local profile (nickname and default avatar) without requiring account registration or login.
- **FR-02 `[V1]`:** The system must allow players to customize their explorer (avatar preset, cloak color, headgear, companion tint), unlocking additional cosmetics through gameplay achievements and Knowledge Crystals.
- **FR-03 `[V3]`:** The system must support secure authentication (student and teacher accounts), password recovery, and cloud profile synchronization across devices.

### 3.2 World, Mission & Game Navigation
- **FR-04 `[MVP]`:** The system must provide a Welcome Screen, World Selection Map, Mission Selection view, Active Play view, and Mission Completion view.
- **FR-05 `[MVP]`:** The system must visually distinguish locked, unlocked, in-progress, and completed missions along with earned stars/medals.
- **FR-06 `[MVP]`:** The system must load worlds and missions dynamically from structured external JSON data files so new missions can be added without rewriting engine code.
- **FR-07 `[V1]`:** The system must support unlocking subsequent worlds automatically upon completing required missions/shards in the preceding world (with an optional override/unlock setting for educators/practice).

### 3.3 Core Mission Lifecycle
- **FR-08 `[MVP]`:** Every mission must follow a consistent flow:
  1. Introduce story & problem context.
  2. Display clear objective(s) and optional par/efficiency target.
  3. Let the player inspect the interactive game grid.
  4. Let the player build/arrange visual commands (or edit code in higher stages).
  5. Execute the solution with visual feedback.
  6. Provide diagnostic feedback on failure or celebration on success.
  7. Present the programming concept explanation and corresponding C++ code.
  8. Award XP, Knowledge Crystals, and stars/badges.
  9. Unlock the next mission.
- **FR-09 `[MVP]`:** The system must support core mission archetypes: navigation/maze, obstacle avoidance, treasure/resource collection, and door/switch opening.
- **FR-10 `[V1]`:** The system must support advanced archetypes: pattern-recognition/repetition puzzles, input/output NPC quests, conditional decision gates, array/memory pedestal challenges, debugging repair missions, and multi-concept boss challenges.

### 3.4 Visual Programming & Command Workspace
- **FR-11 `[MVP]`:** The system must provide a mission-scoped block palette displaying only commands permitted for the current mission (`allowedBlocks`).
- **FR-12 `[MVP]`:** The system must support dual-mode block interaction: **click/tap-to-add with reorder buttons** (primary, mobile-safe) and optional **pointer drag-and-drop reordering** (desktop enhancement).
- **FR-13 `[MVP]`:** The system must support adding, rearranging, editing parameters, deleting, clearing, undoing (`Ctrl+Z`), and redoing (`Ctrl+Y`) visual commands.
- **FR-14 `[MVP]`:** The system must store the player's program internally as a structured JSON **Abstract Syntax Tree (AST)** rather than raw DOM HTML or unparsed strings.
- **FR-15 `[V1]`:** The system must support nested visual container blocks for `if`, `if-else`, `repeat N times`, `while`, `do-while`, and nested loops, as well as variable/array access blocks.
- **FR-16 `[MVP]`:** The system must display a live block counter (e.g., `5 / 10 max`, `Par: 4`).
- **FR-17 `[MVP]`:** The system must automatically preserve a player's in-progress command draft while iterating or retrying a mission.

### 3.5 Puzzle Engine, Execution & Simulation
- **FR-18 `[MVP]`:** The puzzle engine must be implemented as pure, UI-independent JavaScript modules separated from DOM rendering, CSS, and timers.
- **FR-19 `[MVP]`:** The engine must deterministically execute the student's AST against a cloned initial mission state and emit an ordered array of **Execution Trace Frames** (`step`, `blockId`, `pos`, `event`, `vars`, `message`).
- **FR-20 `[MVP]`:** The engine must handle grid bounds, static obstacles/walls, collectibles, doors/switches, goal tiles, and entity coordinates accurately.
- **FR-21 `[V1]`:** The engine must support dynamic world elements: conditional sensors (e.g., `pathAheadClear`, `hasKey`), patrol entities, input queues (`cin`), output logs (`cout`), variables, and 1D arrays.
- **FR-22 `[MVP]`:** The engine must enforce a configurable `MAX_STEPS` execution cap (e.g., 200 steps) to safely detect and halt infinite loops.
- **FR-23 `[MVP]`:** The system must provide playback controls: **Run**, **Step** (1 frame per click), **Pause**, **Speed Toggle (1x / 2x)**, and **Reset**.
- **FR-24 `[MVP]`:** During execution, the UI must simultaneously highlight the active visual block, the animated character/tile action on the grid, and the corresponding C++ line.

### 3.6 Command Validation & Multiple-Solution Support
- **FR-25 `[MVP]`:** The system must validate mission success based on **final world state / goal post-conditions** (e.g., reached goal, all required items collected, expected output matched), not exact string matching against a single reference solution.
- **FR-26 `[MVP]`:** The system must recognize and reward multiple valid solutions using a 3-tier Mastery Star / Medal system:
  - **Star 1 (Solved):** Goal conditions met with any valid solution.
  - **Star 2 (Independent):** Solved without revealing the highest-tier hint.
  - **Star 3 (Efficient / Par):** Solved at or below the mission's target block count (`parBlocks`).
- **FR-27 `[V1]`:** For missions where a more efficient construct exists (e.g., loop vs. repeated moves), the completion screen should display a **Compare Approaches** explanation without penalizing valid brute-force completion.

### 3.7 Logic-to-C++ Learning System
- **FR-28 `[MVP]`:** The system must include an **AST-to-C++ Transpiler** that converts the student's visual block program into clean, properly indented, beginner-readable C++ code.
- **FR-29 `[MVP]`:** The system must provide a synchronized **Code Mirror** panel linking visual blocks to their exact C++ statements and offering plain-language line-by-line explanations on hover/click.
- **FR-30 `[MVP]`:** The system must introduce C++ boilerplate (`#include <iostream>`, `int main()`) gently (visually dimmed or toggled in early missions) so beginners focus on core statements first.
- **FR-31 `[V1]`:** The system must provide Stage 2/3 bridge exercises after key missions (e.g., *"Predict the Output"*, fill-in-the-blank syntax, or tweaking a loop bound/operator and re-running the puzzle).
- **FR-32 `[V2]`:** The system must provide an editable C++ panel backed by a **safe browser-based JS interpreter for the restricted LogicQuest C++ subset**, producing beginner-friendly error messages.
- **FR-33 `[V3]`:** The system may optionally support executing full standard C++ via WebAssembly or an isolated, sandboxed remote compiler container.

### 3.8 Debugging Detective Mode
- **FR-34 `[V1]`:** The system must provide Debugging ("Trace the Glitch") challenges pre-loaded with a flawed visual program or C++ snippet.
- **FR-35 `[V1]`:** Debugging missions must cover core bug archetypes: wrong movement sequence, missing/extra instruction, inverted comparison/logic condition, loop off-by-one error, infinite loop, out-of-bounds array index, and silent wrong output.
- **FR-36 `[V1]`:** Debugging missions must optionally support an **Edit Budget** (e.g., fix in ≤ 2 edits) to encourage identifying the root cause rather than rewriting everything.
- **FR-37 `[V1]`:** After completion or failure, the system must explain *why* the original bug failed and how to spot similar errors.

### 3.9 Hint & Feedback System
- **FR-38 `[MVP]`:** Every incorrect execution must produce clear, encouraging, specific feedback identifying the step/block number and failure cause (e.g., wall collision, missed collectible, infinite loop, wrong output).
- **FR-39 `[MVP]`:** The system must allow unlimited zero-penalty retries and mission resets.
- **FR-40 `[MVP]`:** The system must provide a **progressive multi-tier hint system**:
  - *Tier 1:* Directional/problem nudge.
  - *Tier 2:* Concept pointer (without revealing exact blocks).
  - *Tier 3:* Visual highlight of the relevant tile or block slot.
  - *Tier 4 `[V1]`:* Guided partial skeleton or worked explanation unlocked after repeated unsuccessful attempts (e.g., 3+ failed runs) or explicit confirmation.
- **FR-41 `[V1]`:** The system must track how often hints are requested so progress dashboards can differentiate independent mastery from assisted completion.

### 3.10 Progression, Rewards & Achievements
- **FR-42 `[MVP]`:** The system must award Experience Points (XP), Knowledge Crystals, and Mastery Stars for completing missions.
- **FR-43 `[MVP]`:** The system must prevent infinite XP/crystal farming by rewarding only *first-time completion* and *newly earned stars* (or daily/new challenges).
- **FR-44 `[V1]`:** The system must include behavior-based **Achievement Badges** (e.g., *First Step*, *Loop Thinker*, *Bug Hunter*, *Zero Hints Hero*, *Curious Mind*, *Persistent Explorer*).
- **FR-45 `[V1]`:** The system must support non-punitive learning streaks and progress indicators per world.
- **FR-46 `[V2]`:** The system must support generating a printable/exportable completion certificate detailing completed worlds and demonstrated programming concepts.

### 3.11 Student Learning Dashboard
- **FR-47 `[V1]`:** The system must provide a Student Dashboard displaying:
  - Profile summary (name, avatar, rank, XP, crystals, streak).
  - World progression and shard restoration status.
  - Completed vs. locked mission counts.
  - **Concept Mastery Bars** (`Not Started`, `Learning`, `Practicing`, `Mastered`) separated from raw XP.
  - Identified strong and weak concepts.
  - Recently completed challenges and a recommended next mission.
  - Revision suggestions for struggling concepts.
- **FR-48 `[V1]`:** The system must record a local learning history summarizing mission attempts, stars, hints used, and timestamps.

### 3.12 Adaptive Difficulty & Personalization
- **FR-49 `[V1]`:** The system must allow students to choose a difficulty profile (*Story/Beginner*, *Explorer/Standard*, *Scholar/Challenge*) adjusting par strictness, hint availability, and C++ exercise depth.
- **FR-50 `[V1]`:** The system must implement **rule-based adaptive recommendations** (no ML required) using per-concept performance metrics (`attemptsToPass`, `hintTierUsed`, `efficiencyRatio`, `lastPracticedAt`):
  - Recommend targeted micro-practice puzzles when a student repeatedly struggles (`attempts >= 4` or `hintTier >= 3`).
  - Surface optional bonus challenges when a student consistently achieves 3-star, zero-hint solutions.
  - Suggest brief revision warm-ups for older weak concepts after extended inactivity (e.g., 7+ days).

### 3.13 Additional Game Modes
- **FR-51 `[MVP]`:** The system must support **Adventure Mode** (core storyline and progressive worlds).
- **FR-52 `[V1]`:** The system must support **Debugging Mode**, **Practice Mode** (pressure-free replay/practice), and **Boss Challenges**.
- **FR-53 `[V2]`:** The system must support standalone **Puzzle Mode**, **Algorithm Challenge Mode** (efficiency optimization), and an offline-capable seeded **Daily Challenge**.
- **FR-54 `[V3]`:** The system may support an optional **Time Challenge Mode** (strictly opt-in so beginners are not stressed).

### 3.14 Educational Accuracy & Assessment
- **FR-55 `[MVP]`:** Every shipped mission JSON must include a verified `referenceSolution`, optimal `parSolution` (when distinct), and automated test verification ensuring the engine validates both passing and failing cases accurately.
- **FR-56 `[V1]`:** End-of-world checkpoints must include at least one **transfer mini-assessment** (e.g., trace a short C++ snippet without the grid or fix an unfamiliar bug) to verify understanding beyond memorization.
- **FR-57 `[V2]`:** The system should optionally offer short before-and-after self-check assessments to visualize learner growth.

### 3.15 Data Persistence & Storage
- **FR-58 `[MVP]`:** The system must automatically save player profile, completed missions, stars, XP, crystals, settings, and active drafts to browser `LocalStorage` using a versioned schema key (e.g., `logicquest_save_v1`).
- **FR-59 `[V1]`:** The system must provide 1-click **Export Save (JSON)** and **Import Save (JSON)** so students can back up or transfer progress across browsers/devices.
- **FR-60 `[V1]`:** The system must safely detect and handle corrupted or outdated save schemas with migration logic or a user-confirmed reset.
- **FR-61 `[V3]`:** Online versions must persist user progress, custom challenges, and classroom analytics in a secure relational/document database.

### 3.16 Teacher & Classroom Features
- **FR-62 `[V2]`:** The system must allow teachers (without needing a backend) to share custom JSON mission files that students can import into LogicQuest, and allow students to export a readable progress report.
- **FR-63 `[V3]`:** The system must support teacher accounts, classroom creation, student join codes, mission assignments, and custom challenge builders.
- **FR-64 `[V3]`:** The system must provide a Teacher Dashboard displaying completion statistics, student solutions, and **concept-level struggle heatmaps** to focus on logical understanding over game scores alone.

### 3.17 Future AI-Powered Learning Assistant
- **FR-65 `[V2/V3]`:** AI integration is **explicitly out of scope for MVP**; deterministic rule-based hints must be used initially.
- **FR-66 `[V3]`:** When introduced, the AI Tutor must operate behind a backend API proxy (never exposing API keys client-side) and follow a strict **Socratic Policy**: explain concepts simply, ask guiding questions, explain why code failed, break down problems, and avoid immediately giving away full solutions.
- **FR-67 `[V3]`:** Any AI-generated practice puzzle must be automatically verified as solvable by the **LogicQuest Puzzle Engine** before being shown to students.
- **FR-68 `[V3]`:** AI-generated C++ explanations should be grounded in the mission's actual AST, execution trace, and curriculum rules to minimize inaccurate guidance.

### 3.18 Audio, Settings & Customization
- **FR-69 `[MVP]`:** The system must provide lightweight UI/gameplay sound effects (e.g., click, move, collect, bump, victory) using the Web Audio API with a persistent **Mute/Unmute** toggle.
- **FR-70 `[V1]`:** The system must provide settings for sound/music volume, animation speed, reduced motion, font size/theme preference (light/dark workbench), and save data management (export/import/reset).

---

## 4. User Interface & UX Requirements

### 4.1 Required Screens / View States & Key Components

| # | Screen / View State | Phase | Primary Purpose & Required UI Elements |
| :--- | :--- | :--- | :--- |
| 1 | **Welcome & Intro Screen** | `[MVP]` | Game logo, atmospheric LogicLand visual, concise 2-line hook, Nickname input, **"Start Quest"** primary CTA, **"Continue"** button (if save exists). |
| 2 | **Character Selection & Customization** | `[MVP basic / V1 full]` | Live avatar preview, Byte companion preview, color/preset selectors, locked cosmetic previews showing crystal/badge unlock conditions. |
| 3 | **World Selection Map** | `[MVP]` | Illustrated node map (Worlds 1–5), shard restoration progress indicators, world title cards, locked state explanations, quick-jump button to **Continue Current Mission**. |
| 4 | **Mission Selection Screen** | `[MVP]` | Grid/path of mission nodes showing mission number, archetype icon, status (`Locked`, `Ready`, `In Progress`, `Complete`), and 0–3 Mastery Stars. |
| 5 | **Mission Intro / Objective Overlay** | `[MVP]` | Byte avatar + 1–2 sentence story cue, bulleted objective badge(s), `Par` block target, optional new-block preview chip, **"Let's Solve"** CTA (and `Skip` support). |
| 6 | **Interactive Play Screen** | `[MVP]` | Header bar (Back, Mission Title, Objective chip, Hints, Mute, Reset), Game Grid viewport, Visual Block Palette + Program Workspace, Live Block Counter, Playback Bar (`Run`, `Step`, `Pause`, `1x/2x`, `Undo/Redo`, `Clear`). |
| 7 | **C++ Learning / Code Mirror Panel** | `[MVP read-only / V2 editable]` | Formatted C++ panel synced line-by-line with blocks, boilerplate toggle/dimming (`#include`, `int main()`), clickable line explanations, Stage 2/3 micro-task slot (`[V1]`), editable sandbox (`[V2]`). |
| 8 | **Mission Completion Overlay** | `[MVP]` | Victory animation, stars earned breakdown (`Solved`, `Independent`, `Par`), XP & Crystal awards, **Side-by-Side C++ Summary**, optional **Compare Approaches** (`[V1]`), **"Replay"** & **"Next Mission"** buttons. |
| 9 | **Debugging Challenge View** | `[V1]` | Pre-loaded buggy program marked with glitch styling, optional **Edit Budget** pill (`Edits left: 2`), variable/step Trace Inspector. |
| 10 | **Student Progress Dashboard** | `[V1]` | Profile banner, World progress strip, Concept Mastery bars, recent mission history, weak-concept callouts, single prominent **"Recommended Next"** CTA. |
| 11 | **Achievement Collection Screen** | `[V1]` | Badge grid (unlocked vs. silhouetted locked with hint criteria), streak tracker, cosmetic unlock status. |
| 12 | **Settings Screen** | `[MVP basic / V1 full]` | Audio mute/volume, animation speed, reduced motion toggle, workbench theme (Dark/Light), font scale, **Export/Import JSON Save**, confirmed **Reset Progress**. |
| 13 | **Login & Registration Screen** | `[V3]` | Student/Teacher auth, join code input, minimal-PII registration, accessible validation messages. |
| 14 | **Teacher / Classroom Dashboard** | `[V3]` | Class roster, assignment controls, completion charts, **Concept Struggle Heatmap**, anonymized solution inspector. |

*(All MVP/V1 views must run as lightweight view transitions inside a Single-Page App shell without full page reloads.)*

### 4.2 Visual Design System & Tokens (CSS Custom Properties)

Define all visual tokens centrally in `css/theme.css`—no hardcoded ad-hoc colors scattered across stylesheets.

| Token Category | Standard / Target Value | Notes |
| :--- | :--- | :--- |
| **Aesthetic Direction** | *Cozy Modern Fantasy + Crisp Code Workbench* | Warm stone/grass/parchment game board contrasted with a clean dark-slate editor (`#0F172A`–`#1E293B`) so blocks and syntax pop. |
| **Primary Accent** | Crystal Cyan / Teal (`#06B6D4` / `#14B8A6`) | Interactive CTAs, active execution highlights, restored Logic Crystal glow. |
| **Reward / Highlight** | Radiant Gold (`#F59E0B`) | Mastery Stars, Knowledge Crystals, `Par` achievements. |
| **Semantic Status** | Success `#22C55E` · Warning `#F59E0B` · Error `#F43F5E` · Info `#38BDF8` | Never convey status by color alone; always pair with icon + text. |
| **Block Category Palette** | Motion (Blue `#3B82F6`) · Action/I/O (Green `#10B981`) · Memory (Teal `#14B8A6`) · Logic (Purple `#8B5CF6`) · Loops (Amber `#F59E0B`) | Consistent across Worlds 1–5 and mirrored in syntax highlights where helpful. |
| **Typography** | Display: rounded sans (`Fredoka` / `Nunito` / `system-ui`) · Body: clean sans (`Inter` / `system-ui`) · Code: monospace (`JetBrains Mono` / `Fira Code` / `ui-monospace`) | Base UI `15–16px`, code `14–15px` with `line-height: 1.55`. Minimum readable text `12px` (badges only). |
| **Spacing & Radii** | 4px spacing scale (`4, 8, 12, 16, 24, 32px`); radii `8px` blocks, `12px` panels, `16px` modals, `999px` pills | Creates calm visual rhythm and clear grouping hierarchy. |

### 4.3 Layout, Responsive Breakpoints & Mobile Ergonomics
- **UI-01 `[MVP]` — Desktop (`≥ 960px`):** Fixed-height viewport (`100dvh`) split-pane workspace:
  - Left pane (`52–58%`): Centered responsive Game Grid + compact Mission Objective ribbon + Playback Bar anchored directly beneath the grid.
  - Right pane (`42–48%`): Scrollable Block Palette (top/rail) + Program Sequence Workspace + toggleable/split **C++ Code Mirror** tab.
- **UI-02 `[MVP]` — Tablet (`640px – 959px`):** Compact side-by-side or balanced vertical split keeping grid tiles ≥ `42px`.
- **UI-03 `[MVP]` — Mobile (`< 640px`):**
  - Sticky top Game Grid (max `38–42dvh`, dynamically sized squares, zero horizontal scroll).
  - Single-thumb Playback Bar immediately below grid (`Run`, `Step`, `Reset`).
  - Bottom tabbed drawer switching cleanly between `Blocks`, `C++`, and `Goal / Hints`.
- **UI-04 `[MVP]` — Touch Targets:** All interactive buttons, reorder arrows, block chips, and hint triggers must be at least **44 × 44 px** on touch devices (`min-height: 44px`).
- **UI-05 `[MVP]` — Grid Scaling:** Grid cells must compute size via CSS `aspect-ratio: 1 / 1` and fluid `min()`/`clamp()` constraints so both `4×4` and `8×8` boards fit comfortably without clipping.
- **UI-06 `[MVP]` — Visual Hierarchy:** Only **one** primary filled CTA button (`Run` during editing, `Next Mission` on victory) per screen area to prevent decision paralysis.

### 4.4 Micro-Interactions, Animation & State Feedback
- **UI-07 `[MVP]` — Byte State Mirroring:** The explorer/Byte visual state must clearly reflect: `idle` (gentle breathe), `running` (active glow), `collect` (sparkle pop), `collision` (brief shake + coral tint), `infinite_loop` (spin warning), and `victory` (gold burst).
- **UI-08 `[MVP]` — Synchronized Triple Highlight:** During `Run` or `Step`, highlight simultaneously:
  1. Active block in the Program Workspace (bright cyan ring + `aria-current="step"`).
  2. Active entity/target tile on the Game Grid (smooth CSS `transform` move + tile pulse).
  3. Corresponding C++ line in the Code Mirror (soft left accent bar + row tint).
- **UI-09 `[MVP]` — Reduced Motion Support:** When `prefers-reduced-motion: reduce` or the in-game toggle is enabled, replace bounces/shakes/particles with instant opacity/border transitions while keeping step highlighting crystal clear.
- **UI-10 `[MVP]` — Undo/Redo & Add Feedback:** Newly added blocks subtly slide/fade in (`150ms`) and auto-scroll the workspace so the user always sees their latest command.

### 4.5 UX Writing, Empty States & Error States
- **UI-11 `[MVP]` — Tone of Voice:** Friendly, curious, empowering, concise (max ~15 words per toast/error). Celebrate experimentation; never use words like *"Wrong"*, *"Failed badly"*, or raw stack traces.
- **UI-12 `[MVP]` — Empty State:** When the program workspace is empty, show a subtle dashed slot prompting: *"Tap a command block to build Byte's path."*
- **UI-13 `[MVP]` — Blocking/Error States:** Every failure message must include **What happened** + **Step number** + **One actionable next check** (e.g., *"Step 3 bumped a stone wall. Check the direction of Block #3."*).
- **UI-14 `[MVP]` — Non-Color Visual Cues:** Every key, locked door, collectible, hazard, and block category must pair color with a distinct SVG icon/shape and concise text label.

### 4.6 Keyboard & Accessibility Map
| Action | Shortcut / Behavior |
| :--- | :--- |
| Run / Pause simulation | `Space` or `Enter` (when Run button or workspace shortcut active; disabled inside text inputs) |
| Step one frame | `S` or Arrow-Step button |
| Reset grid | `R` |
| Undo / Redo edit | `Ctrl+Z` / `Ctrl+Y` (`Cmd+Z` / `Cmd+Shift+Z` on macOS) |
| Reorder focused block | `Alt+ArrowUp` / `Alt+ArrowDown` |
| Delete focused block | `Delete` / `Backspace` |
| Close modal / hint drawer | `Escape` (returns focus to triggering button) |
| Live announcements | Execution error/victory summary announced inside an `aria-live="polite"` region |

---

## 5. Enforced Design Principles

These principles are **mandatory engineering and design rules** for every pull request, feature, and mission added to LogicQuest. Any implementation violating them must be refactored before merging.

| # | Principle | Rule (`MUST DO`) | Anti-Pattern (`NEVER DO`) | How It Is Enforced |
| :--- | :--- | :--- | :--- | :--- |
| **DP-01** | **Logic First, Syntax Second** | Introduce every programming concept visually via problem solving *before* revealing or testing C++ syntax. | Never show blank C++ boilerplate on Mission 1 or fail a beginner on missing semicolons before Stage 3. | Review every new mission's `concepts` + `cppBridge` progression against the 4-stage ramp. |
| **DP-02** | **Strict Layer Separation** | Keep `Mission Data (JSON)`, `Engine (Pure JS)`, `Transpiler (Pure JS)`, `Storage`, and `UI Renderer` strictly isolated. | Never call `document.*`, `window.*`, `Audio`, or `setTimeout` inside `js/engine/`. | `js/engine/*` must import and pass cleanly inside headless **Node.js** with zero DOM mocks. |
| **DP-03** | **Deterministic Trace-Driven Execution** | Every simulation produces an immutable trace array from `(mission, ast)`. UI only plays back trace frames. | Never mix physics/collision checks directly inside CSS animation callbacks or `setInterval` loops. | Unit tests run `simulate()` twice on the same input and assert deep equality of outputs. |
| **DP-04** | **Single Source of Truth (AST)** | One JSON AST drives execution, block rendering, undo/redo, block counting, hints, and C++ generation. | Never scrape command sequences back out of DOM elements (`innerText` / `data-*`) to run the game. | Code review & schema validator check AST structure before execution. |
| **DP-05** | **Outcome-Based Validation** | Validate missions by final state / goal post-conditions (position, collected items, outputs) so multiple valid solutions pass. | Never compare `studentAst === referenceSolution` or reject a longer working answer. | Automated test asserts both `referenceSolution` and an alternate valid/non-optimal path pass. |
| **DP-06** | **Data-Driven Content** | All levels, grids, hints, par targets, and story text live in JSON packs. | Never hardcode `if (missionId === 'w1_m03')` branches inside the engine or UI. | Verify new missions load purely by appending a JSON object to `worldX.json`. |
| **DP-07** | **Zero-Penalty Safe Experimentation** | Unlimited runs, resets, and step-throughs with encouraging diagnostics. | Never deduct lives, lock players out for failing, or wipe their blocks on collision. | Playtest verification: failing a run keeps the AST intact for fast tweaking. |
| **DP-08** | **Mobile-First Ergonomics** | Tap-to-add + reorder buttons are first-class; drag-and-drop is strictly progressive enhancement. | Never ship a mechanic reachable only via mouse hover or HTML5 drag-and-drop. | QA every mission end-to-end on a `375px` touch emulation viewport. |
| **DP-09** | **Progressive Disclosure** | Show only blocks, buttons, and explanations relevant to the player's current world and mission. | Never dump a 30-block palette or multi-paragraph CS textbook modal on screen simultaneously. | Mission QA checks `allowedBlocks` minimalism and dialogue length (`≤ 2–3` sentences). |
| **DP-10** | **Safe-by-Default Engineering** | Render user/imported text with `textContent`, validate JSON schemas, enforce `MAX_STEPS`, never call `eval()`. | Never use unsanitized `innerHTML` with dynamic data or embed API keys in frontend JS. | Automated grep/check in QA + manual security review checklist before every release. |
| **DP-11** | **KISS & YAGNI (Solo-Dev Discipline)** | Build the smallest clean ES-module solution for the active phase; defer backend/AI/compilers until needed. | Never add heavy frameworks, build pipelines, or V3 features before MVP World 1 is playable and tested. | Every task maps to an active phase tag (`[MVP]` before `[V1]`, etc.). |

---

## 6. Non-Functional Requirements

### 6.1 Performance Budgets & Optimization Rules
- **NFR-PF-01 (Load Budget):** Initial cold load **< 2.0 seconds** on 4G/broadband; total MVP transfer payload **< 250 KB** (HTML + CSS + JS + SVGs combined, uncompressed target < 400 KB).
- **NFR-PF-02 (Engine Speed):** `simulate(mission, ast)` must finish in **< 20 ms** (p99) for programs up to `MAX_STEPS = 200`; zero blocking long tasks (> 50 ms) on the main thread.
- **NFR-PF-03 (Rendering & Animation):** Maintain **60 FPS** during playback by animating only GPU-composited properties (`transform`, `opacity`). **Never** animate `top`, `left`, `width`, `height`, or `box-shadow` in tight frame loops.
- **NFR-PF-04 (DOM Efficiency):** Re-render grid cells only on mission load or tile state change; during movement, update the entity element's `transform: translate(...)` directly instead of rebuilding the grid DOM every step.
- **NFR-PF-05 (Memory & Cleanup):** Cancel pending playback timers/animation frames immediately on `Reset`, `Pause`, or view navigation so zero ghost steps or memory leaks accumulate across replays.
- **NFR-PF-06 (Audio & Assets):** Use synthesized **Web Audio API** sound effects (0 KB external audio download) for MVP/V1; inline/sprite lightweight SVG icons rather than large PNGs.
- **NFR-PF-07 (Lighthouse Targets):** Desktop Lighthouse scores of **≥ 95 Performance**, **≥ 95 Accessibility**, **≥ 95 Best Practices** for MVP.
- **NFR-PF-08 (Storage Speed):** Debounce LocalStorage draft writes (~250 ms) so rapid block reordering never triggers redundant serialization jank.

### 6.2 Reliability & Determinism
- **NFR-RL-01:** Running the same AST against the same mission must always produce the exact same execution trace and pass/fail result.
- **NFR-RL-02:** Empty, malformed, or infinite-loop student programs must never crash or freeze the browser tab.
- **NFR-RL-03:** The application must function completely offline after initial load for MVP/V1 (`LocalStorage` + static assets).

### 6.3 Usability
- **NFR-US-01:** A complete beginner must be able to understand how to add a block and run Mission 1 within **15 seconds** without external instruction.
- **NFR-US-02:** Primary touch targets (buttons, blocks, controls) must be at least **44 × 44 px** on mobile/tablet devices.
- **NFR-US-03:** Destructive actions (e.g., resetting all saved progress) must require explicit confirmation.

### 6.4 Accessibility
- **NFR-AC-01:** All interactive elements (blocks, grid controls, tabs, modals) must be reachable and operable via **keyboard navigation** with visible focus states.
- **NFR-AC-02:** Text contrast must meet **WCAG 2.1 AA** standards (≥ 4.5:1 for normal text, ≥ 3:1 for large text/UI icons).
- **NFR-AC-03:** Game tiles, keys, doors, and command blocks must include shape/icon/text indicators so colorblind learners are never disadvantaged.
- **NFR-AC-04:** The application must respect the OS `prefers-reduced-motion` preference and offer an in-game reduced-motion toggle.
- **NFR-AC-05:** Controls must carry descriptive `aria-label` attributes for screen readers.

### 6.5 Maintainability & Extensibility
- **NFR-MN-01:** Strict architectural separation must be enforced between:
  1. Mission Data (JSON)
  2. Simulation & Validation Engine (Pure JS)
  3. AST-to-C++ Transpiler (Pure JS)
  4. UI Rendering & Audio
  5. Persistence / Storage Layer
- **NFR-MN-02:** Adding a new mission within existing mechanics must require only editing/adding JSON data (zero engine edits).
- **NFR-MN-03:** Code must follow modular ES Module organization with clear JSDoc comments for core engine functions and schemas.

### 6.6 Security *(Completing truncated Section 21)*
- **NFR-SE-01:** All user-supplied strings (nicknames, notes, imported mission titles/stories) must be rendered safely (e.g., `textContent`, never unsanitized `innerHTML`) to prevent Cross-Site Scripting (XSS).
- **NFR-SE-02:** Imported JSON mission/save files must be validated against an expected schema and size limit before being loaded.
- **NFR-SE-03:** The client must **never** execute student-submitted code strings using `eval()` or `new Function()`.
- **NFR-SE-04:** API keys, database credentials, and AI service secrets must **never** be embedded in frontend source code.
- **NFR-SE-05 `[V3]`:** Any real C++ code compilation/execution must run inside an isolated sandbox (either client-side WebAssembly or ephemeral, network-disabled containers with strict CPU, memory, and timeout limits).
- **NFR-SE-06 `[V3]`:** Backend APIs must enforce HTTPS, role-based access control (student vs. teacher), input validation, rate limiting, and hashed passwords.

### 6.7 Scalability *(Completing truncated Section 21)*
- **NFR-SC-01:** Mission packs must be structured and lazy-loaded per world so scaling from 6 MVP missions to 100+ missions does not degrade initial startup performance.
- **NFR-SC-02:** Future backend APIs (`[V3]`) should be stateless to scale smoothly across multiple schools/classrooms.
- **NFR-SC-03:** Storage schemas must include a `schemaVersion` field to allow painless future migrations.

### 6.8 Compatibility & Portability
- **NFR-CP-01:** Must support the latest stable versions of Chrome, Edge, Firefox, and Safari on desktop and mobile.
- **NFR-CP-02:** Must render cleanly across screen widths from **360 px (mobile)** to **1920 px+ (desktop)** without horizontal overflow.
- **NFR-CP-03:** MVP/V1 must run as static files with **no mandatory build step**, deployable directly to GitHub Pages, Netlify, Vercel, or local static hosting.

### 6.9 Data Privacy & Child Safety
- **NFR-PR-01:** MVP and V1 must collect **zero personally identifiable information (PII)** and transmit no analytics or telemetry externally (local-only nicknames).
- **NFR-PR-02 `[V3]`:** If online accounts are introduced for students under 18, the platform must minimize collected data, avoid unmoderated public chat, avoid public shaming leaderboards, and comply with relevant student privacy regulations (e.g., COPPA/GDPR-K principles as applicable).

---

---

## 7. Accuracy, Correctness & Educational QA Standards

Because LogicQuest teaches foundational programming, **a misleading error message or inaccurate C++ translation is a critical defect**.

### 7.1 Puzzle Engine Correctness Invariants
1. **State Isolation:** `simulate(mission, ast)` must deep-clone the mission grid, items, doors, variables, and arrays on every call—running a test must never mutate source mission data.
2. **Boundary & Collision Integrity:** Out-of-bounds moves and wall/closed-door collisions must halt cleanly on the exact offending step, emit `COLLISION_WALL` / `OUT_OF_BOUNDS` / `DOOR_LOCKED`, and never teleport the player off the grid.
3. **Collectible Idempotence:** Collecting on an empty or already-collected tile emits a friendly non-fatal event (e.g., `COLLECT_EMPTY`) rather than crashing or double-counting items.
4. **Loop Termination Safety:** Every loop iteration increments a global `stepCount`; reaching `MAX_STEPS` aborts cleanly with `INFINITE_LOOP_DETECTED` and highlights the looping block.
5. **Goal Verification:** A mission passes *only* when **all** declared post-conditions (`reachGoal`, `collectAllItems`, `expectedOutputs`, `doorStates`, `arrayValues`) hold true at the final valid state.

### 7.2 AST-to-C++ Transpiler Accuracy Rules
- **ACC-01 (Semantic Equivalence):** Every generated C++ snippet must accurately mirror the execution order, nesting, conditions, and loop bounds of the student's visual AST (e.g., `Repeat 4` must emit `for (int i = 0; i < 4; i++)`, never `<= 4` unless intentionally teaching inclusive bounds).
- **ACC-02 (Syntactic Validity):** Generated C++ (when boilerplate frame is toggled on) must be valid, properly indented C++ with matching braces, semicolons, and declared helper signatures / variables.
- **ACC-03 (Line-Map Precision):** The transpiler must return `{ code, lines: [{ text, blockId, explanation }] }` so line highlighting and hover tooltips stay 100% synchronized even inside nested loops/conditions.
- **ACC-04 (Zero Misleading Simplifications):** Whenever the game uses helper functions (e.g., `moveRight()`, `collect()`), label them clearly as *game commands* (functions), never pretend they are built-in C++ keywords.
- **ACC-05 (0-Based Indexing Consistency):** World 4 arrays and World 3 `for` loops must consistently follow C++ 0-based indexing conventions.

### 7.3 Mastery, Scoring & Star Accuracy Rules
- **ACC-06:** Block counting must define one unambiguous rule across UI and engine (e.g., `totalBlocks = count every command & container block in AST`, displayed identically in live counter, `maxBlocks`, and `parBlocks`).
- **ACC-07:** Star recalculation on replay must take `Math.max(previousBest, newEarned)` per individual star criterion without losing previously earned stars or double-awarding XP/crystals for already-unlocked stars.
- **ACC-08:** Hint-tier tracking persists across retries *within the same attempt session* so refreshing or spamming Reset cannot cheat the *Independent (Star 2)* badge silently—unless the player explicitly starts a fresh unhinted Mastery Replay.

### 7.4 Mission Authoring Edge-Case Matrix
Every mission added to `js/data/missions/` must be checked against:
- Empty program (`[]`) → returns `EMPTY_PROGRAM` gracefully.
- Unrelated/short path that stops early → returns `GOAL_NOT_REACHED` with remaining distance cue.
- Reaches goal tile *before* collecting required items → returns `ITEMS_MISSING` listing remaining count/position.
- Exceeds `maxBlocks` → prevents run or displays crisp capacity warning before simulation.
- Alternate valid longer path → **MUST pass** (Earns Star 1; does NOT fail for differing from `referenceSolution`).
- Optimal `parSolution` → **MUST pass** with all 3 stars (assuming zero high-tier hints).
- Intentional buggy/infinite-loop AST (where loops/debug exist) → **MUST fail** with the expected specific diagnostic event code.

### 7.5 Pedagogical Accuracy Checklist (Per World)
Before marking any world "Complete":
- [ ] Every learning objective maps to at least 2 missions (introduce + practice).
- [ ] C++ terminology matches standard introductory C++ (`statement`, `variable`, `condition`, `iteration`, `0-based index`, `loop counter`).
- [ ] Hints nudge thinking rather than leaking exact answers on Tier 1 or Tier 2.
- [ ] Concept summaries contain zero undefined jargon or misleading analogies.
- [ ] At least 1 transfer check verifies comprehension outside the grid.

---

## 8. Live Testing Methods & Verification Strategy

Combine **automated headless verification** with **structured live browser testing** during every milestone—do not wait until the whole game is finished to test!

### 8.1 Automated Headless Engine & Mission Verifier (Node.js)
Because `js/engine/` is pure ES Modules (`DP-02`), build a lightweight zero-dependency test script `tests/verifyEngine.mjs` runnable directly via:
```powershell
node tests/verifyEngine.mjs
```
**What it verifies on every change:**
1. Loads every mission JSON file and validates all required schema fields (types, unique IDs, grid rectangularity, start `S` and goal `G` presence, `parBlocks <= maxBlocks`).
2. Runs each mission's `referenceSolution` through `simulate()` and asserts `passed === true`.
3. Runs each mission's `parSolution` (if provided) and asserts `passed === true` and `stars.efficient === true`.
4. Runs negative/edge-case ASTs (empty, wall bump, missing item, off-by-one, infinite loop) and asserts exact expected `failureReason` codes.
5. Verifies **determinism** (two consecutive runs yield identical trace JSON).
6. Runs `transpileToCpp(ast)` and asserts balanced `{}` braces, valid line-map `blockId` references, and non-empty explanations.
7. Verifies **state immutability** (deep-equality check that mission JSON was not mutated after `simulate()`).

### 8.2 Live Browser Smoke & Functional QA (During Development)
Serve the static site locally (e.g., VS Code Live Server or `npx serve .` / Python HTTP server) and run this live checklist per milestone:
- [ ] Zero console errors, zero uncaught promise rejections, zero 404 assets in **DevTools → Console / Network**.
- [ ] Complete Mission 1 → Mission 6 sequentially; confirm unlock transitions, XP/Crystal totals, and Mastery Stars match expected values.
- [ ] Test **Run**, **Step** (click-by-click), **Pause**, **1x/2x Speed**, **Reset mid-animation** (no ghost movements!), **Undo/Redo**, **Delete**, **Reorder**, and **Clear**.
- [ ] Confirm triple-sync highlight (Grid tile ↔ Active block ↔ C++ line) never drifts by 1 line or skips a step.
- [ ] Test **Mute toggle** persists across refresh and respects browser autoplay unlock rules (AudioContext resumed on first user click).
- [ ] Test **Refresh persistence** (nickname, unlocked missions, stars, XP, draft AST, settings).

### 8.3 Live Performance & Memory Profiling
Run inside **Chrome/Edge DevTools**:
- **Lighthouse Audit (Desktop & Mobile presets):** Confirm ≥ 95 Performance, Accessibility, Best Practices; inspect any flagged layout shifts (CLS = 0 ideal) or oversized assets.
- **Performance Panel Recording:** Record a full `Run` playback on the largest mission grid; verify frame bars stay steady near 60 FPS with zero purple layout/reflow spikes during character movement.
- **Memory Check:** Open & reset a mission 10 consecutive times; verify JS heap and detached DOM nodes stay flat (no timer or event-listener leaks).
- **Network Throttling (`Fast 3G` / `Slow 4G`):** Verify Welcome Screen renders promptly with crisp fallbacks if web fonts are slow or blocked offline.

### 8.4 Responsive & Cross-Browser Matrix
Test live in DevTools Device Toolbar + real devices when available:
| Viewport / Browser | Key Checks |
| :--- | :--- |
| `1440 × 900` Desktop (Chrome, Edge, Firefox) | Split-pane fit without page scroll, hover tooltips, drag/reorder, keyboard shortcuts. |
| `1024 × 768` Compact Laptop | Both grid and C++ mirror readable; zero header wrap collision. |
| `768 × 1024` Tablet Portrait | Comfortable touch targets, crisp grid aspect ratio, drawer switching. |
| `375 × 667` / `390 × 844` Mobile (Safari/Chrome) | No horizontal overflow, pinned top grid + bottom tabs, thumb-reachable Run/Step/Reset, `≥ 44px` tap targets. |

### 8.5 Persistence, Error-Recovery & Security Live Tests
- **Corrupted Save Test:** Manually set `localStorage.setItem('logicquest_save_v1', '{bad json')` in DevTools → reload page → verify app recovers cleanly without white-screening and offers safe reset.
- **XSS Sanitization Test:** Enter `<img src=x onerror=alert(1)>` as the Explorer nickname (and in a test imported JSON title) → confirm it renders literally as harmless text with zero script execution.
- **Offline Test:** Switch DevTools Network to **Offline** after initial load → confirm playing, saving, and transitioning missions continue cleanly.
- **Static Security Scan:** Run a quick search across `js/` confirming zero uses of `eval(`, `new Function(`, or unsanitized `innerHTML`.

### 8.6 Beginner Usability Playtest Protocol
Before moving from `[MVP]` to `[V1]`, run a **15-minute live observation** with **3–5 true beginners**:
- **Rule:** Do *not* explain the UI. Watch quietly and note exact hesitation points.
- **Tasks:** (1) Start game with a nickname, (2) Solve Mission 1 without help, (3) Intentionally hit a wall and fix it, (4) Open the C++ panel and explain in their own words what 1 line does, (5) Use a hint on a harder puzzle.
- **Success Bar:** ≥ 80% complete Mission 1 without asking for help within 2 minutes; ≥ 80% can accurately identify why a failing run stopped using Byte's feedback.

### 8.7 Bug Severity Triage Standard
| Severity | Definition | Action Required |
| :--- | :--- | :--- |
| **P0 — Blocker** | Game crashes, save wiped, mission unsolvable, wrong C++ semantics, XSS vulnerability | Fix immediately before any new feature work. |
| **P1 — Major** | Incorrect star/XP calculation, mobile layout cut off, desynced line highlight, stuck animation | Fix before closing the active milestone. |
| **P2 — Minor** | Subtle alignment quirk, wording polish, optional animation tweak | Track in backlog; batch-fix during polish pass. |

---

## 9. Technical Architecture & Data Specifications

### 6.1 Recommended Technology Stack
| Component | MVP / V1 | Future Upgrade Path | Purpose |
| :--- | :--- | :--- | :--- |
| Markup & Styles | HTML5, CSS3 (Grid, Flex, Variables) | Optional Tailwind / bundler | Structure, responsive layout, theming |
| Application Logic | Vanilla JavaScript (ES Modules) | Optional TypeScript + Vite | Engine, UI controllers, zero build friction |
| Grid Rendering | CSS Grid + DOM + inline SVGs | HTML5 Canvas 2D / Phaser.js (only if needed) | Crisp, accessible, easy-to-animate 2D game board |
| C++ Display / Editor | Formatted `<pre><code>` | CodeMirror 6 (V2) / Monaco (V3) | Read-only mirror → editable syntax-highlighted C++ |
| C++ Execution | AST-to-C++ display + JS subset interpreter (V2) | WebAssembly or sandboxed Judge API (V3) | Safe, instant feedback without server risk |
| Audio | Web Audio API synthesizer | Optional compressed loops | Lightweight interactive SFX |
| Storage | Browser `LocalStorage` + JSON export/import | Supabase / Firebase / Node + PostgreSQL | Offline-first persistence → cloud sync & classrooms |

### 6.2 Core System Flow
```text
[Mission JSON] + [Student Block AST]
        │
        ├──► [Pure JS Simulation Engine] ──► [Execution Trace Frames] ──► [Grid Renderer & SFX]
        │                                               │
        │                                               ▼
        │                                   [Validator & Star Evaluator] ──► [Feedback & LocalStorage]
        │
        └──► [AST-to-C++ Transpiler] ──► [Synchronized C++ Code Mirror]
```

### 6.3 Required Mission JSON Fields (Contract)
Every mission definition file must include:
- `id` (string, unique, e.g., `"w1_m01"`)
- `world` (number)
- `type` (`"navigation" | "collect" | "decision" | "loop" | "array" | "debug" | "boss"`)
- `title` (string)
- `story` (string, brief)
- `objectives` (string array)
- `concepts` (string array of concept tags)
- `difficulty` (`"beginner" | "intermediate" | "advanced"`)
- `grid` (`{ cols, rows, layout, entities }`)
- `allowedBlocks` (string array)
- `maxBlocks` (number) & `parBlocks` (number)
- `goal` (post-condition object, e.g., `{ reachGoal: true, collectAllItems: true }`)
- `initialProgram` (AST array — empty for build missions, buggy program for debug missions)
- `cppBridge` (`{ intro, highlightConcept, microTask? }`)
- `hints` (ordered string array, Tiers 1–3/4)
- `referenceSolution` (AST array verified by automated tests)

### 6.4 Suggested Repository Structure
```text
adventureQuest/
├── index.html
├── REQUIREMENTS.md
├── css/
│   ├── theme.css
│   ├── layout.css
│   ├── game-grid.css
│   └── workbench.css
├── js/
│   ├── main.js
│   ├── state/
│   │   └── storage.js
│   ├── engine/
│   │   ├── simulator.js
│   │   ├── validator.js
│   │   └── cppGen.js
│   ├── ui/
│   │   ├── gridView.js
│   │   ├── blockEditor.js
│   │   ├── codePanel.js
│   │   ├── audio.js
│   │   └── dashboard.js
│   └── data/
│       ├── worlds.js
│       └── missions/
│           └── world1.json
└── assets/
    └── svg/
```

---

## 10. Key Risks & Required Mitigations

| Risk | Required Mitigation |
| :--- | :--- |
| Scope creep for a solo developer | Lock MVP strictly to World 1 (6 missions), visual blocks, pure-JS engine, read-only C++ mirror, and LocalStorage. |
| Mobile drag-and-drop usability failure | Make Tap-to-Add + Up/Down buttons the primary input method; keep drag-and-drop optional. |
| Sudden transition from visual blocks to C++ | Enforce the 4-stage ramp (*Observe → Connect → Tweak → Write*) and dim boilerplate early. |
| Missing Variables concept before conditionals/arrays | Include the *Vault of Runes* (Variables) mini-bridge between Worlds 1 and 2. |
| Memorization / blind guessing | Validate goal states, add Debugging missions, randomized practice variants, and transfer mini-checks. |
| Browser data loss | Provide 1-click JSON Export/Import save backups from V1 onward. |
| AI errors / unsafe C++ execution | Defer AI and real C++ execution to later phases; use deterministic rule-based hints and safe sandboxes. |

---

## 11. Full Implementation Plan

Follow this phased, milestone-driven build plan so **every milestone ends with a working, testable build**. Do not skip verification gates or jump to the next phase while `P0`/`P1` defects remain open.

### Overview Timeline (Solo Developer Pace)
| Phase | Focus | Indicative Effort | Playable Outcome |
| :--- | :--- | :--- | :--- |
| **Phase 1 `[MVP]`** | Foundation, Engine, World 1 (6 missions), UI, C++ Mirror, Audio, LocalStorage | ~2–4 weeks | Complete vertical slice playable on desktop & mobile |
| **Phase 2 `[V1]`** | Bridge 1.5 (Variables) + Worlds 2–5, Debug Mode, Dashboard, Achievements, Customization | ~5–8 weeks | Full 5-world solo educational adventure |
| **Phase 3 `[V2]`** | Safe Editable C++ Subset Sandbox, Daily/Puzzle/Algorithm Modes, Certificates, Teacher JSON Import | ~4–6 weeks | Complete self-paced learning lab |
| **Phase 4 `[V3]`** | Cloud Auth & Sync, Classroom Dashboard, Optional Real C++ Sandbox, Guardrailed AI Tutor | ~6–10 weeks | Multi-school online platform |

---

### Phase 1 — MVP Implementation Plan (World 1 Vertical Slice)

#### Milestone 0: Project Skeleton & Design Tokens *(Day 1–2)*
- **Goal:** Working SPA shell, theme tokens, empty view router, and folder layout.
- **Files:** `index.html`, `css/theme.css`, `css/layout.css`, `js/main.js`, `js/data/worlds.js`.
- **Tasks:** Define CSS variables (`DP` / Section 4.2), responsive desktop/mobile containers, accessible font stack, and minimal view switcher (`welcome`, `map`, `missions`, `play`, `settings`).
- **Verify:** Open via Live Server; confirm zero console errors and clean resize from `375px` to `1440px`.

#### Milestone 1: Pure-JS Simulation Engine & Automated Verifier *(Day 3–5)*
- **Goal:** Headless engine capable of executing World 1 ASTs and validating solutions cleanly.
- **Files:** `js/engine/simulator.js`, `js/engine/validator.js`, `js/engine/cppGen.js`, `js/data/missions/world1.json` (initial 3–6 missions), `tests/verifyEngine.mjs`.
- **Tasks:**
  - Author **6 progressive World 1 missions** (M1 straight path → M2 turn & collect → M3 obstacle maze → M4 locked door/key → M5 `cout`/`cin` NPC greeting intro → M6 Village Boss synthesis).
  - Implement immutable state cloning, `move`, `collect`, `open_door`, `say`, collision checks, `MAX_STEPS` guard, trace frame output, outcome validator, and star calculator.
  - Build `cppGen.js` returning `{ code, lines: [{ text, blockId, explanation }] }` with optional dimmed `#include` / `int main()` frame.
- **Verify Gate:** Run `node tests/verifyEngine.mjs` — **100% pass** on all schema checks, reference solutions, par solutions, negative failure cases, determinism, and C++ brace balance.

#### Milestone 2: Interactive Grid Renderer & Playback Controller *(Day 6–8)*
- **Goal:** Watch Byte execute trace frames smoothly on an attractive 2D CSS Grid.
- **Files:** `css/game-grid.css`, `js/ui/gridView.js`, `js/ui/audio.js`.
- **Tasks:**
  - Build SVG/CSS tiles (`grass`, `stone`, `wall`, `door`, `key`, `crystal`, `goal`, `npc`) + Byte/Explorer character sprite with state classes (`idle`, `running`, `collision`, `victory`).
  - Implement playback state machine: `Play`, `Step`, `Pause`, `Speed (1x/2x)`, `Reset` with safe timer cancellation on interrupts.
  - Add lightweight Web Audio API SFX (`click`, `step`, `collect`, `bump`, `door`, `win`) + persistent mute toggle.
- **Verify Gate:** Test rapid `Run → Pause → Step → Reset` clicks; confirm zero ghost frames and smooth 60 FPS CSS `transform` animations in DevTools.

#### Milestone 3: Visual Block Editor & Synced C++ Code Mirror *(Day 9–12)*
- **Goal:** Full visual programming workflow seamlessly linked to C++.
- **Files:** `css/workbench.css`, `js/ui/blockEditor.js`, `js/ui/codePanel.js`.
- **Tasks:**
  - Mission-scoped Block Palette with icon + color + text labels.
  - **Tap-to-add** primary flow, **Up/Down/Delete** buttons, keyboard shortcuts (`Alt+Arrows`, `Del`, `Ctrl+Z/Y`), **Undo/Redo history stack**, Clear, and live Block Counter (`x / max`, `Par: y`).
  - Optional desktop Pointer drag-and-drop reorder enhancement.
  - Synchronized **C++ Code Mirror** highlighting active line during playback, boilerplate toggle, and clickable line explanations.
  - Mobile bottom tabbed drawer (`Blocks` / `C++` / `Goal & Hints`).
- **Verify Gate:** Build and solve Missions 1–6 using *only* keyboard, *only* touch/mobile (`375px`), and desktop mouse.

#### Milestone 4: Game Loop, Hints, Progression & LocalStorage *(Day 13–16)*
- **Goal:** Cohesive adventure game flow with rewards, hints, and safe saving.
- **Files:** `js/state/storage.js`, `js/ui/mapView.js`, `js/ui/modals.js`, `js/ui/settingsView.js`.
- **Tasks:**
  - Versioned `LocalStorage` schema (`logicquest_save_v1`) with debounced draft auto-save, corruption recovery, and reset confirmation.
  - Welcome screen (nickname + avatar pick), World Map, Mission Select node states, Mission Intro overlay, 3-Tier Hint Drawer, encouraging error toast/banner with `aria-live="polite"`, and Victory Overlay (Stars, XP, Crystals, C++ recap, Next Mission).
  - Basic Settings modal (mute, speed, reduced motion, theme toggle, reset save).
- **Verify Gate:** Complete full MVP walkthrough, corrupted-save test, XSS nickname test, refresh persistence, offline test, and zero-console-error check.

#### Milestone 5: MVP QA, Performance Audit & Beginner Playtest *(Day 17–20)*
- **Goal:** Ship-ready, validated Phase 1 release.
- **Tasks:**
  - Run full Section 8 live testing checklist (Lighthouse ≥ 95, responsive matrix, keyboard & colorblind audit).
  - Conduct live 15-minute playtest with 3–5 beginners; fix friction points & all `P0`/`P1` bugs.
  - Deploy static build to GitHub Pages / Netlify / Vercel (zero server cost!).
- **Exit Gate:** All Section 12 MVP Acceptance Criteria checked off.

---

### Phase 2 — V1 Core Solo Game (Worlds 1–5)
1. **Engine Expansion:** Add variables (`set`, `change`, `cin`/`cout` queues), comparisons & boolean sensors (`&&`, `||`, `!`), nested containers (`if/else`, `repeat`, `while`, `do-while`), patrol hazards, and 1D array pedestals (`slots[i]`). Extend `tests/verifyEngine.mjs` with full unit tests for every new construct.
2. **Transpiler & Bridge Upgrade:** Extend `cppGen.js` for variables, `if/else`, loops, and arrays; add Stage 2/3 micro-tasks (*Predict the Output*, parameter tweaks).
3. **Content Authoring (Batch by World):**
   - *Bridge 1.5 — Vault of Runes* (3 missions: variables & assignment)
   - *World 2 — Castle of Decisions* (6–8 missions + boss + debug)
   - *World 3 — Forest of Repetition* (6–8 missions + boss + debug)
   - *World 4 — Temple of Memory* (6–8 missions + boss + debug)
   - *World 5 — Kingdom of Algorithms* (6–8 missions + Final Logic Crystal Core Boss)
4. **Debugging Detective Mode:** Pre-loaded buggy ASTs, optional Edit Budget, Trace Inspector showing live variables/indexes.
5. **Progression & Learning Dashboard:** Concept Mastery Matrix (distinct from XP), rule-based adaptive recommendations, Achievement Badges, gentle Streaks, Avatar Cosmetics shop, Compare Approaches panel, and 1-click JSON Save **Export/Import**.
6. **End-of-World Transfer Assessments:** Short non-grid C++ trace & bug-spot mini-checks.
- **Exit Gate:** Every mission across Worlds 1–5 passes `tests/verifyEngine.mjs`, full responsive QA, and updated Lighthouse/accessibility audits.

---

### Phase 3 — V2 Learning Lab
1. **Safe C++ Subset Editor:** Integrate **CodeMirror 6** paired with a custom JS tokenizer/parser/interpreter for the constrained LogicQuest C++ subset (`int`, `string`, `cin`, `cout`, `if/else`, `for`, `while`, 1D arrays, game helper calls) — **still zero `eval()` and zero backend**.
2. **New Modes:** Standalone **Puzzle Mode**, **Algorithm Challenge Mode** (efficiency comparisons), and offline seeded **Daily Challenge**.
3. **Educator Zero-Backend Kit:** Custom Mission JSON importer (with strict schema + XSS sanitizer) and printable HTML/CSS Completion Certificate & Student Progress Report.
4. **Future Worlds Expansion Hooks:** Pilot *World 6 — Workshop of Functions* (if user demand validates).

---

### Phase 4 — V3 Online Platform (Optional Scale-Up)
1. **Backend & Auth:** Stateless API + database (e.g., Supabase/Firebase or Node + PostgreSQL), HTTPS, minimal-PII student/teacher accounts, cloud progress sync.
2. **Teacher Classroom Dashboard:** Class join codes, assignments, custom visual level builder, and **Concept Struggle Heatmaps**.
3. **Real C++ Sandbox (Optional):** Client-side WebAssembly compiler or isolated ephemeral Judge containers with strict CPU/memory/timeout/no-network caps.
4. **Guardrailed Socratic AI Tutor:** Backend-proxied LLM assistant grounded in mission AST + trace frames, never giving instant full answers, with automatic engine verification for any generated practice puzzle.
5. **Optional Time Challenge Mode:** Opt-in speed drills only after all core learning paths are mature.

### Recommended Solo-Dev Workflow Cadence
- **Branching & Commits:** Commit small working slices after each passing `node tests/verifyEngine.mjs` run.
- **Rule of One:** Finish one vertical slice (engine → UI → tests → playtest) before authoring 30 levels at once.
- **Continuous Content QA:** Re-run `tests/verifyEngine.mjs` every single time you add or tweak a mission JSON or engine rule.

---

## 12. MVP Acceptance Criteria (Definition of Done for Phase 1)

Phase 1 (`[MVP]`) is complete when:
1. A new player can enter a nickname, launch **World 1 – Village of Instructions**, and complete all 6 missions end to end on desktop (`1280px+`) and mobile (`375px`) viewports without horizontal scrolling.
2. Players can add, reorder, delete, undo/redo, clear, run, step through, pause, toggle speed, and reset visual command blocks smoothly with **zero console errors** and **no ghost animations**.
3. Running `node tests/verifyEngine.mjs` passes **100%** — validating all 6 missions' schemas, `referenceSolution` ASTs, `parSolution` efficiency checks, determinism, and negative edge cases (empty, collision, missed item, infinite loop).
4. Multiple valid solutions are accepted, and **Mastery Stars** (`Solved`, `Independent`, `Par`) award XP and Knowledge Crystals accurately without double-farming exploits.
5. The synchronized **C++ Code Mirror** displays valid, readable C++ matching the student's blocks with accurate line-by-line highlight sync and plain-language explanations.
6. Refreshing the browser preserves nickname, unlocked missions, stars, XP, crystals, active draft, and mute/theme settings via `LocalStorage`; corrupted saves recover gracefully without crashing.
7. DevTools **Lighthouse** scores **≥ 95** for Performance, Accessibility, and Best Practices on desktop, with verified keyboard navigation and `prefers-reduced-motion` compliance.
8. Zero unsafe `eval()`, `new Function()`, or unsanitized `innerHTML` calls exist anywhere in the codebase, and **3–5 beginner playtests** confirm Mission 1 is intuitive without hand-holding.
