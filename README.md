# System32 Ultimate

A hybrid cyberpunk-anime and futuristic operating-system visual overhaul for Vencord and Equicord, evolving the original System32 Anime theme.

## Current theme

The existing `system32-vencord.theme.css` remains the CSS installation entry point and continues to use System24 as its base.

## Motion engine foundation

The new source architecture introduces:

- **Three.js** for an ambient 3D particle field and pointer parallax.
- **Anime.js** for motion-engine entrance animation.
- A centralized System32 design-token layer.
- A lifecycle adapter with idempotent start/stop behavior.
- Reduced-motion, hidden-tab, and GPU-cost safeguards.

## Repository layout

```
system32-vencord.theme.css
src/
  motion/
    engine.ts
    tokens.css
  plugin/
    lifecycle.ts
docs/
  ARCHITECTURE.md
package.json
tsconfig.json
```

## Important: plugin integration status

This repository began as a CSS-only theme. A CSS file cannot execute Three.js or Anime.js. Vencord plugins must be registered and bundled through a Vencord source build. The new motion engine and host lifecycle adapter are the reusable foundation; they are not yet a drop-in plugin install. See [the architecture notes](docs/ARCHITECTURE.md) before attempting to load the runtime.

## Installation

For the existing CSS theme:

1. Download `system32-vencord.theme.css`.
2. Put it in your Vencord or Equicord themes folder.
3. Enable it in **User Settings → Themes**.

## Credits

- Base theme: [System24](https://github.com/refact0r/system24)
- Supported clients: [Vencord](https://vencord.dev/) and [Equicord](https://github.com/Equicord/Equicord)
- Original theme and System32 customization: Rayyan

## License

No license has been specified. Ask the author before reusing or redistributing this customization.
