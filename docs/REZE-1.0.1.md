# REZE 1.0.1 engineering notes

## What changed

- Kept the crimson artwork dashboard and consolidated responsive rules. The cinematic layout fits the desktop viewport. Smaller screens use a scrollable two-column or single-column grid.
- Added cinematic, minimal, productivity, gaming, focus and custom layouts. The editor supports visibility, width, drag ordering, keyboard ordering and named presets.
- Added independent Discord and dashboard wallpapers. Select a gallery image or upload a local image, then adjust the dark overlay. Discord wallpaper is disabled by default.
- Added locally autosaved, searchable, pinnable notes and a persistent notification center. Optional calendar reminders appear within five minutes of an event while the dashboard is open.
- Expanded command search to notes, events, tracks, artwork, shortcuts and widgets. Results support fuzzy matching, recent commands and keyboard selection.
- Added a queue view and expanded audio controls. Playback updates existing controls, uses analyser data and ignores stale track loads.
- Added configurable eye images, time format, text size, density, scanlines, motion mode and event reminders.
- Added image decoding and file-size checks, audio format checks, preference validation and storage error reporting. Existing preference and IndexedDB keys remain in use.
- Recompressed embedded artwork to approximately 1.8 MB of CSS, retaining the source images for regeneration.

## Architecture

The active plugin lives in `vencord-plugin/system32`. `index.ts` owns Vencord styles and lifecycle. `dashboard.ts` owns the overlay and global toggle. `features.ts` connects the existing widgets and dialogs.

`layout.ts` defines widget presets and visibility. `personal.ts` stores notes, notices and command history. `search.ts` scores search results. `storage.ts` validates preferences and media and accesses the existing IndexedDB store. `discord-background.ts` owns the optional wallpaper and revokes its object URLs on shutdown. `motion.ts` owns the active Three.js renderer and disposes its resources.

The older `src/motion` and `src/plugin` foundation remains separate for reference and is not imported by the runtime. The plugin does not start a second renderer.

## Modified files

- `README.md`
- `vencord-plugin/generate-art.ps1`
- `vencord-plugin/system32/art.css`
- `vencord-plugin/system32/dashboard.ts`
- `vencord-plugin/system32/features.ts`
- `vencord-plugin/system32/features.css`
- `vencord-plugin/system32/index.ts`
- `vencord-plugin/system32/layout.css`
- `vencord-plugin/system32/motion.ts`
- `vencord-plugin/system32/style.css`
- `vencord-plugin/test-preview.cjs`

## New files

- `vencord-plugin/system32/discord-background.ts`
- `vencord-plugin/system32/layout.ts`
- `vencord-plugin/system32/personal.ts`
- `vencord-plugin/system32/search.ts`
- `vencord-plugin/system32/storage.ts`
- `vencord-plugin/system32/polish.css`
- `docs/REZE-1.0.1.md`
- `screenshots/reze-redesign-preview.png`

## Reliability and accessibility

The overlay restores focus on close and cycles Tab within the dashboard. Native dialogs handle Escape. The Space shortcut ignores interactive elements and text editing. Ctrl+K leaves text editing alone. Motion respects reduced-motion preferences and pauses when the document is hidden.

The resource display labels logical CPU threads, renderer JavaScript heap, heap limit, browser network status and plugin uptime. Browser connectivity does not establish Discord connection status.

## Verification

The headless preview uses a Vencord checkout with dependencies installed. Set `VENCORD_SOURCE` to its path and run `node vencord-plugin/test-preview.cjs`. Set `REZE_BROWSER` to a Chromium executable if Chrome or Edge is unavailable at the default Windows paths. An optional `REZE_TEST_AUDIO` path supplies a local audio fixture. The test skips audio when no fixture exists.

The preview checks calendar CRUD, gallery upload and deletion, notes, layout switching, wallpaper settings, audio playback and controls when a fixture is available, overlay lifecycle, and geometry at all ten requested sizes.

Build the plugin in a Vencord source checkout and run its `pnpm test:ts` and `pnpm build --standalone --disable-updater` commands. The installer workflow remains unchanged.

The Vencord typecheck and standalone build passed. The Chromium preview passed with a local WAV fixture and no page errors. Geometry checks found no overlapping panels, horizontally overflowing grids or clipped controls at 1920×1080, 1600×900, 1440×900, 1366×768, 1280×720, 1024×768, 768×1024, 600×900, 390×844 and 360×800. The preview also verified legacy preference preservation.

## Limitations

- Discord wallpaper depends on Discord CSS class patterns. Some surfaces remain opaque and compatibility needs checking after Discord updates.
- No Discord connection API is assumed. Browser network state and renderer memory availability depend on the host.
- Reminders run while the dashboard is open. They do not run as operating-system notifications.
- The preview uses a browser harness and a stubbed settings router. It cannot verify the live Discord UI or injector.
- Existing artwork redistribution rights remain unverified. See `ART-AND-BUILD.md`.
