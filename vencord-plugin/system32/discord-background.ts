import { media } from "./storage";

const key = "reze.interface.preferences.v1";
const builtIn = new Set(["portrait", "reze", "log", "eye", "eye-alt", "main", "city", "city-alt", "discord-wallpaper", "crimson-district", "red-eyes", "black-hair"]);
for (let i = 1; i <= 14; i++) builtIn.add("user-art-" + String(i).padStart(2, "0"));
let objectUrl = "";
let revision = 0;
export function stopDiscordBackground() {
    revision++;
    document.documentElement.classList.remove("reze-discord-background");
    for (const property of ["--reze-discord-image", "--reze-discord-dim", "--reze-discord-position"])
        document.documentElement.style.removeProperty(property);
    if (objectUrl) URL.revokeObjectURL(objectUrl);
    objectUrl = "";
}
export async function updateDiscordBackground(preview?: { discordBackground: string; discordDim: number; discordPosition: string }) {
    const request = ++revision;
    let prefs: { discordBackground?: string; discordDim?: number; discordPosition?: string };
    try { prefs = preview || JSON.parse(localStorage.getItem(key) || "{}") || {}; } catch { return; }
    const id = prefs.discordBackground || "";
    if (!id) { stopDiscordBackground(); return; }
    let image = "";
    let nextUrl = "";
    if (builtIn.has(id)) image = "var(--art-" + id + ")";
    else {
        try {
            const blob = await media<Blob>(id);
            if (!blob || request !== revision) return;
            nextUrl = URL.createObjectURL(blob);
            image = 'url("' + nextUrl + '")';
        } catch { return; }
    }
    if (request !== revision) { if (nextUrl) URL.revokeObjectURL(nextUrl); return; }
    const html = document.documentElement;
    html.style.setProperty("--reze-discord-image", image);
    html.style.setProperty("--reze-discord-dim", String(Math.max(0, Math.min(95, Number(prefs.discordDim) || 0)) / 100));
    html.style.setProperty("--reze-discord-position", ["center", "top", "bottom", "left", "right"].includes(prefs.discordPosition || "") ? prefs.discordPosition! : "center");
    html.classList.add("reze-discord-background");
    if (objectUrl) URL.revokeObjectURL(objectUrl);
    objectUrl = nextUrl;
}
