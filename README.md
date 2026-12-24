# REZE: Ultimate Interface

A cinematic, crimson anime dashboard for Vencord. System32 opens inside Discord and keeps the original REZE identity, with a responsive grid, local artwork and Three.js motion.

## Screenshots

### REZE dashboard

![REZE dashboard with crimson artwork, audio controls, calendar, system log and resource monitor](screenshots/reze-redesign-preview.png)

### Discord wallpaper preview

![Discord Friends view with the crimson anime wallpaper](screenshots/system32-friends-empty-preview.png)

## Features

- Character gallery, daily feature, favorites, slideshow and local artwork uploads.
- Cinematic Mainframe, eye feed and rotating city artwork.
- Local music library with playlists, playback controls, cover artwork and a Web Audio analyser.
- Calendar events, world clocks, resource information and editable shortcuts.
- Ctrl+K command palette and persistent appearance and behavior settings.
- Double-tap Space to toggle the dashboard outside text fields.
- Reduced-motion support and a static fallback when WebGL is unavailable.
- Layout presets, a draggable layout editor, widget visibility and widths, and saved custom layouts.
- Local notes, notification history, event reminders while the dashboard is open, and categorized search.
- Independent dashboard and Discord wallpapers with gallery selection, local uploads, dimming and positioning.

Music must be supplied locally. CPU threads and JavaScript heap are shown when the renderer exposes them. Hardware utilization is not simulated.

Open **Settings → Discord wallpaper** to choose wallpapers. Upload a picture in the gallery first to use your own file. The Discord wallpaper is opt-in and can be turned off in the same settings. Some Discord surfaces remain opaque, and Discord interface updates may require selector adjustments.

Use **Layout** in the top bar to switch modes or edit the custom grid. Drag rows or use their arrow buttons, change widths and visibility, then save a named preset. **Ctrl+K** searches commands and local content.

## Windows installation

1. Clone or extract this repository.
2. Run **install.bat** and select a Vencord source checkout.
3. The installer copies the plugin, installs Three.js, builds Vencord and optionally opens the injector.
4. Restart Discord and enable **System32** under Vencord plugins.

See [Local installation](docs/LOCAL-INSTALL.md) for manual steps and [Artwork and build notes](vencord-plugin/ART-AND-BUILD.md) for image sources and licensing considerations.

## Project layout

- `vencord-plugin/system32/` contains the Vencord runtime plugin and styles.
- `vencord-plugin/art/web/` contains local source artwork.
- `vencord-plugin/generate-art.ps1` generates optimized, embedded artwork CSS.
- `vencord-plugin/test-preview.cjs` runs a headless preview and interaction smoke test.
- `src/` contains the separate, older motion-engine foundation. It is not loaded by the Vencord plugin. The active runtime uses `vencord-plugin/system32/motion.ts` exclusively.

See [REZE 1.0.1 engineering notes](docs/REZE-1.0.1.md) for architecture, verification and limitations.

Preferences are stored locally in Discord's renderer. Uploaded images and audio use IndexedDB. Music can continue when the dashboard is closed.

## Credits and compatibility

The base theme draws inspiration from [System24](https://github.com/refact0r/system24). The host is [Vencord](https://vencord.dev/). This is an unofficial custom build.

Individual web artwork redistribution rights have not been verified. Replace images with licensed artwork before distributing builds. Font licenses are included in `vencord-plugin/licenses`.
