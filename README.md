# LogicQuest

An interactive 2D adventure-based educational browser game where absolute beginners learn logical thinking, problem solving, and C++ programming fundamentals — **logic first, syntax second**.

## Current Status — Phase 1 MVP Complete
- **Playable:** World 1 (*Village of Instructions*) — 6 progressive missions (`navigation`, `collect`, `gate/key`, `cin`/`cout`, and `boss`)
- **Pure-JS Engine:** Deterministic trace-based simulation (`js/engine/simulator.js`), schema/star/anti-farming validator (`js/engine/validator.js`), and line-mapped AST-to-C++ transpiler (`js/engine/cppGen.js`)
- **Interactive UI:** 2D CSS Grid board (GPU `transform` animations), tap-first visual block editor (with undo/redo, reorder, and drag-and-drop), synced C++ Code Mirror, progressive 3-tier hints, synthesized Web Audio SFX, Dark/Light workbench theme, and reduced-motion support
- **Reliability & Security:** Corruption-safe versioned `LocalStorage` (`logicquest_save_v1`), JSON export/import backup, zero `eval()` / `new Function()` / unsanitized `innerHTML`
- **Verified:** **35 / 35** automated ES-module checks passing in `tests/runner.html`, plus end-to-end desktop & mobile (`375×812`) live browser QA

## How to Run Locally
Because ES modules and `fetch('./js/data/missions/world1.json')` require HTTP (not `file://`), start a lightweight static server from this folder:

```powershell
python -m http.server 8123 --bind 127.0.0.1
```

Then open:
- **Game:** `http://127.0.0.1:8123/`
- **Automated Engine & Accuracy Tests:** `http://127.0.0.1:8123/tests/runner.html`
- **Headless Node.js Verifier** *(if Node.js is installed)*: `node tests/verifyEngine.mjs`

## Open in a Browser
The GitHub Actions workflow deploys this static site to GitHub Pages whenever changes are pushed to `main`:

- **Game:** <https://yusra628-oss.github.io/adventureQuest/>
- **Automated Engine & Accuracy Tests:** <https://yusra628-oss.github.io/adventureQuest/tests/runner.html>

To enable deployment, open **Settings → Pages** and set the build and deployment source to **GitHub Actions**. The first deployment runs after that setting is saved and code is pushed to `main` (or started manually from the **Actions** tab). Because this repository is private, GitHub Pages availability and visitor access depend on the account's plan and Pages visibility settings.

## Project Documentation

| Document | Description |
| :--- | :--- |
| [BLUEPRINT.md](./BLUEPRINT.md) | Complete project brainstorming & requirements discovery covering storyline, worlds, gameplay, visual blocks, C++ bridge, debugging mode, rewards, adaptive learning, architecture, and open design decisions. |
| [REQUIREMENTS.md](./REQUIREMENTS.md) | Software Requirements Specification (**v1.1**) with functional requirements (`FR-01`–`FR-70`), detailed UI/UX specs, enforced design principles (`DP-01`–`DP-11`), performance budgets, accuracy & educational QA rules, live testing methods, and the full phased implementation plan. |

## Project Structure

```text
adventureQuest/
├── index.html
├── README.md
├── BLUEPRINT.md
├── REQUIREMENTS.md
├── css/
│   ├── theme.css          # Design tokens, dark/light themes, reduced motion
│   ├── layout.css         # App shell, views, responsive desktop/mobile layout
│   ├── game-grid.css      # 2D CSS Grid tiles, GPU transform explorer animations
│   └── workbench.css      # Block palette, workspace, C++ mirror, modals
├── js/
│   ├── main.js            # SPA router, playback controller, keyboard shortcuts
│   ├── data/
│   │   ├── blocks.js      # Canonical block catalog
│   │   ├── worlds.js      # Worlds 1–5 metadata
│   │   └── missions/
│   │       └── world1.json # 6 verified World 1 missions
│   ├── engine/            # Pure JS (zero DOM dependencies)
│   │   ├── simulator.js   # Immutable deterministic AST simulation engine
│   │   ├── validator.js   # Schema checks, 3-star scoring, anti-farming merge
│   │   └── cppGen.js      # AST-to-C++ transpiler with exact line map
│   ├── state/
│   │   └── storage.js     # Versioned LocalStorage + corruption recovery + JSON backup
│   └── ui/
│       ├── dom.js         # Safe DOM builder (zero unsafe innerHTML)
│       ├── icons.js       # Inline SVG sprites & colorblind-safe shapes
│       ├── audio.js       # Synthesized Web Audio API SFX
│       ├── gridView.js    # CSS Grid renderer & trace frame applier
│       ├── blockEditor.js # Tap-to-add, reorder, undo/redo, drag-and-drop
│       ├── codePanel.js   # Synced C++ Code Mirror & explanations
│       ├── views.js       # Welcome, World Map, Mission Select, Settings
│       └── modals.js      # Briefing, 3-Tier Hints, Victory, Confirm Reset
└── tests/
    ├── runner.html        # In-browser ES-module verification suite (35 checks)
    └── verifyEngine.mjs   # Headless Node.js verification script
```

## Next Phase
Expand to **Phase 2 (`V1`)**: Variables mini-bridge (*Vault of Runes*), Worlds 2–5 (`if/else`, `for`/`while`, arrays, algorithms + Final Boss), Debugging Detective Mode, and the Concept Mastery Dashboard.
