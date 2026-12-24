# REZE: Ultimate Interface

A cinematic, crimson anime dashboard for Vencord. System32 opens inside Discord and keeps the original REZE identity, with a responsive grid, local artwork and Three.js motion.

## Features

- Character gallery, daily feature, favorites, slideshow and local artwork uploads.
- Cinematic Mainframe, eye feed and rotating city artwork.
- Local music library with playlists, playback controls, cover artwork and a Web Audio analyser.
- Calendar events, world clocks, resource information and editable shortcuts.
- Ctrl+K command palette and persistent appearance and behavior settings.
- Double-tap Space to toggle the dashboard outside text fields.
- Reduced-motion support and a static fallback when WebGL is unavailable.

Music must be supplied locally. CPU threads and JavaScript heap are shown when the renderer exposes them. Hardware utilization is not simulated.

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
- `src/` contains the separate, older motion-engine foundation.

Preferences are stored locally in Discord's renderer. Uploaded images and audio use IndexedDB. Music can continue when the dashboard is closed.

## Credits and compatibility

The base theme draws inspiration from [System24](https://github.com/refact0r/system24). The host is [Vencord](https://vencord.dev/). This is an unofficial custom build.

Individual web artwork redistribution rights have not been verified. Replace images with licensed artwork before distributing builds. Font licenses are included in `vencord-plugin/licenses`.
