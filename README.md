# CS2 Stratboard

Plan a Counter-Strike 2 round on any of the 13 current 5v5 matchmaking maps. Move players, sketch routes and mark utility, then send your team a PNG or an editable tactic file. Everything runs in the browser without an account.

![An illustrative A split on Mirage with named players, routes and utility](docs/screenshots/mirage.png)

**Try this board** · Download [mirage.json](docs/examples/mirage.json), click **Import**, then save your own copy. All examples illustrate the editor. They aren't verified lineups.

## Maps

Select the map name in the header to open a blank board. To keep the current positions on a different map, use the pencil in **Overview** and change **Map**. Undo restores the previous layout.

| Queue | Maps |
| --- | --- |
| Premier and Competitive | Ancient, Anubis, Cache, Dust II, Inferno, Mirage, Nuke |
| Competitive only | Cobblestone, Italy, Office, Overpass, Train, Vertigo |
| Training | Foundry, an original layout used by the three built-in examples |

This is a 13 December 2026 snapshot of the [5v5 pools](https://skinsniper.com/cs2-map-pool). Valve brought Cache into Premier in [Season Five](https://store.steampowered.com/news/posts/?appids=730&enddate=1786575046) and added Cobblestone to Competitive in the [November update](https://www.counter-strike.net/news/CS2?l=english).

**Nuke** has separate upper and lower boards. Each tactic uses a single board. Italy, Office, Overpass, Train, Vertigo and Nuke Lower use original, simplified schematics. They show connections between areas and are not to scale. Other matchmaking boards use community vector drawings. Labels and map geometry can lag behind game updates.

![Map chooser with Premier, Competitive and training boards](docs/screenshots/maps.png)

## Try a round

1. Open **A Site Split** in **Tactics**. It also opens on your first visit.
2. Drag **Entry** to a new position. Select a player and use the pencil to change their name, number or team. Orange circles represent T players and blue shields represent CT players.
3. Press **S** and click the map to add a smoke. Use **R** to draw a dashed route or **A** to drag a straight arrow. New paths use the tactic's side.
4. Choose **Save tactic**, give your copy a name and confirm. Use **Tactics** to reopen, duplicate or delete a saved plan.
5. Choose **Export** and pick **Board image (PNG)** for a team chat or **Tactic file (JSON)** to keep editing elsewhere.

On a small screen, use the panel button in the header to open the sidebar. Zoom in with **+**, then choose the hand to pan. **Fit board** restores the whole map.

![An edited B Site Hold and three saved tactics in the library](docs/screenshots/tactics.png)

[View the first-visit Foundry board](docs/screenshots/board.png)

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

Download the **static ZIP** and `SHA256SUMS.txt` from [Releases](https://github.com/mrt-l/cs2-stratboard/releases/latest). Compare the ZIP's SHA-256 digest with the published value, then extract the entire archive into a fresh folder. With Node.js 24 installed, run this inside that folder.

```sh
node start.mjs
```

Open [127.0.0.1:3100](http://127.0.0.1:3100/). The launcher uses only Node.js built-ins, serves the packaged files on this computer and stops with Ctrl+C. Opening `index.html` directly won't load the app.

### Develop from source

Use Node.js 24 and pnpm 11.25.0, the version pinned in `package.json`.

```sh
git clone https://github.com/mrt-l/cs2-stratboard.git
cd cs2-stratboard
pnpm install --frozen-lockfile
pnpm dev
```

Open [127.0.0.1:3000](http://127.0.0.1:3000/). Both local Next.js scripts bind to the loopback interface. No API keys, database or environment file are required.

**Upgrading?** Your browser keeps separate libraries for `localhost` and `127.0.0.1`, and for each port. Use the same address as before or export JSON from the old address first.

| Command | What it does |
| --- | --- |
| `pnpm dev` | Start the development server |
| `pnpm typecheck` | Check TypeScript without emitting files |
| `pnpm lint` | Run ESLint with Next.js, TypeScript and React Hooks rules |
| `pnpm test` | Run Node tests for board edits, validation and storage |
| `pnpm test:e2e` | Start a local server on port 3100 and run Playwright |
| `pnpm build` | Build the production app |
| `pnpm build:static` | Build the static site and prepare a release folder with the local launcher |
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
| [lib/maps.ts](lib/maps.ts) and [components/map-artwork.tsx](components/map-artwork.tsx) | Map registry, queue groups, previews and artwork |

To add a map, register its ID and queue in `lib/maps.ts`. For vector artwork, add a licensed SVG under `public/maps` and set placement and callouts in [vector-maps.tsx](components/vector-maps.tsx). For a schematic, define the lanes and rooms in [schematics.tsx](components/schematics.tsx). The chooser and import validator share this registry.

## Hosting and security

For static hosting, run `pnpm build:static` and publish only the contents of `out/` at the root of an HTTPS site. For a downloaded release, publish the contents of `site/`. To package a release, zip the contents of the fresh folder printed by the build script.

Next.js and the ZIP launcher apply the same [HTTP headers](security-headers.json). These block embedding in frames, disable MIME sniffing and restrict access to the camera, microphone and location. The content security policy leaves script loading unchanged so the static Next.js page can hydrate.

The static site includes a `_headers` file. If your host ignores it, configure the equivalent response headers on the server or CDN. Check the home page and a map with `curl -I` after deployment. The regular Next.js build uses `pnpm start`.

## Deploy on Vercel

Import the repository into a new Vercel project. Select the Next.js preset, use the repository root and Node.js 24.x, and keep the default build and output settings. Enable [Corepack](https://vercel.com/docs/builds/configure-a-build#corepack) with `ENABLE_EXPERIMENTAL_COREPACK=1` to use the pinned pnpm version. A fresh deployment starts with an empty local library for each browser.

## Limits and next steps

The map list is maintained manually. There is no real-time collaboration or automatic sync. The editor draws annotations without simulating grenade physics. Freehand paths need a pointer. On narrow screens, zoom in for fine placement.

Next improvements worth exploring are linked floor views, editable route waypoints and a bulk library backup.

## Assets and license

- The code, [Foundry drawing](components/foundry.tsx), original schematic diagrams, examples and project mark are released under the [MIT License](LICENSE).
- Minimaps by [setpos.gg](https://setpos.gg). The eight dark [SVGs](public/maps) are unchanged from [cs2-minimaps](https://github.com/setposgg/cs2-minimaps#credit), licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Text, markers and paths are separate overlays. See the [artwork credit](public/licenses/minimaps.txt).
- [Lucide](https://lucide.dev/license) supplies the icons, including Feather-derived work. See the [ISC and MIT notices](public/licenses/lucide.txt).
- [Inter](https://github.com/rsms/inter) is bundled locally via [Fontsource](https://fontsource.org/fonts/inter) under the [SIL Open Font License 1.1](public/licenses/inter.txt). Map labels use the browser's local sans-serif fonts.
- The screenshots show the running app with its bundled examples and a locally edited copy. No Valve map images or game files are included.

CS2 Stratboard is an independent community project. It is not affiliated with or endorsed by Valve.
