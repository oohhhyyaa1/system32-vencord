# Architecture

The runtime plugin lives in `vencord-plugin/system32`. Its lifecycle is owned by Vencord.

- `index.ts` enables managed styles and starts or stops the dashboard.
- `dashboard.ts` owns the overlay, shortcut and clock lifecycle.
- `features.ts` owns gallery, calendar, settings, commands, local media, shortcuts and widget interactions.
- `gallery.ts` filters and sorts artwork without changing stored preferences.
- `storage.ts` validates media, manages IndexedDB transactions and generates upload thumbnails. Original images remain available when thumbnail generation fails.
- `layout.ts` validates and applies saved layouts. `personal.ts` stores notes, notices and reminder history.
- `discord-background.ts` manages wallpaper object URLs and scoped Discord styling.
- `motion.ts` renders the transparent Three.js layer and disposes WebGL resources on close.
- `layout.css` and `features.css` define the responsive interface. `art.css` and `fonts.css` embed local assets.

Preferences use local storage. Uploaded media is stored in IndexedDB. Music playback can continue while the dashboard is closed and is stopped on plugin shutdown.

The separate `src/` foundation is not imported by the runtime plugin.

REZE hides scrollbar visuals inside its own dashboard. Dialog bodies and smaller-screen grids remain scrollable. Discord's native scroll containers are unaffected. The preview test uses a standalone Chromium page with a settings stub, so it cannot verify Discord's live DOM or native integration.
