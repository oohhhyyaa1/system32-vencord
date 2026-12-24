# REZE 1.1 development notes

The existing dashboard remains the runtime. Gallery browsing now includes search, favorites, uploads, recent artwork, daily selection and name sorting. New uploads retain the original and attempt to store a WebP preview. Existing uploads continue to work without previews.

The audio controls distinguish repeat off, track and playlist. The library supports search and sorting. City rotation supports additional selected images, and previous and next navigate in opposite directions. Quick access shows all configured shortcuts.

Settings include an audio category and category resets. Resetting preferences preserves media, events, shortcuts, favorites, daily selection and saved layouts.

## Verification

Use the commands in [Local installation](LOCAL-INSTALL.md) with an installed Vencord checkout. The browser test checks ten viewport sizes, panel overlap, clipped controls, scoped scrollbar styling, wheel and keyboard scrolling, and emulated touch scrolling. It also exercises representative calendar, gallery, audio, settings, notes and layout interactions.

The standalone test uses a Discord settings stub. Live Discord injection, native touch hardware, every possible custom layout and every media format require separate testing. Artwork redistribution rights remain unverified as described in the artwork documentation.
