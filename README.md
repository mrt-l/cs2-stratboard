# CS2 Stratboard

Plan a Counter-Strike 2 round on a shared diagram. Move players, sketch routes and mark utility, then send your team a PNG or an editable tactic file. Everything runs in the browser without an account.

![A Site Split on Foundry, with five named players, four routes and utility markers](docs/screenshots/board.png)

**Foundry** is an original training map. Its layout is schematic and not to scale. The three examples illustrate how to use the board. They aren't verified lineups.

## Try a round

1. Open **A Site Split** in **Tactics**. It also opens on your first visit.
2. Drag **Entry** to a new position. Select a player and use the pencil to change their name, number or team. Orange circles represent T players and blue shields represent CT players.
3. Press **S** and click the map to add a smoke. Use **R** to draw a dashed route or **A** to drag a straight arrow. New paths use the tactic's side.
4. Choose **Save tactic**, give your copy a name and confirm. Use **Tactics** to reopen, duplicate or delete a saved plan.
5. Choose **Export** and pick **Board image (PNG)** for a team chat or **Tactic file (JSON)** to keep editing elsewhere.

On a small screen, use the panel button in the header to open the sidebar. Zoom in with **+**, then choose the hand to pan. **Fit board** restores the whole map.

![An edited B Site Hold with a new flash, a renamed player and two saved tactics in the library](docs/screenshots/tactics.png)

### Keyboard controls

| Keys | Action |
| --- | --- |
| `V` / `H` | Select and move / pan |
| `T` / `C` | Add a T / CT player |
| `S` / `F` / `M` | Place smoke / flash / molotov |
| `R` / `A` | Draw a route / arrow |
| `E` / `Delete` | Erase by clicking / remove the selection |
| `Tab`, then `Enter` | Focus the board to place at the center, or focus an element to select it |
| Arrow keys / `Shift` + arrow keys | Nudge / move farther |
| `Ctrl S` / `Ctrl Z` / `Ctrl Shift Z` | Save / undo / redo |
| `Esc` / `?` | Deselect or close a dialog / show shortcuts |

Use `⌘` in place of `Ctrl` on macOS. Reset asks for confirmation and can be undone. Deleting a saved tactic is permanent.

## Run locally

Use Node.js 24 and pnpm 11.25.0, the version pinned in `package.json`.

```sh
git clone https://github.com/mrt-l/cs2-stratboard.git
cd cs2-stratboard
pnpm install --frozen-lockfile
pnpm dev
```

Open [localhost:3000](http://localhost:3000). No API keys, database or environment file are required.

| Command | What it does |
| --- | --- |
| `pnpm dev` | Start the development server |
| `pnpm typecheck` | Check TypeScript without emitting files |
| `pnpm lint` | Run ESLint with Next.js, TypeScript and React Hooks rules |
| `pnpm test` | Run Node tests for board edits, validation and storage |
| `pnpm test:e2e` | Start a local server on port 3100 and run Playwright |
| `pnpm build` | Build the production app |
| `pnpm start` | Serve the production build |

Before your first browser test, run `pnpm exec playwright install chromium`. To test an existing server, set `TEST_URL` to its origin. Set `BROWSER_CHANNEL=chrome` to use an installed Chrome instead of Playwright's Chromium.

## Storage and file formats

- **Saved tactics** live in this browser's `localStorage` under `cs2-stratboard.library` with schema version 1. The most recently saved tactic opens on reload. Changes stay in memory until you save. Switching tactics with unsaved edits triggers a warning.
- **JSON** stores a single versioned tactic, including its name, side, map ID, description and elements. Import validates the file before opening a fresh draft. Save the draft to keep it. The limit is 4 MiB per file, 200 elements per board and 600 points per route.
- **PNG** renders the full board at 2248 × 1848 pixels, independent of viewport size, zoom, pan or selection. The result excludes editor controls.
- **Backups** matter. Clearing site data, changing origins or using another device leaves the local library behind. Export JSON before moving between browsers. If another tab changes the library, export your draft and reload before saving again.

## How it works

The Next.js App Router renders a static page with a React and TypeScript editor. Tailwind CSS and local styles handle layout. SVG keeps each marker focusable and lets the PNG exporter reuse the visible drawing.

| Location | Responsibility |
| --- | --- |
| [lib/board.ts](lib/board.ts) and [lib/use-editor.ts](lib/use-editor.ts) | Map coordinates, element types, selection and undo history |
| [components/board.tsx](components/board.tsx) and [components/scene.tsx](components/scene.tsx) | Pointer gestures, zoom and rendering in a fixed 1000 × 800 coordinate space |
| [lib/storage.ts](lib/storage.ts) and [lib/download.ts](lib/download.ts) | Validation, browser storage and file export |
| [lib/examples.ts](lib/examples.ts) | The three starter tactics |

To add a map, register its ID in `maps`, add an SVG component to the scene's `plans` table and update the map dialog. Check redistribution rights before including artwork.

## Deploy on Vercel

Import the repository into a new Vercel project. Select the Next.js preset, use the repository root and Node.js 24.x, and keep the default build and output settings. Enable [Corepack](https://vercel.com/docs/builds/configure-a-build#corepack) with `ENABLE_EXPERIMENTAL_COREPACK=1` to use the pinned pnpm version. A fresh deployment starts with an empty local library for each browser.

## Limits and next steps

The editor has one training map, no real-time collaboration and no automatic sync. It draws annotations without simulating grenade physics. Freehand paths need a pointer. On narrow screens, zoom in for fine placement.

Next improvements worth exploring are a second original layout, editable route waypoints and a bulk library backup.

## Assets and license

- The code, [Foundry drawing](components/foundry.tsx), examples and project mark are original and released under the [MIT License](LICENSE).
- [Lucide](https://lucide.dev/license) supplies the icons, including Feather-derived work. See the [ISC and MIT notices](public/licenses/lucide.txt).
- [Inter](https://github.com/rsms/inter) is bundled locally via [Fontsource](https://fontsource.org/fonts/inter) under the [SIL Open Font License 1.1](public/licenses/inter.txt). Map labels use the browser's local sans-serif fonts.
- The screenshots show the running app with its bundled examples and a locally edited copy. No Valve map images or game files are included.

CS2 Stratboard is an independent community project. It is not affiliated with or endorsed by Valve.
