# Architecture

The runtime plugin lives in `vencord-plugin/system32`. Its lifecycle is owned by Vencord.

- `index.ts` enables managed styles and starts or stops the dashboard.
- `dashboard.ts` owns the overlay, shortcut and clock lifecycle.
- `features.ts` owns gallery, calendar, settings, commands, local media, shortcuts and widget interactions.
- `motion.ts` renders the transparent Three.js layer and disposes WebGL resources on close.
- `layout.css` and `features.css` define the responsive interface. `art.css` and `fonts.css` embed local assets.

Preferences use local storage. Uploaded media is stored in IndexedDB. Music playback can continue while the dashboard is closed and is stopped on plugin shutdown.

The separate `src/` foundation is not imported by the runtime plugin.
