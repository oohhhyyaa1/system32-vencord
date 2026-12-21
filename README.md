# System32 Ultimate

A REZE-inspired cyberpunk anime launch dashboard and animated interface for Vencord.

## Features

- Full-screen REZE dashboard opens automatically when Discord starts.
- Click **ENTER DISCORD** in the lower-right panel to reveal Discord's normal view.
- Double-tap **Space** to toggle between the dashboard and Discord. The shortcut is ignored while typing in text fields.
- Live local clock, date, calendar, status panels, and animated audio-style visualizer.
- Cyberpunk red interface styling with subtle motion, scanlines, and pointer-reactive particles.
- Reduced-motion support and hidden-tab animation pause.
- Native Canvas and CSS animation, with no extra runtime npm dependencies.
- Dashboard and event listeners are cleaned up when the plugin is disabled.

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
    dashboard.ts
    dashboard.css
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

The actual Vencord runtime plugin is in `vencord-plugin/system32`. The older `src/` engine foundation is kept separate and is not imported by the Vencord userplugin.

## Compatibility

Vencord's internal APIs and Discord's generated CSS class names can change. Rebuild against the current Vencord source if an update breaks the plugin. This is a private custom build, not an official Vencord release.

## Credits

- Base theme inspiration: [System24](https://github.com/refact0r/system24)
- Plugin host: [Vencord](https://vencord.dev/)
- Original System32 theme customization: Rayyan

## License

No license has been specified. Ask the author before reusing or redistributing this customization.
