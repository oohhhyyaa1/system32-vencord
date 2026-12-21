# System32 Ultimate architecture

## Goals

- Preserve the original System24-based CSS theme.
- Provide a private, locally buildable Vencord userplugin.
- Keep Discord's React-owned DOM intact. Decorative effects must not intercept input.
- Support reduced motion, hidden-tab suspension, bounded rendering cost, and deterministic cleanup.

## Runtime plugin

The actual Vencord plugin lives in `vencord-plugin/system32/`:

1. `index.ts` registers the plugin through Vencord's `definePlugin` API.
2. `style.css` is imported as a managed Vencord stylesheet and enabled/disabled with the plugin lifecycle.
3. `motion.ts` creates a lightweight Canvas 2D particle field with pointer parallax. It uses browser APIs only and adds no third-party runtime dependency.
4. The plugin's `start()` and `stop()` methods own stylesheet and animation lifecycle.

The plugin is installed as a private userplugin under Vencord's `src/userplugins/system32` directory. It does not need official repository integration.

## Installer

The root `install.bat`:

- Checks Git, Node.js, and pnpm/Corepack.
- Clones Vencord if the selected source directory does not exist.
- Copies the plugin folder into `src/userplugins/system32`.
- Installs Vencord dependencies and runs its build.
- Optionally starts `pnpm inject` so the user can choose the Discord installation to patch.

It does not silently update an existing Vencord checkout, terminate Discord, or select an installation on the user's behalf.

## Standalone motion research

The `src/motion` and `src/plugin` folders preserve the earlier Three.js/Anime.js prototype and framework-neutral lifecycle adapter. They are not imported by the production Vencord userplugin. This separation keeps the installable plugin compatible with Vencord's own dependency graph.

## Performance and safety

- Canvas uses a bounded particle count and a capped pixel ratio is not needed for Canvas 2D.
- Rendering pauses while the document is hidden.
- Reduced-motion users receive a static particle field, and the canvas is hidden by the stylesheet.
- The canvas has `pointer-events: none` and `aria-hidden`.
- `stopMotion()` removes listeners, observers, animation frames, and the canvas.

## Compatibility boundary

Vencord's internal APIs and Discord's generated CSS class names can change. The plugin should be rebuilt against the Vencord source version being used. The installer reports build failures rather than claiming a successful install. Custom plugins and custom Vencord builds are unsupported by Vencord maintainers.
