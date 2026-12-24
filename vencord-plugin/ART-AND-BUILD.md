# REZE interface — artwork and build

Source images live in `art/web`. Run `generate-art.ps1` on Windows after replacing them. The generated CSS embeds optimized copies for offline use.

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

Space Grotesk, Inter and JetBrains Mono are embedded from Google Fonts. See the [Space Grotesk](https://github.com/google/fonts/tree/main/ofl/spacegrotesk), [Inter](https://github.com/google/fonts/tree/main/ofl/inter) and [JetBrains Mono](https://github.com/google/fonts/tree/main/ofl/jetbrainsmono) license files.

The plugin imports `three`. In the Vencord source checkout, install `three` and `@types/three` with pnpm, copy `system32` to `src/userplugins`, and build. WebGL has a static fallback.

Preferences use local storage. Uploaded artwork and audio are stored in IndexedDB in the Discord renderer. Music continues when the dashboard closes and stops when the plugin is disabled.
