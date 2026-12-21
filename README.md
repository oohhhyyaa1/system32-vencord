# System32 Ultimate

A cyberpunk-anime and futuristic OS-inspired visual plugin for Vencord, evolving the original System32 theme.

## Features

- Private Vencord userplugin, no official integration required.
- Cyberpunk red and cyan visual accents.
- Animated particle constellation with pointer parallax.
- Subtle grid, scanline, hover, and interface effects.
- Reduced-motion support and hidden-tab animation pause.
- Native Canvas rendering, with no extra runtime npm dependencies.

## Install on Windows

1. Download this repository as a ZIP and extract it, or clone it.
2. Double-click **install.bat**.
3. Follow the prompts. The script checks Git, Node.js, and pnpm, clones Vencord if needed, copies System32 into `src/userplugins/system32`, installs dependencies, builds Vencord, and optionally launches the injector.
4. Restart Discord.
5. Open **User Settings → Vencord → Plugins** and enable **System32**.

See [Local installation](docs/LOCAL-INSTALL.md) for details and troubleshooting.

## Manual installation

Follow the [official Vencord custom plugin guide](https://docs.vencord.dev/installing/custom-plugins/). Copy only the contents of `vencord-plugin/system32` into Vencord's `src/userplugins/system32` directory, then run `pnpm install --frozen-lockfile`, `pnpm build`, and optionally `pnpm inject`.

## Repository layout

```
vencord-plugin/
  system32/
    index.ts
    motion.ts
    style.css
install.bat
docs/
  ARCHITECTURE.md
  LOCAL-INSTALL.md
src/
  motion/       # standalone motion-engine research/foundation
  plugin/       # framework-neutral lifecycle adapter
```

The actual Vencord runtime plugin is in `vencord-plugin/system32`. The older `src/` engine foundation is kept separate and is not imported by the Vencord plugin.

## Compatibility

Vencord's internal APIs and Discord's CSS class names can change. Rebuild against the current Vencord source if an update breaks the plugin. This is a private custom build, not an official Vencord release.

## Credits

- Base theme inspiration: [System24](https://github.com/refact0r/system24)
- Plugin host: [Vencord](https://vencord.dev/)
- Original System32 theme customization: Rayyan

## License

No license has been specified. Ask the author before reusing or redistributing this customization.
