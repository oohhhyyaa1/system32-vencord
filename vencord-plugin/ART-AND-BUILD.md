# REZE interface — artwork and build

Source images live in `art/web`. Optimized WebP files live in `art/optimized`. The generated CSS embeds WebP images and small WebP thumbnails for offline use.

To regenerate after editing the sources or `art-manifest.json`, run `generate-art.ps1` on Windows. This requires Node.js 22 or later and Chrome or Edge. Set `REZE_BROWSER` to the browser executable if it is installed elsewhere. The script uses the browser's WebP encoder and needs no additional npm packages. Original files are preserved. Edit `art-style.css` for the CSS appended after the generated image variables.

## Artwork sources

- [Discord wallpaper](https://backiee.com/static/wallpapers/3840x2160/460230.jpg) — original URL from the local theme CSS.
- [Crimson district](https://backiee.com/wallpaper/anime-girl-with-black-hair-against-red-background/320739) — Backiee.
- [Red eyes](https://commons.wikimedia.org/wiki/File:Anime_girl_with_red_eyes.png) — Лоття, CC0.
- [Black hair](https://commons.wikimedia.org/wiki/File:Black_long_haired_anime_girl_portrait.jpg) — Artbreeder, CC0.

- [Crimson portrait](https://wallhaven.cc/w/jx566m)
- [Reze](https://wallhaven.cc/w/p92d9m)
- [Night portrait](https://wallhaven.cc/w/5gd977)
- [Eye close-up](https://wallhaven.cc/w/o556j5)
- [Manga eye close-up](https://wallhaven.cc/w/xez8p3)
- [Red horizon](https://wallhaven.cc/w/3lk7o3)
- [Neon district](https://wallhaven.cc/w/728lye)
- [Night streets](https://wallhaven.cc/w/3z7xo3)
- [Album artwork](https://wallhaven.cc/w/qzdogr)

Individual Wallhaven image redistribution rights have not been verified. Replace artwork with licensed images before distributing a build.

The user-supplied images `user-art-01.png` through `user-art-14.png` are retained as originals. Their redistribution permissions have not been verified. The generated stylesheet embeds resized WebP copies for offline use.

Space Grotesk, Inter and JetBrains Mono are embedded from Google Fonts. See the [Space Grotesk](https://github.com/google/fonts/tree/main/ofl/spacegrotesk), [Inter](https://github.com/google/fonts/tree/main/ofl/inter) and [JetBrains Mono](https://github.com/google/fonts/tree/main/ofl/jetbrainsmono) license files.

The plugin imports `three`. Use `three@0.188.0` and `@types/three@0.188.0` in the Vencord checkout, copy `system32` to `src/userplugins`, and build. WebGL has a static fallback.

To check the active plugin against an installed Vencord checkout, set `VENCORD_SOURCE` to its root and run `npm run typecheck:plugin` from the repository root. The script copies the plugin into a temporary directory in the checkout, runs its TypeScript configuration, then removes the temporary copy. Run `npm run test:preview` with the same variable for the browser smoke tests. Set `REZE_BROWSER` to a Chromium executable if Chrome or Edge is not in the standard Windows location.

Preferences use local storage. Uploaded artwork and audio are stored in IndexedDB in the Discord renderer. Music continues when the dashboard closes and stops when the plugin is disabled.
