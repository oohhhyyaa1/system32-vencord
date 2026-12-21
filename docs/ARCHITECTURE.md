# System32 Ultimate architecture

## Goals

- Preserve the original System24-based CSS theme.
- Provide a private, locally buildable Vencord userplugin.
- Keep Discord's React-owned DOM intact. The dashboard is a separate overlay and never replaces Discord's React tree.
- Support reduced motion, hidden-tab suspension, bounded rendering cost, and deterministic cleanup.

## Runtime plugin

The actual Vencord runtime plugin lives in `vencord-plugin/system32/`:

1. `index.ts` registers the plugin through Vencord's `definePlugin` API.
2. `style.css` and `dashboard.css` are imported as managed Vencord stylesheets and enabled/disabled with the plugin lifecycle.
3. `dashboard.ts` creates the REZE launch overlay, live clock/calendar, click-to-enter action, and double-space toggle. It removes DOM nodes, listeners, and intervals on plugin stop.
4. `motion.ts` creates a lightweight Canvas 2D particle field with pointer parallax. It uses browser APIs only and adds no third-party runtime dependency.
5. The plugin's `start()` and `stop()` methods own stylesheet, dashboard, and animation lifecycle.

## Dashboard behavior

- The dashboard opens automatically when the plugin starts with Discord.
- Selecting the lower-right **ENTER DISCORD** panel reveals the normal Discord view underneath.
- Double-tapping Space toggles the dashboard. The shortcut is ignored in inputs, textareas, select controls, and content-editable fields.
- The dashboard is a standalone DOM overlay, leaving Discord's React-owned content intact.

## Installer

The root `install.bat` checks Git, Node.js, and pnpm/Corepack, copies the plugin into Vencord's `src/userplugins/system32`, builds Vencord, and can optionally launch the injector. It does not silently update an existing Vencord checkout or choose an installation on the user's behalf.

## Performance and safety

- The dashboard uses CSS animations and a bounded Canvas 2D particle count.
- Rendering pauses while the document is hidden.
- Reduced-motion users receive static visuals.
- Decorative canvases have `pointer-events: none` and `aria-hidden`.
- Plugin stop removes listeners, observers, animation frames, intervals, and overlay DOM.

## Compatibility boundary

Vencord's internal APIs and Discord's generated CSS class names can change. Rebuild against the Vencord source version being used. Custom plugins and custom Vencord builds are unsupported by Vencord maintainers.
