# System32 Ultimate architecture

## Goals

- Preserve the existing System24-based theme and its Vencord/Equicord CSS installation path.
- Add an isolated, lifecycle-managed motion layer using Three.js and Anime.js.
- Keep Discord's React-owned DOM intact. The motion layer is decorative and must not intercept input.
- Support reduced motion, hidden-tab suspension, bounded pixel ratio, and deterministic cleanup.

## Layers

1. **Theme layer**: `system32-vencord.theme.css` remains the installation entry point for CSS customization.
2. **Token layer**: `src/motion/tokens.css` centralizes System32 colors, glass surfaces, glow, and timing values.
3. **Motion engine**: `src/motion/engine.ts` owns a single transparent Three.js canvas, particle geometry, pointer parallax, resize handling, and rendering lifecycle. Anime.js handles the canvas entrance transition.
4. **Host adapter**: `src/plugin/lifecycle.ts` exposes idempotent start/stop functions. A Vencord/Equicord plugin entry point must call these from its plugin lifecycle.

## Important integration boundary

A CSS theme cannot execute JavaScript. Vencord plugins are built into the Vencord source build and are not activated merely by placing a TypeScript file beside a theme. This repository currently contains only a CSS theme, so the host-specific plugin registration/build integration is a separate step that must target the exact Vencord or Equicord version in use.

Do not advertise the motion engine as installable until that adapter is registered, bundled, and tested in the target client. The current adapter is the reusable runtime boundary, not a finished Vencord plugin manifest.

## Performance and safety

- Transparent canvas uses low-power WebGL and a capped device pixel ratio.
- Particle count and frame rate are configurable.
- Rendering pauses while the document is hidden.
- Reduced-motion users receive a static low-motion state.
- The canvas has `pointer-events: none` and `aria-hidden`.
- `stop()` removes listeners, observers, animation frames, geometry, materials, renderer, and canvas.

## Planned modules

- Discord surface and typography refinements in the existing theme.
- Navigation, chat, profile, member list, and modal interaction presets.
- Optional interaction hooks for route changes and message events, implemented only through supported Vencord APIs.
- Settings for intensity, particle density, glow, and performance mode.
