import { startMotion, stopMotion } from "./motion";
import { SettingsRouter } from "@webpack/common";
import { applyLayout, LayoutItem, presetItems, presets, SavedLayout, validateItems, widgets } from "./layout";
import { addNotice, checkReminders, personal, rememberCommand, savePersonal } from "./personal";
import { imageThumbnail, media, readPreferences, validateMedia } from "./storage";
import { updateDiscordBackground } from "./discord-background";
import { fuzzyScore } from "./search";
import { galleryItems } from "./gallery";

type Art = { id: string; name: string; title: string; url: string; uploaded?: boolean };
type EventItem = { id: string; date: string; time: string; title: string; description: string; important: boolean };
type Shortcut = { id: string; name: string; url: string };
type Track = { id: string; name: string; artist: string };
type Playlist = { id: string; name: string; tracks: string[] };
type Preferences = {
    accent: string; intensity: number; transparency: number; border: number; glow: boolean;
    font: string; animations: boolean; boot: boolean; slideshow: boolean; interval: number;
    favorite: string[]; recentArt: string[]; artwork: string; daily: string; dailyDay: string; layout: string; position: string; fit: string; uploads: Art[];
    city: number; cityRotate: boolean; cityArt: string; cityAlt: string; cityExtras: string[]; destination: string; discordUrl: string; mainTitle: string; subtitle: string; mainArt: string;
    zones: string[]; shortcuts: Shortcut[]; events: EventItem[]; tracks: Track[]; playlists: Playlist[];
    playlist: string; volume: number; muted: boolean; shuffle: boolean; repeat: boolean; repeatMode: string;
    layoutItems: LayoutItem[]; savedLayouts: SavedLayout[]; motion: string; density: string; fontSize: number; scanlines: number;
    discordBackground: string; discordDim: number; discordPosition: string;
    dashboardBackground: string; dashboardDim: number;
    hour12: boolean;
    eyeArt: string; eyeAlt: string; eventReminders: boolean;
};

const builtIn: Art[] = [
    { id: "user-art-11", name: "Crimson grove", title: "Red night portrait", url: "var(--art-user-art-11)" },
    { id: "user-art-12", name: "Amber braid", title: "Anime portrait", url: "var(--art-user-art-12)" },
    { id: "user-art-13", name: "Horned sketch", title: "Anime illustration", url: "var(--art-user-art-13)" },
    { id: "user-art-14", name: "Crimson armor", title: "Cyberpunk portrait", url: "var(--art-user-art-14)" },
    { id: "user-art-01", name: "Crimson braid", title: "Gallery artwork", url: "var(--art-user-art-01)" },
    { id: "user-art-02", name: "Ember shadows", title: "Gallery artwork", url: "var(--art-user-art-02)" },
    { id: "user-art-03", name: "Power pop", title: "Gallery artwork", url: "var(--art-user-art-03)" },
    { id: "user-art-04", name: "Neon sentinel", title: "Gallery artwork", url: "var(--art-user-art-04)" },
    { id: "user-art-05", name: "Scarlet petals", title: "Gallery artwork", url: "var(--art-user-art-05)" },
    { id: "user-art-06", name: "Crimson rings", title: "Gallery artwork", url: "var(--art-user-art-06)" },
    { id: "user-art-07", name: "Power portrait", title: "Gallery artwork", url: "var(--art-user-art-07)" },
    { id: "user-art-08", name: "Night blossoms", title: "Gallery artwork", url: "var(--art-user-art-08)" },
    { id: "user-art-09", name: "Amber gaze", title: "Gallery artwork", url: "var(--art-user-art-09)" },
    { id: "user-art-10", name: "Neon district", title: "Gallery artwork", url: "var(--art-user-art-10)" },
    { id: "discord-wallpaper", name: "Discord wallpaper", title: "Crimson visor · 4K", url: "var(--art-discord-wallpaper)" },
    { id: "crimson-district", name: "Crimson district", title: "Black hair · red backdrop", url: "var(--art-crimson-district)" },
    { id: "red-eyes", name: "Red eyes", title: "Anime portrait", url: "var(--art-red-eyes)" },
    { id: "black-hair", name: "Black hair", title: "Anime portrait", url: "var(--art-black-hair)" },
    { id: "portrait", name: "Crimson portrait", title: "Anime illustration", url: "var(--art-portrait)" },
    { id: "reze", name: "Reze", title: "Chainsaw Man", url: "var(--art-reze)" },
    { id: "log", name: "Night portrait", title: "Anime illustration", url: "var(--art-log)" },
    { id: "eye", name: "Crimson gaze", title: "Anime illustration", url: "var(--art-eye)" },
    { id: "eye-alt", name: "Alternate gaze", title: "Anime illustration", url: "var(--art-eye-alt)" },
    { id: "main", name: "Red horizon", title: "Cyberpunk illustration", url: "var(--art-main)" }
    , { id: "city", name: "Neon district", title: "City scene", url: "var(--art-city)" }
    , { id: "city-alt", name: "Night streets", title: "City scene", url: "var(--art-city-alt)" }
];
const defaults: Preferences = {
    accent: "#f04462", intensity: 75, transparency: 90, border: 25, glow: true, font: "mono",
    animations: true, boot: true, slideshow: true, interval: 30, favorite: [], recentArt: [], artwork: "portrait",
    daily: "", dailyDay: "", layout: "cinematic", position: "center", fit: "cover", uploads: [], city: 0, cityRotate: true,
    cityArt: "city", cityAlt: "city-alt", cityExtras: [], destination: "", discordUrl: "", mainTitle: "ENTER DISCORD", subtitle: "RETURN TO YOUR MESSAGES AND SERVERS",
    mainArt: "main", zones: ["Asia/Tokyo", "America/New_York"],
    shortcuts: [{ id: "docs", name: "Vencord docs", url: "https://docs.vencord.dev/" }, { id: "github", name: "GitHub", url: "https://github.com/oohhhyyaa1/system32-vencord" }],
    events: [], tracks: [], playlists: [], playlist: "", volume: .7, muted: false, shuffle: false, repeat: false, repeatMode: "",
    layoutItems: presetItems("cinematic"), savedLayouts: [], motion: "full", density: "comfortable", fontSize: 13, scanlines: 25,
    discordBackground: "", discordDim: 65, discordPosition: "center", dashboardBackground: "", dashboardDim: 55, hour12: false,
    eyeArt: "eye", eyeAlt: "eye-alt", eventReminders: true
};
const key = "reze.interface.preferences.v1";
const cloneDefaults = (): Preferences => ({ ...JSON.parse(JSON.stringify(defaults)), repeatMode: "off" });
function load(): Preferences {
    const p = readPreferences(key, defaults);
    p.layoutItems = validateItems(p.layoutItems);
    p.savedLayouts = p.savedLayouts.filter(x => x && typeof x.name === "string" && Array.isArray(x.items)).slice(0, 20).map(x => ({ name: x.name.slice(0, 40), items: validateItems(x.items) }));
    const strings = (v: unknown[]) => v.filter((x): x is string => typeof x === "string");
    const validId = (id: unknown) => typeof id === "string" && /^[a-zA-Z0-9_-]{1,100}$/.test(id);
    if (!/^#[0-9a-f]{6}$/i.test(p.accent)) p.accent = defaults.accent;
    p.intensity = Math.max(25, Math.min(100, p.intensity));
    p.transparency = Math.max(40, Math.min(100, p.transparency));
    p.border = Math.max(5, Math.min(80, p.border));
    p.interval = Math.max(10, Math.min(300, p.interval));
    p.favorite = strings(p.favorite);
    p.recentArt = strings(p.recentArt).slice(0, 30);
    p.cityExtras = strings(p.cityExtras).slice(0, 20);
    p.zones = strings(p.zones).filter(z => { try { new Intl.DateTimeFormat("en", { timeZone: z }); return true; } catch { return false; } }).slice(0, 8);
    p.uploads = p.uploads.filter(a => a && validId(a.id) && typeof a.name === "string").map(a => ({ ...a, title: typeof a.title === "string" ? a.title : "Local artwork", url: "", uploaded: true }));
    p.events = p.events.filter(e => e && validId(e.id) && typeof e.title === "string" && typeof e.description === "string" && /^\d{4}-\d{2}-\d{2}$/.test(e.date) && /^\d{2}:\d{2}$/.test(e.time) && Number.isFinite(new Date(e.date + "T" + e.time).getTime()));
    p.tracks = p.tracks.filter(t => t && validId(t.id) && typeof t.name === "string" && typeof t.artist === "string");
    p.playlists = p.playlists.filter(t => t && validId(t.id) && typeof t.name === "string" && Array.isArray(t.tracks)).map(t => ({ ...t, tracks: strings(t.tracks) }));
    p.shortcuts = p.shortcuts.filter(s => s && validId(s.id) && typeof s.name === "string" && typeof s.url === "string" && safeUrl(s.url));
    p.volume = Math.max(0, Math.min(1, p.volume));
    if (!["off", "track", "playlist"].includes(p.repeatMode)) p.repeatMode = p.repeat ? "track" : "off";
    if (!presets.includes(p.layout as typeof presets[number])) p.layout = "cinematic";
    return p;
}
let prefs = load();
let root: HTMLElement | undefined;
let closeDashboard: (() => void) | undefined;
let dialog: HTMLDialogElement | undefined;
let keyListener: ((event: KeyboardEvent) => void) | undefined;
let audio: HTMLAudioElement | undefined;
let context: AudioContext | undefined;
let analyser: AnalyserNode | undefined;
let source: MediaElementAudioSourceNode | undefined;
let audioUrl = "";
let coverUrl = "";
let currentTrack = "";
const playedTracks = new Set<string>();
let audioFrame = 0;
let urls = new Map<string, string>();
const thumbnails = new Map<string, string>();
let lastSlide = Date.now();
let lastCity = Date.now();
let month = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
let selectedDate = "";
let calendarKey = "";
let bootTimer = 0;
let activeSettingsTab = "Appearance";
let selectedLayout = -1;
let logLines: { time: string; text: string }[] = [];
let generation = 0;
let playbackRequest = 0;
let noticeTimer = 0;
const uid = () => crypto.randomUUID();
const esc = (value: string) => value.replace(/[&<>"']/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch] || ch));
const dateKey = (d: Date) => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
const save = () => { try { localStorage.setItem(key, JSON.stringify(prefs)); } catch { notify("Preferences could not be saved."); } };
const q = <T extends HTMLElement = HTMLElement>(selector: string) => root?.querySelector<T>(selector) || null;
const allArt = () => builtIn.concat(prefs.uploads.map(a => ({ ...a, url: urls.has(a.id) ? 'url("' + urls.get(a.id) + '")' : "" })));
const artFor = (id: string) => allArt().find(a => a.id === id) || builtIn.find(a => a.id === "portrait")!;
function safeUrl(value: string) {
    try { const u = new URL(value); return ["https:", "http:"].includes(u.protocol) ? u.href : ""; } catch { return ""; }
}

function notify(message: string) {
    const status = q("[data-notice]");
    if (status) {
        clearTimeout(noticeTimer);
        status.textContent = message;
        status.classList.add("visible");
        noticeTimer = window.setTimeout(() => status.classList.remove("visible"), 3500);
    }
}
function reportError(message: string) {
    addNotice(message);
    notify(message);
    log(message);
    renderPersonal();
}
function log(message: string) {
    logLines.push({ time: new Date().toLocaleTimeString(), text: message });
    if (logLines.length > 80) logLines.shift();
    renderLog();
}
function renderLog() {
    const el = q(".reze-terminal");
    if (!el) return;
    el.innerHTML = logLines.map(line => '<p class="' + (/failed|unavailable|could not/i.test(line.text) ? "reze-log-error" : /warning/i.test(line.text) ? "reze-log-warning" : "") + '"><i>' + esc(line.time) + '</i> ' + esc(line.text) + '</p>').join("");
    el.scrollTop = el.scrollHeight;
}
function modal(title: string, content: string) {
    if (dialog) { dialog.close(); dialog.remove(); }
    if (!root) return null;
    dialog = document.createElement("dialog");
    dialog.className = "reze-dialog";
    dialog.innerHTML = '<div class="reze-dialog-head"><strong>' + esc(title) + '</strong><button type="button" data-action="close-modal" aria-label="Close dialog">×</button></div><div class="reze-dialog-body">' + content + '</div>';
    root.appendChild(dialog);
    const current = dialog;
    const wallpaper = Boolean(current.querySelector('[name="discordBackground"]'));
    const appearance = Boolean(current.querySelector('[name="accent"]'));
    current.addEventListener("close", () => {
        current.remove();
        if (dialog === current) dialog = undefined;
        if (wallpaper) void updateDiscordBackground();
        if (wallpaper || appearance) applyAppearance();
    }, { once: true });
    dialog.showModal();
    return dialog;
}
function closeModal() { dialog?.close(); }
function applyAppearance() {
    if (!root) return;
    const motionState = !prefs.animations || prefs.motion === "static" ? "off" : prefs.motion === "low" || prefs.motion === "reduced" ? "low" : "full";
    const motionChanged = root.dataset.motion !== motionState;
    root.dataset.motion = motionState;
    root.style.setProperty("--reze-accent", prefs.accent);
    root.style.setProperty("--reze-border-opacity", String(prefs.border / 100));
    root.style.setProperty("--reze-surface", String(prefs.transparency / 100));
    root.style.setProperty("--reze-brightness", String(prefs.intensity / 100));
    root.classList.toggle("reze-no-motion", !prefs.animations || prefs.motion === "static");
    root.classList.toggle("reze-reduced", prefs.motion === "reduced" || prefs.motion === "static");
    root.classList.toggle("reze-static", prefs.motion === "static");
    root.classList.toggle("reze-no-glow", !prefs.glow);
    root.classList.toggle("reze-ui-font", prefs.font === "inter");
    root.classList.toggle("reze-focus-layout", prefs.layout === "focus");
    root.classList.toggle("reze-compact", prefs.density === "compact");
    root.style.setProperty("--reze-font-size", Math.max(11, Math.min(18, prefs.fontSize)) + "px");
    root.style.setProperty("--reze-scanline", String(Math.max(0, Math.min(100, prefs.scanlines)) / 100));
    const eye = q(".reze-eye-art");
    if (eye) {
        eye.style.setProperty("--reze-eye-primary", (allArt().find(a => a.id === prefs.eyeArt) || builtIn.find(a => a.id === "eye")!).url);
        eye.style.setProperty("--reze-eye-alternate", (allArt().find(a => a.id === prefs.eyeAlt) || builtIn.find(a => a.id === "eye-alt")!).url);
    }
    applyDashboardWallpaper(prefs.dashboardBackground, prefs.dashboardDim);
    applyLayout(root, prefs.layout, prefs.layoutItems);
    if (motionChanged) { if (motionState !== "off") startMotion(root); else stopMotion(); }
    const hero = q(".reze-hero-art");
    const art = artFor(prefs.artwork);
    if (hero) {
        hero.style.backgroundImage = art.url;
        hero.style.backgroundPosition = prefs.position;
        hero.style.backgroundSize = prefs.fit;
    }
    const label = q("[data-art-name]");
    if (label) label.textContent = art.name;
    const daily = q("[data-daily]");
    if (daily) {
        const rotation = ["reze", "portrait", "log"];
        const day = dateKey(new Date());
        const item = artFor(prefs.dailyDay === day && prefs.daily ? prefs.daily : rotation[Math.floor(Date.now() / 86400000) % rotation.length]);
        daily.textContent = "DAILY FEATURE / " + item.name + " · " + item.title;
        daily.style.setProperty("--daily-art", item.url);
        daily.dataset.id = item.id;
    }
    const main = q(".reze-enter");
    if (main && prefs.mainArt !== "main") main.style.backgroundImage = "linear-gradient(0deg,#10070e,transparent 75%)," + artFor(prefs.mainArt).url;
    else if (main) main.style.removeProperty("background-image");
    const title = q(".reze-enter-title");
    const sub = q(".reze-enter-sub");
    if (title) title.textContent = prefs.mainTitle;
    if (sub) sub.textContent = prefs.subtitle;
    renderShortcuts();
}
function applyDashboardWallpaper(id: string, dim: number) {
    if (!root) return;
    const art = id ? allArt().find(a => a.id === id) : undefined;
    if (art?.url) {
        root.style.backgroundImage = "linear-gradient(rgba(7, 5, 9, " + Math.max(0, Math.min(95, dim)) / 100 + "), rgba(7, 5, 9, " + Math.max(0, Math.min(95, dim)) / 100 + ")), " + art.url;
        root.style.backgroundSize = "cover";
        root.style.backgroundPosition = "center";
    } else {
        root.style.removeProperty("background-image");
        root.style.removeProperty("background-size");
        root.style.removeProperty("background-position");
    }
}
function changeArt(id: string) {
    if (!allArt().some(a => a.id === id && a.url)) return;
    const hero = q(".reze-hero-art");
    const previous = hero?.style.backgroundImage;
    prefs.artwork = id;
    prefs.recentArt = [id, ...prefs.recentArt.filter(x => x !== id)].slice(0, 30);
    lastSlide = Date.now(); save(); applyAppearance();
    if (hero && previous && prefs.animations && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
        const fade = document.createElement("div");
        fade.className = "reze-art-fade";
        fade.style.backgroundImage = previous; fade.style.backgroundSize = prefs.fit; fade.style.backgroundPosition = prefs.position;
        hero.prepend(fade);
        fade.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 450 }).finished.then(() => fade.remove()).catch(() => fade.remove());
    }
}
function stepArt(delta: number) {
    const list = allArt().filter(a => a.url && a.title !== "City scene");
    const index = list.findIndex(a => a.id === prefs.artwork);
    changeArt(list[(Math.max(0, index) + delta + list.length) % list.length].id);
}
function renderCalendar() {
    const grid = q("[data-calendar]");
    if (!grid) return;
    const k = month.getFullYear() + "-" + month.getMonth() + dateKey(new Date()) + JSON.stringify(prefs.events);
    if (calendarKey === k) return;
    calendarKey = k;
    const year = month.getFullYear(), m = month.getMonth();
    const first = new Date(year, m, 1).getDay(), count = new Date(year, m + 1, 0).getDate();
    const name = q("[data-calendar-month]");
    if (name) name.textContent = month.toLocaleDateString(undefined, { month: "long", year: "numeric" }).toUpperCase();
    let html = ["SU", "MO", "TU", "WE", "TH", "FR", "SA"].map(d => '<span class="reze-day-label">' + d + '</span>').join("");
    html += '<span></span>'.repeat(first);
    for (let d = 1; d <= count; d++) {
        const date = dateKey(new Date(year, m, d));
        const events = prefs.events.filter(e => e.date === date);
        html += '<button type="button" class="reze-day ' + (date === dateKey(new Date()) ? "is-today " : "") + (events.length ? "has-event " : "") + (events.some(e => e.important) ? "is-important" : "") + '" data-action="day" data-date="' + date + '" aria-label="' + date + (events.length ? ", " + events.length + " events" : "") + '">' + String(d).padStart(2, "0") + '</button>';
    }
    grid.innerHTML = html;
    const next = prefs.events.filter(e => e.date >= dateKey(new Date())).sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time))[0];
    const upcoming = q("[data-upcoming]");
    if (upcoming) {
        upcoming.textContent = next ? next.title + " · " + next.date : "Add an event";
        upcoming.dataset.action = "day"; upcoming.dataset.date = next?.date || dateKey(new Date());
    }
}
function eventDay(date: string) {
    selectedDate = date;
    const events = prefs.events.filter(e => e.date === date);
    modal("Calendar · " + date, '<div class="reze-stack">' + (events.map(e =>
        '<div class="reze-list-row"><span>' + esc(e.time + " " + e.title) + '</span><button data-action="edit-event" data-id="' + e.id + '">Edit</button><button data-action="delete-event" data-id="' + e.id + '">Delete</button></div>'
    ).join("") || "<p>No events for this day.</p>") + '<button data-action="new-event">Add event</button></div>');
}
function eventForm(id?: string) {
    const e = prefs.events.find(item => item.id === id);
    modal(e ? "Edit event" : "New event", '<form data-form="event" class="reze-form"><input type="hidden" name="id" value="' + (e?.id || "") + '">' +
        '<label>Title<input name="title" required maxlength="100" value="' + esc(e?.title || "") + '"></label>' +
        '<label>Date<input name="date" type="date" required value="' + (e?.date || selectedDate || dateKey(new Date())) + '"></label>' +
        '<label>Time<input name="time" type="time" required value="' + (e?.time || "09:00") + '"></label>' +
        '<label>Description<textarea name="description" maxlength="1000">' + esc(e?.description || "") + '</textarea></label>' +
        '<label class="reze-check"><input type="checkbox" name="important" ' + (e?.important ? "checked" : "") + '> Important</label><button>Save event</button></form>');
}
function renderShortcuts() {
    const grid = q(".reze-link-grid");
    if (!grid) return;
    grid.innerHTML = '<button data-action="enter"><b>01</b><span>Discord</span><small>Open chat</small></button>' +
        '<button data-action="settings"><b>02</b><span>Settings</span><small>REZE controls</small></button>' +
        prefs.shortcuts.map((s, i) => '<button data-action="shortcut" data-id="' + esc(s.id) + '"><b>' + String(i + 3).padStart(2, "0") + '</b><span>' + esc(s.name) + '</span><small>External ↗</small></button>').join("");
}
function shortcutsModal() {
    modal("Quick access", '<div class="reze-stack">' + prefs.shortcuts.map((s, i) =>
        '<div class="reze-list-row"><span>' + esc(s.name) + '</span><button data-action="move-link" data-id="' + s.id + '" ' + (!i ? "disabled" : "") + '>↑</button><button data-action="edit-link" data-id="' + s.id + '">Edit</button><button data-action="delete-link" data-id="' + s.id + '">Delete</button></div>'
    ).join("") + '<button data-action="new-link">Add shortcut</button></div>');
}
function linkForm(id?: string) {
    const s = prefs.shortcuts.find(item => item.id === id);
    modal(s ? "Edit shortcut" : "New shortcut", '<form data-form="link" class="reze-form"><input name="id" type="hidden" value="' + (s?.id || "") + '"><label>Name<input required name="name" maxlength="35" value="' + esc(s?.name || "") + '"></label><label>URL<input required type="url" name="url" value="' + esc(s?.url || "") + '" placeholder="https://"></label><button>Save shortcut</button></form>');
}
function renderZones(now: Date) {
    const el = q(".reze-world-clock");
    if (!el) return;
    const zones = ["local", "UTC", ...prefs.zones].slice(0, 4);
    const signature = zones.join("|");
    if (el.dataset.zones !== signature) {
        el.dataset.zones = signature;
        el.innerHTML = zones.map(zone => '<div><small>' + esc(zone === "local" ? "LOCAL" : zone.replace(/_/g, " ").toUpperCase()) + '</small><b data-zone="' + esc(zone) + '">--:--</b><span data-zone-date="' + esc(zone) + '"></span></div>').join("");
    }
    el.querySelectorAll<HTMLElement>("[data-zone]").forEach(node => {
        const zone = node.dataset.zone!;
        try {
            const options: Intl.DateTimeFormatOptions = { hour: "2-digit", minute: "2-digit", hour12: prefs.hour12 };
            if (zone !== "local") options.timeZone = zone;
            node.textContent = now.toLocaleTimeString(undefined, options);
            const dateNode = Array.from(el.querySelectorAll<HTMLElement>("[data-zone-date]")).find(n => n.dataset.zoneDate === zone);
            if (dateNode) dateNode.textContent = now.toLocaleDateString(undefined, { month: "short", day: "numeric", timeZone: options.timeZone });
        } catch { node.textContent = "N/A"; }
    });
}
const cities = () => Array.from(new Set([prefs.cityArt, prefs.cityAlt, ...prefs.cityExtras])).map(artFor);
function renderCity() {
    const list = cities();
    const city = list[((prefs.city % list.length) + list.length) % list.length];
    const el = q(".reze-city-art");
    if (el) { el.style.backgroundImage = city.url; el.setAttribute("aria-label", city.name); }
    const label = q("[data-city-name]");
    if (label) label.textContent = city.name;
}
let galleryFilter = "all";
let galleryQuery = "";
let gallerySort = "default";
function renderGallery() {
    const list = dialog?.querySelector<HTMLElement>("[data-gallery-list]");
    if (!list) return;
    const items = galleryItems(allArt(), {
        query: galleryQuery, filter: galleryFilter, sort: gallerySort,
        favorites: prefs.favorite, recent: prefs.recentArt, daily: prefs.daily
    });
    list.innerHTML = items.map(a =>
        '<div class="reze-list-row"><span class="reze-thumb" style="background-image:' + esc(thumbnails.has(a.id) ? 'url("' + thumbnails.get(a.id) + '")' : a.uploaded ? a.url : 'var(--art-thumb-' + a.id + ', ' + a.url + ')') + '"></span><span>' + esc(a.name) + ' <small>' + esc(a.title) + '</small></span><button data-action="select-art" data-id="' + a.id + '">Use</button><button data-action="daily" data-id="' + a.id + '">' + (prefs.daily === a.id && prefs.dailyDay === dateKey(new Date()) ? "Featured" : "Feature") + '</button><button data-action="favorite" data-id="' + a.id + '" aria-label="Toggle favorite">' + (prefs.favorite.includes(a.id) ? "★" : "☆") + '</button>' +
        (a.uploaded ? '<button data-action="delete-art" data-id="' + a.id + '">Delete</button>' : "") + '</div>'
    ).join("") || "<p>No matching artwork.</p>";
}
function galleryModal() {
    const d = modal("Artwork gallery", '<div class="reze-stack"><input class="reze-search" data-gallery-search placeholder="Search artwork" aria-label="Search artwork">' +
        '<div class="reze-gallery-filters"><select data-gallery-filter aria-label="Artwork category">' +
        [["all", "All artwork"], ["favorites", "Favorites"], ["uploaded", "Uploaded"], ["recent", "Recently used"], ["daily", "Character of the Day"]].map(([id, label]) => '<option value="' + id + '" ' + (galleryFilter === id ? "selected" : "") + '>' + label + '</option>').join("") +
        '</select><select data-gallery-sort aria-label="Sort artwork"><option value="default">Default order</option><option value="name" ' + (gallerySort === "name" ? "selected" : "") + '>Name</option></select></div>' +
        '<div data-gallery-list class="reze-stack"></div><label class="reze-file">Upload artwork<input type="file" data-upload="art" accept="image/png,image/jpeg,image/webp,image/gif"></label></div>');
    const search = d?.querySelector<HTMLInputElement>("[data-gallery-search]");
    if (search) search.value = galleryQuery;
    renderGallery();
}
async function uploadArt(file: File) {
    const id = uid();
    const uploadGeneration = generation;
    await media(id, file);
    try {
        const thumb = await imageThumbnail(file);
        if (thumb) {
            await media("thumb-" + id, thumb);
            if (generation === uploadGeneration && root) thumbnails.set(id, URL.createObjectURL(thumb));
        }
    } catch { /* Original artwork remains available if preview generation fails. */ }
    if (generation === uploadGeneration && root) urls.set(id, URL.createObjectURL(file));
    prefs.uploads.push({ id, name: file.name, title: "Local artwork", url: "", uploaded: true });
    save();
    if (generation === uploadGeneration && root) { changeArt(id); galleryModal(); log("Artwork added"); }
}
function settingsModal(tab = activeSettingsTab) {
    activeSettingsTab = tab;
    const tabs = ["Appearance", "Artwork", "Audio", "Discord wallpaper", "Behavior", "Destinations", "Time zones"];
    const nav = '<div class="reze-tabs">' + tabs.map(t => '<button data-action="settings-tab" data-id="' + t + '" class="' + (t === tab ? "active" : "") + '">' + t + '</button>').join("") + '</div>';
    let fields = "";
    const check = (name: string, label: string, value: boolean) => '<label class="reze-check"><input type="checkbox" name="' + name + '" ' + (value ? "checked" : "") + '> ' + label + '</label>';
    const range = (name: string, label: string, value: number, min: number, max: number) => '<label>' + label + '<input type="range" name="' + name + '" min="' + min + '" max="' + max + '" value="' + value + '"></label>';
    if (tab === "Audio") fields = range("volume", "Volume (%)", Math.round(prefs.volume * 100), 0, 100) +
        check("muted", "Mute audio", prefs.muted) + check("shuffle", "Shuffle tracks", prefs.shuffle) +
        '<label>Repeat<select name="repeatMode">' + ["off", "track", "playlist"].map(m => '<option ' + (prefs.repeatMode === m ? "selected" : "") + '>' + m + '</option>').join("") + '</select></label>' +
        '<button type="button" data-action="library">Open music library</button>';
    if (tab === "Appearance") fields = '<label>Accent<input name="accent" type="color" value="' + prefs.accent + '"></label>' +
        range("intensity", "Artwork brightness", prefs.intensity, 25, 100) + range("transparency", "Panel opacity", prefs.transparency, 40, 100) +
        range("border", "Border intensity", prefs.border, 5, 80) + check("glow", "Glow effects", prefs.glow) +
        '<label>Font<select name="font"><option value="mono">Terminal</option><option value="inter" ' + (prefs.font === "inter" ? "selected" : "") + '>Interface</option></select></label>' +
        range("fontSize", "Text size", prefs.fontSize, 11, 18) + range("scanlines", "Scanline intensity", prefs.scanlines, 0, 100) +
        '<label>Density<select name="density"><option value="comfortable">Comfortable</option><option value="compact" ' + (prefs.density === "compact" ? "selected" : "") + '>Compact</option></select></label>';
    if (tab === "Discord wallpaper") fields = '<p>Choose an offline gallery image for Discord. Some Discord surfaces and popovers remain opaque.</p>' +
        '<label>Wallpaper<select name="discordBackground"><option value="">Off</option>' + allArt().map(a => '<option value="' + esc(a.id) + '" ' + (a.id === prefs.discordBackground ? "selected" : "") + '>' + esc(a.name) + '</option>').join("") + '</select></label>' +
        range("discordDim", "Dark overlay", prefs.discordDim, 0, 95) +
        '<label>Position<select name="discordPosition">' + ["center", "top", "bottom", "left", "right"].map(p => '<option ' + (p === prefs.discordPosition ? "selected" : "") + '>' + p + '</option>').join("") + '</select></label>' +
        '<label>Dashboard wallpaper<select name="dashboardBackground"><option value="">Default</option>' + allArt().map(a => '<option value="' + esc(a.id) + '" ' + (a.id === prefs.dashboardBackground ? "selected" : "") + '>' + esc(a.name) + '</option>').join("") + '</select></label>' +
        range("dashboardDim", "Dashboard dark overlay", prefs.dashboardDim, 0, 95) +
        '<button type="button" data-action="gallery">Upload or manage images</button>';
    if (tab === "Artwork") fields = '<button type="button" data-action="gallery">Manage gallery and uploads</button>' +
        '<label>Character<select name="artwork">' + allArt().map(a => '<option value="' + a.id + '" ' + (a.id === prefs.artwork ? "selected" : "") + '>' + esc(a.name) + '</option>').join("") + '</select></label>' +
        '<label>Position<select name="position">' + ["center", "top", "bottom", "left", "right"].map(p => '<option ' + (p === prefs.position ? "selected" : "") + '>' + p + '</option>').join("") + '</select></label>' +
        '<label>Display<select name="fit"><option value="cover">Cover</option><option value="contain" ' + (prefs.fit === "contain" ? "selected" : "") + '>Contain</option></select></label>' +
        check("slideshow", "Rotate character artwork", prefs.slideshow) + range("interval", "Rotation interval (seconds)", prefs.interval, 10, 300) +
        ["eyeArt", "eyeAlt"].map(field => '<label>' + (field === "eyeArt" ? "Eye feed image" : "Alternate eye image") + '<select name="' + field + '">' +
            allArt().map(a => '<option value="' + esc(a.id) + '" ' + (a.id === prefs[field as "eyeArt" | "eyeAlt"] ? "selected" : "") + '>' + esc(a.name) + '</option>').join("") + '</select></label>').join("");
    if (tab === "Behavior") fields = check("animations", "Enable animations", prefs.animations) + check("boot", "Animate boot sequence", prefs.boot) +
        check("cityRotate", "Rotate city feed", prefs.cityRotate) +
        check("eventReminders", "Notify five minutes before events while REZE is open", prefs.eventReminders) +
        '<button type="button" data-action="layout">Customize dashboard layout</button>' +
        '<label>Motion mode<select name="motion">' + ["full", "reduced", "static", "low"].map(m => '<option ' + (prefs.motion === m ? "selected" : "") + '>' + m + '</option>').join("") + '</select></label>' +
        '<button type="button" data-action="reset">Reset preferences</button>';
    if (tab === "Destinations") fields = '<label>Mainframe title<input name="mainTitle" maxlength="40" value="' + esc(prefs.mainTitle) + '"></label>' +
        '<label>Subtitle<input name="subtitle" maxlength="80" value="' + esc(prefs.subtitle) + '"></label>' +
        '<label>Destination URL (empty opens Discord)<input name="destination" type="url" value="' + esc(prefs.destination) + '"></label>' +
        '<label>Mainframe artwork<select name="mainArt">' + allArt().map(a => '<option value="' + a.id + '" ' + (a.id === prefs.mainArt ? "selected" : "") + '>' + esc(a.name) + '</option>').join("") + '</select></label>' +
        '<label>Discord invite URL<input name="discordUrl" type="url" value="' + esc(prefs.discordUrl) + '"></label>' +
        ["cityArt", "cityAlt"].map(field => '<label>' + (field === "cityArt" ? "City feed image" : "Second city image") + '<select name="' + field + '">' + allArt().map(a => '<option value="' + a.id + '" ' + (a.id === prefs[field as "cityArt" | "cityAlt"] ? "selected" : "") + '>' + esc(a.name) + '</option>').join("") + '</select></label>').join("") +
        '<label>Additional city images<select name="cityExtras" multiple size="4">' + allArt().map(a => '<option value="' + esc(a.id) + '" ' + (prefs.cityExtras.includes(a.id) ? "selected" : "") + '>' + esc(a.name) + '</option>').join("") + '</select></label>' +
        '<button type="button" data-action="shortcuts">Manage shortcuts</button>';
    if (tab === "Time zones") fields = '<label>Additional IANA zones, one per line (up to two)<textarea name="zones">' + esc(prefs.zones.join("\n")) + '</textarea></label>' +
        check("hour12", "Use 12-hour time", prefs.hour12);
    modal("REZE configuration", nav + '<form data-form="settings" class="reze-form">' + fields + '<button type="button" data-action="reset-category">Reset this category</button><button>Save settings</button></form>');
}
function palette() {
    if (dialog?.querySelector("[data-command-search]")) {
        dialog.querySelector<HTMLInputElement>("[data-command-search]")?.focus();
        return;
    }
    type Command = { title: string; id: string; category: string };
    const commands: Command[] = [
        ["Open Discord", "enter"], ["Discord settings", "discord-settings"], ["REZE settings", "settings"],
        ["Character gallery", "gallery"], ["Favorite artwork", "gallery-favorites"], ["Next artwork", "next-art"], ["Previous artwork", "prev-art"],
        ["Toggle slideshow", "toggle-slide"], ["Toggle animations", "toggle-animation"], ["Toggle music mute", "mute"],
        ["Calendar events", "today"], ["Calendar agenda", "agenda"], ["New calendar event", "new-event"],
        ["Manage shortcuts", "shortcuts"], ["Music library", "library"], ["Play or pause", "play"],
        ["Dashboard layout", "layout"], ["Personal notes", "notes"], ["New note", "new-note"],
        ["Notification center", "notifications"]
    ].map(([title, id]) => ({ title, id, category: "Commands" }));
    widgets.forEach(([id, title]) => commands.push({ title, id: "panel:" + id, category: "Widgets" }));
    personal.notes.forEach(n => commands.push({ title: n.title || "Untitled note", id: "note:" + n.id, category: "Notes" }));
    prefs.events.forEach(e => commands.push({ title: e.title + " · " + e.date, id: "event:" + e.id, category: "Events" }));
    prefs.tracks.forEach(t => commands.push({ title: t.name + " · " + t.artist, id: "track:" + t.id, category: "Tracks" }));
    prefs.playlists.forEach(p => commands.push({ title: p.name, id: "playlist:" + p.id, category: "Playlists" }));
    allArt().forEach(a => commands.push({ title: a.name, id: "art:" + a.id, category: "Artwork" }));
    prefs.shortcuts.forEach(s => commands.push({ title: s.name, id: "link:" + s.id, category: "Shortcuts" }));
    const d = modal("Command palette · Ctrl K", '<input class="reze-search" data-command-search placeholder="Search commands, notes, media…" aria-label="Search dashboard"><div class="reze-command-list" role="listbox" aria-label="Search results"></div>');
    if (!d) return;
    const input = d.querySelector<HTMLInputElement>("[data-command-search]")!;
    const list = d.querySelector<HTMLElement>(".reze-command-list")!;
    let matches = commands, index = 0;
    const render = () => {
        list.innerHTML = matches.slice(0, 100).map((c, i) => '<button role="option" aria-selected="' + (i === index) + '" data-action="command" data-id="' + esc(c.id) + '" class="' + (i === index ? "active" : "") + '"><small>' + esc(c.category) + '</small> ' + esc(c.title) + '</button>').join("") || "<p>No results found.</p>";
        list.querySelector(".active")?.scrollIntoView({ block: "nearest" });
    };
    const search = () => {
        const query = input.value;
        matches = commands.map(c => ({ c, score: fuzzyScore(c.title + " " + c.category, query) }))
            .filter(x => x.score > 0)
            .sort((a, b) => b.score - a.score || recentRank(a.c.id) - recentRank(b.c.id))
            .map(x => x.c);
        index = 0; render();
    };
    const recentRank = (id: string) => { const i = personal.recent.indexOf(id); return i < 0 ? 1000 : i; };
    input.addEventListener("input", search);
    input.addEventListener("keydown", e => {
        if (e.key === "ArrowDown" || e.key === "ArrowUp") {
            e.preventDefault();
            index = (index + (e.key === "ArrowDown" ? 1 : -1) + Math.max(1, Math.min(100, matches.length))) % Math.max(1, Math.min(100, matches.length)); render();
        } else if (e.key === "Enter" && matches[index]) {
            e.preventDefault(); void action("command", matches[index].id);
        }
    });
    search(); input.focus();
}
function renderPlayer() {
    const panel = q(".reze-audio");
    if (!panel) return;
    const track = prefs.tracks.find(t => t.id === currentTrack);
    if (!panel.querySelector("[data-player-ready]")) {
        panel.innerHTML = '<div class="reze-panel-head" data-player-ready><span>02 / AUDIO</span><button data-action="library">Library</button></div>' +
            '<div class="reze-player"><div class="reze-album"></div><div class="reze-player-info"><b data-track-title></b><small data-track-artist></small><div class="reze-spectrum">' + '<i></i>'.repeat(24) + '</div></div></div>' +
            '<div class="reze-player-controls"><button data-action="prev-track" aria-label="Previous track">◀</button><button data-action="play" aria-label="Play or pause"></button><button data-action="next-track" aria-label="Next track">▶|</button><button data-action="mute" aria-label="Mute or unmute" data-mute></button><input aria-label="Volume" data-volume type="range" min="0" max="1" step=".01"></div>' +
            '<div class="reze-progress-row"><input aria-label="Track progress" data-seek type="range" min="0" max="100" value="0"><small data-play-time>0:00 / 0:00</small></div>' +
            '<div class="reze-player-options"><button data-action="shuffle" data-shuffle>Shuffle</button><button data-action="repeat" data-repeat>Repeat</button><button data-action="queue">Queue</button><button data-action="expand-player" data-expand>Expand</button></div>';
    }
    const title = panel.querySelector("[data-track-title]");
    const artist = panel.querySelector("[data-track-artist]");
    const play = panel.querySelector('[data-action="play"]');
    const mute = panel.querySelector("[data-mute]");
    if (title) title.textContent = track?.name || "No track selected";
    if (artist) artist.textContent = track?.artist || "Add local audio in Library";
    if (play) play.textContent = audio && !audio.paused ? "Ⅱ" : "▶";
    if (mute) mute.textContent = prefs.muted ? "Muted" : "Vol";
    const volume = panel.querySelector<HTMLInputElement>("[data-volume]");
    if (volume && document.activeElement !== volume) volume.value = String(prefs.volume);
    panel.querySelector("[data-shuffle]")?.setAttribute("aria-pressed", String(prefs.shuffle));
    const repeat = panel.querySelector<HTMLElement>("[data-repeat]");
    if (repeat) {
        repeat.setAttribute("aria-pressed", String(prefs.repeatMode !== "off"));
        repeat.textContent = "Repeat · " + prefs.repeatMode;
        repeat.setAttribute("aria-label", "Repeat mode: " + prefs.repeatMode);
    }
    const expanded = dialog?.querySelector("[data-expanded-track]");
    if (expanded) {
        expanded.textContent = track ? track.name + " · " + track.artist : "No track selected";
        const button = dialog?.querySelector('[data-action="play"]');
        if (button) button.textContent = audio && !audio.paused ? "Pause" : "Play";
        const cover = dialog?.querySelector<HTMLElement>(".reze-expanded-cover");
        if (cover) cover.style.backgroundImage = coverUrl ? 'url("' + coverUrl + '")' : "";
    }
    const cover = panel.querySelector<HTMLElement>(".reze-album");
    if (cover) cover.style.backgroundImage = coverUrl ? 'url("' + coverUrl + '")' : "";
    updatePlayer();
}
function timeFormat(seconds: number) {
    if (!Number.isFinite(seconds)) return "0:00";
    return Math.floor(seconds / 60) + ":" + String(Math.floor(seconds % 60)).padStart(2, "0");
}
function updatePlayer() {
    root?.querySelectorAll<HTMLInputElement>("[data-seek]").forEach(seek => {
        if (audio?.duration && document.activeElement !== seek) seek.value = String(audio.currentTime / audio.duration * 100);
    });
    root?.querySelectorAll<HTMLElement>("[data-play-time]").forEach(time => time.textContent = timeFormat(audio?.currentTime || 0) + " / " + timeFormat(audio?.duration || 0));
}
function trackList() {
    const playlist = prefs.playlists.find(p => p.id === prefs.playlist);
    return playlist ? playlist.tracks.filter(id => prefs.tracks.some(t => t.id === id)) : prefs.tracks.map(t => t.id);
}
async function playTrack(id?: string) {
    const request = ++playbackRequest;
    const list = trackList();
    const target = id || currentTrack || list[0];
    if (!target) { libraryModal(); return; }
    if (!audio) {
        audio = new Audio();
        audio.addEventListener("ended", () => {
            if (prefs.repeatMode === "track" && audio) { audio.currentTime = 0; void audio.play().catch(() => reportError("Playback could not resume.")); }
            else {
                const list = trackList();
                if (prefs.shuffle) {
                    const remaining = list.filter(id => !playedTracks.has(id));
                    if (remaining.length) {
                        void playTrack(remaining[Math.floor(Math.random() * remaining.length)]).catch(() => reportError("Playback could not advance."));
                        return;
                    }
                    if (prefs.repeatMode === "off") { renderPlayer(); return; }
                    playedTracks.clear();
                }
                if (prefs.repeatMode === "off" && list.at(-1) === currentTrack && !prefs.shuffle) { renderPlayer(); return; }
                void stepTrack(1).catch(() => reportError("Playback could not advance."));
            }
        });
        audio.addEventListener("timeupdate", updatePlayer);
        audio.addEventListener("play", () => { renderPlayer(); visualize(); });
        audio.addEventListener("pause", renderPlayer);
        audio.addEventListener("error", () => reportError("The selected audio file could not be played."));
        try {
            context = new AudioContext();
            analyser = context.createAnalyser(); analyser.fftSize = 128;
            source = context.createMediaElementSource(audio);
            source.connect(analyser); analyser.connect(context.destination);
        } catch { /* Audio playback can still work without analysis. */ }
    }
    if (target !== currentTrack) {
        const blob = await media<Blob>(target);
        const cover = await media<Blob>("cover-" + target).catch(() => undefined);
        if (request !== playbackRequest || !audio) return;
        if (!blob) { reportError("Audio file unavailable."); return; }
        if (audioUrl) URL.revokeObjectURL(audioUrl);
        audioUrl = URL.createObjectURL(blob); audio.src = audioUrl; currentTrack = target;
        if (coverUrl) URL.revokeObjectURL(coverUrl);
        coverUrl = "";
        if (cover) coverUrl = URL.createObjectURL(cover);
    }
    audio.volume = prefs.volume; audio.muted = prefs.muted;
    try {
        await context?.resume(); if (request !== playbackRequest || !audio) return;
        await audio.play(); playedTracks.add(target);
    } catch { if (request === playbackRequest) reportError("This audio file could not be played."); }
    renderPlayer();
}
async function stepTrack(direction: number) {
    const list = trackList();
    if (!list.length) { libraryModal(); return; }
    const index = list.indexOf(currentTrack);
    const alternatives = list.filter(id => id !== currentTrack);
    const next = prefs.shuffle && alternatives.length ? alternatives[Math.floor(Math.random() * alternatives.length)] :
        list[index < 0 ? (direction > 0 ? 0 : list.length - 1) : (index + direction + list.length) % list.length];
    await playTrack(next);
}
function visualize() {
    cancelAnimationFrame(audioFrame);
    if (!root || !audio || audio.paused || !analyser || !prefs.animations || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const bins = new Uint8Array(analyser.frequencyBinCount);
    const bars = Array.from(root.querySelectorAll<HTMLElement>(".reze-spectrum i"));
    const frame = () => {
        if (!audio || audio.paused || !analyser || document.hidden) return;
        analyser.getByteFrequencyData(bins);
        bars.forEach((bar, i) => bar.style.height = (3 + (bins[Math.floor(i * bins.length / bars.length)] || 0) / 255 * 22) + "px");
        audioFrame = requestAnimationFrame(frame);
    };
    audioFrame = requestAnimationFrame(frame);
}
function onVisibility() {
    cancelAnimationFrame(audioFrame);
    if (!document.hidden && audio && !audio.paused) visualize();
}
function libraryModal() {
    const d = modal("Local music library", '<div class="reze-stack"><label class="reze-file">Add audio files<input data-upload="audio" type="file" accept="audio/*" multiple></label><small data-storage-estimate>Checking renderer storage…</small>' +
        '<label>Playlist<select data-playlist><option value="">All tracks</option>' + prefs.playlists.map(p => '<option value="' + p.id + '" ' + (prefs.playlist === p.id ? "selected" : "") + '>' + esc(p.name) + '</option>').join("") + '</select></label>' +
        '<div class="reze-list-row"><button data-action="new-playlist">New playlist</button><button data-action="edit-playlist" ' + (!prefs.playlist ? "disabled" : "") + '>Edit playlist</button></div>' +
        '<label class="reze-check"><input data-toggle="shuffle" type="checkbox" ' + (prefs.shuffle ? "checked" : "") + '> Shuffle</label>' +
        '<label>Repeat<select data-repeat-mode>' + ["off", "track", "playlist"].map(mode => '<option ' + (prefs.repeatMode === mode ? "selected" : "") + '>' + mode + '</option>').join("") + '</select></label>' +
        '<input data-track-search class="reze-search" placeholder="Search tracks or artists" aria-label="Search tracks"><select data-track-sort aria-label="Sort tracks"><option value="name">Title</option><option value="artist">Artist</option></select>' +
        '<div data-track-list class="reze-stack">' + (prefs.tracks.map(t => '<div class="reze-list-row" data-track-row data-name="' + esc(t.name) + '" data-artist="' + esc(t.artist) + '"><span>' + esc(t.name) + ' · ' + esc(t.artist) + '</span><button data-action="play-track" data-id="' + t.id + '">Play</button><button data-action="edit-track" data-id="' + t.id + '">Edit</button><button data-action="delete-track" data-id="' + t.id + '">Delete</button></div>').join("") || '<p>No local tracks yet.</p>') + '</div></div>');
    const status = d?.querySelector("[data-storage-estimate]");
    if (navigator.storage?.estimate && status) {
        void navigator.storage.estimate().then(estimate => {
            status.textContent = "Renderer storage · " + Math.round((estimate.usage || 0) / 1048576) + " MB used";
        }).catch(() => { status.textContent = "Renderer storage estimate unavailable."; });
    } else if (status) status.textContent = "Renderer storage estimate unavailable.";
}
function queueModal() {
    const list = trackList();
    modal("Playback queue", '<div class="reze-stack">' + (list.map((id, i) => {
        const track = prefs.tracks.find(t => t.id === id);
        return track ? '<div class="reze-list-row"><span>' + (id === currentTrack ? "▶ " : (i + 1) + ". ") + esc(track.name) +
            '<small> · ' + esc(track.artist) + '</small></span><button data-action="play-track" data-id="' + esc(id) + '">Play</button></div>' : "";
    }).join("") || "<p>The selected playlist is empty.</p>") + '<button data-action="library">Manage library and playlists</button></div>');
}
function expandedPlayerModal() {
    const d = modal("Expanded player", '<div class="reze-stack"><div class="reze-expanded-cover"></div><strong data-expanded-track></strong>' +
        '<div class="reze-player-controls"><button data-action="prev-track">Previous</button><button data-action="play">Play</button><button data-action="next-track">Next</button><button data-action="mute">Mute</button></div>' +
        '<input data-seek type="range" min="0" max="100" aria-label="Track progress"><small data-play-time></small>' +
        '<label>Volume<input data-volume type="range" min="0" max="1" step=".01" value="' + prefs.volume + '"></label><button data-action="queue">Queue</button></div>');
    const cover = d?.querySelector<HTMLElement>(".reze-expanded-cover");
    if (cover && coverUrl) cover.style.backgroundImage = 'url("' + coverUrl + '")';
    renderPlayer();
}
function trackForm(id: string) {
    const track = prefs.tracks.find(t => t.id === id);
    if (!track) return;
    modal("Edit track", '<form data-form="track" class="reze-form"><input type="hidden" name="id" value="' + track.id + '"><label>Title<input required name="name" value="' + esc(track.name) + '"></label><label>Artist<input required name="artist" value="' + esc(track.artist) + '"></label><label>Cover artwork<input type="file" data-upload="cover" data-id="' + track.id + '" accept="image/png,image/jpeg,image/webp"></label><button>Save track</button></form>');
}
function playlistForm(edit: boolean) {
    const p = edit ? prefs.playlists.find(x => x.id === prefs.playlist) : undefined;
    modal(p ? "Edit playlist" : "New playlist", '<form data-form="playlist" class="reze-form"><input name="id" type="hidden" value="' + (p?.id || "") + '"><label>Name<input required name="name" value="' + esc(p?.name || "") + '"></label>' +
        prefs.tracks.map(t => '<label class="reze-check"><input type="checkbox" name="tracks" value="' + t.id + '" ' + (p?.tracks.includes(t.id) ? "checked" : "") + '> ' + esc(t.name) + '</label>').join("") +
        '<button>Save playlist</button>' + (p ? '<button type="button" data-action="delete-playlist">Delete playlist</button>' : "") + '</form>');
}
function layoutModal() {
    const items = prefs.layout === "custom" ? prefs.layoutItems : presetItems(prefs.layout);
    modal("Dashboard layout", '<div class="reze-stack"><label>Mode<select data-layout-mode>' +
        presets.map(p => '<option value="' + p + '" ' + (prefs.layout === p && selectedLayout < 0 ? "selected" : "") + '>' + p[0].toUpperCase() + p.slice(1) + '</option>').join("") +
        prefs.savedLayouts.map((p, i) => '<option value="saved:' + i + '" ' + (selectedLayout === i ? "selected" : "") + '>' + esc(p.name) + '</option>').join("") +
        '</select></label><p>Drag a row to reorder, or use the arrow buttons. Widths use a 12-column grid.</p><div class="reze-layout-editor">' +
        items.map((item, i) => '<div class="reze-list-row" draggable="true" data-widget-row="' + item.id + '"><label class="reze-check"><input type="checkbox" data-widget-visible ' + (item.visible ? "checked" : "") + '> ' + esc(widgets.find(w => w[0] === item.id)?.[1] || item.id) + '</label>' +
            '<select aria-label="Widget width" data-widget-width>' + [3, 4, 6, 8, 9, 12].map(n => '<option ' + (n === item.width ? "selected" : "") + '>' + n + '</option>').join("") + '</select>' +
            '<button data-action="widget-up" data-id="' + item.id + '" ' + (!i ? "disabled" : "") + ' aria-label="Move up">↑</button><button data-action="widget-down" data-id="' + item.id + '" ' + (i === items.length - 1 ? "disabled" : "") + ' aria-label="Move down">↓</button></div>').join("") +
        '</div><form data-form="layout-save" class="reze-form"><label>Save custom layout as<input name="name" required maxlength="40"></label><button>Save preset</button></form>' +
        (prefs.savedLayouts.length ? '<button data-action="delete-layout">Delete selected saved preset</button>' : "") + '</div>');
    const editor = dialog?.querySelector(".reze-layout-editor");
    let dragged = "";
    editor?.addEventListener("dragstart", event => {
        dragged = (event.target as HTMLElement).closest<HTMLElement>("[data-widget-row]")?.dataset.widgetRow || "";
    });
    editor?.addEventListener("dragover", event => event.preventDefault());
    editor?.addEventListener("drop", event => {
        event.preventDefault();
        const target = (event.target as HTMLElement).closest<HTMLElement>("[data-widget-row]")?.dataset.widgetRow;
        if (dragged && target) moveWidget(dragged, target);
        dragged = "";
    });
}
function customLayout() {
    if (prefs.layout !== "custom") prefs.layoutItems = presetItems(prefs.layout);
    selectedLayout = -1; prefs.layout = "custom"; save(); applyAppearance();
}
function moveWidget(id: string, target: string) {
    customLayout();
    const from = prefs.layoutItems.findIndex(x => x.id === id);
    const to = prefs.layoutItems.findIndex(x => x.id === target);
    if (from >= 0 && to >= 0) {
        const [item] = prefs.layoutItems.splice(from, 1);
        prefs.layoutItems.splice(to, 0, item);
        save(); applyAppearance(); layoutModal();
    }
}
function renderPersonal() {
    const notes = q("[data-note-preview]");
    const notices = q("[data-notice-preview]");
    const ordered = [...personal.notes].sort((a, b) => Number(b.pinned) - Number(a.pinned) || b.modified - a.modified);
    if (notes) notes.innerHTML = ordered.slice(0, 4).map(n => '<button data-action="edit-note" data-id="' + esc(n.id) + '">' + (n.pinned ? "★ " : "") + esc(n.title || "Untitled") + '</button>').join("") || "<p>No notes yet.</p>";
    if (notices) notices.innerHTML = personal.notices.slice(0, 4).map(n => '<button data-action="notifications">' + (n.read ? "" : "● ") + esc(n.text) + '</button>').join("") || "<p>No notifications.</p>";
}
function notesModal() {
    const items = [...personal.notes].sort((a, b) => Number(b.pinned) - Number(a.pinned) || b.modified - a.modified);
    modal("Personal notes", '<div class="reze-stack"><input data-note-search placeholder="Search notes" aria-label="Search notes">' +
        '<div data-note-list class="reze-stack">' + items.map(n => '<div class="reze-list-row" data-note-text="' + esc(n.title + " " + n.body) + '"><span>' + (n.pinned ? "★ " : "") + esc(n.title || "Untitled") + '<small> · ' + new Date(n.modified).toLocaleDateString() + '</small></span><button data-action="edit-note" data-id="' + esc(n.id) + '">Edit</button></div>').join("") +
        '</div><button data-action="new-note">New note</button></div>');
}
function noteForm(id?: string) {
    const n = personal.notes.find(x => x.id === id);
    const note = n || { id: crypto.randomUUID(), title: "", body: "", pinned: false, created: Date.now(), modified: Date.now() };
    if (!n) { personal.notes.push(note); savePersonal(); }
    modal("Edit note", '<div class="reze-form"><label>Title<input data-note-field="title" data-id="' + esc(note.id) + '" maxlength="100" value="' + esc(note.title) + '"></label>' +
        '<label>Note<textarea data-note-field="body" data-id="' + esc(note.id) + '" maxlength="20000" rows="9">' + esc(note.body) + '</textarea></label>' +
        '<small>Autosaved · Created ' + new Date(note.created).toLocaleString() + ' · Modified <span data-note-modified>' + new Date(note.modified).toLocaleString() + '</span></small>' +
        '<button data-action="pin-note" data-id="' + esc(note.id) + '">' + (note.pinned ? "Unpin" : "Pin") + '</button><button data-action="delete-note" data-id="' + esc(note.id) + '">Delete note</button><button data-action="notes">All notes</button></div>');
}
function notificationsModal() {
    modal("Notification center", '<div class="reze-stack">' + (personal.notices.map(n => '<div class="reze-list-row"><span>' + (n.read ? "" : "● ") + esc(n.text) + '<small> · ' + new Date(n.time).toLocaleString() + '</small></span><button data-action="dismiss-notice" data-id="' + esc(n.id) + '">Dismiss</button></div>').join("") || "<p>No notifications.</p>") +
        '<button data-action="read-notices">Mark all read</button><button data-action="clear-notices">Clear all</button></div>');
}
function agendaModal() {
    const events = [...prefs.events].sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
    modal("Calendar agenda", '<div class="reze-stack">' + (events.map(e => '<div class="reze-list-row"><span>' + esc(e.date + " " + e.time + " · " + e.title) + '<small> ' + esc(e.description || "") + '</small></span><button data-action="edit-event" data-id="' + esc(e.id) + '">Edit</button></div>').join("") || "<p>No events yet.</p>") + '<button data-action="new-event">Add event</button></div>');
}
async function action(name: string, id = "") {
    switch (name) {
        case "close-modal": closeModal(); break;
        case "enter": closeModal(); closeDashboard?.(); break;
        case "discord-settings": closeModal(); closeDashboard?.(); SettingsRouter.openUserSettings(); break;
        case "discord": {
            const url = safeUrl(prefs.discordUrl);
            if (url) window.open(url, "_blank", "noopener,noreferrer");
            closeModal(); closeDashboard?.(); break;
        }
        case "mainframe": {
            const url = safeUrl(prefs.destination);
            if (prefs.destination && !url) { notify("Invalid Mainframe destination. Update it in Settings."); break; }
            if (url) window.open(url, "_blank", "noopener,noreferrer");
            closeModal(); closeDashboard?.(); break;
        }
        case "command-home": palette(); break;
        case "settings": settingsModal(); break;
        case "settings-tab": settingsModal(id); break;
        case "layout": layoutModal(); break;
        case "widget-up": case "widget-down": {
            const items = prefs.layout === "custom" ? prefs.layoutItems : presetItems(prefs.layout);
            const i = items.findIndex(x => x.id === id);
            const next = items[i + (name === "widget-up" ? -1 : 1)];
            if (next) moveWidget(id, next.id);
            break;
        }
        case "delete-layout": {
            const value = dialog?.querySelector<HTMLSelectElement>("[data-layout-mode]")?.value || "";
            if (value.startsWith("saved:")) { prefs.savedLayouts.splice(Number(value.slice(6)), 1); selectedLayout = -1; save(); layoutModal(); }
            else notify("Select a saved preset to delete.");
            break;
        }
        case "notes": notesModal(); break;
        case "new-note": noteForm(); break;
        case "edit-note": noteForm(id); break;
        case "pin-note": {
            const note = personal.notes.find(n => n.id === id);
            if (note) { note.pinned = !note.pinned; note.modified = Date.now(); savePersonal(); renderPersonal(); noteForm(id); }
            break;
        }
        case "delete-note": personal.notes = personal.notes.filter(n => n.id !== id); savePersonal(); renderPersonal(); notesModal(); break;
        case "notifications": notificationsModal(); break;
        case "dismiss-notice": personal.notices = personal.notices.filter(n => n.id !== id); savePersonal(); renderPersonal(); notificationsModal(); break;
        case "read-notices": personal.notices.forEach(n => n.read = true); savePersonal(); renderPersonal(); notificationsModal(); break;
        case "clear-notices": personal.notices = []; savePersonal(); renderPersonal(); notificationsModal(); break;
        case "agenda": agendaModal(); break;
        case "gallery": galleryModal(); break;
        case "gallery-favorites": galleryFilter = "favorites"; galleryQuery = ""; galleryModal(); break;
        case "select-art": changeArt(id); closeModal(); break;
        case "daily-view": changeArt(id); break;
        case "daily": prefs.daily = id; prefs.dailyDay = dateKey(new Date()); save(); applyAppearance(); renderGallery(); break;
        case "next-art": stepArt(1); break;
        case "prev-art": stepArt(-1); break;
        case "favorite": prefs.favorite = prefs.favorite.includes(id) ? prefs.favorite.filter(x => x !== id) : prefs.favorite.concat(id); save(); renderGallery(); break;
        case "delete-art":
            modal("Delete uploaded artwork?", '<div class="reze-stack"><p>This removes the local image.</p><button data-action="confirm-delete-art" data-id="' + esc(id) + '">Confirm delete</button><button data-action="gallery">Cancel</button></div>');
            break;
        case "confirm-delete-art":
            await media(id, null); if (urls.has(id)) URL.revokeObjectURL(urls.get(id)!);
            if (thumbnails.has(id)) { URL.revokeObjectURL(thumbnails.get(id)!); thumbnails.delete(id); }
            await media("thumb-" + id, null).catch(() => undefined);
            urls.delete(id); prefs.uploads = prefs.uploads.filter(a => a.id !== id);
            if (prefs.artwork === id) prefs.artwork = "portrait";
            if (prefs.mainArt === id) prefs.mainArt = "main";
            if (prefs.discordBackground === id) prefs.discordBackground = "";
            if (prefs.dashboardBackground === id) prefs.dashboardBackground = "";
            if (prefs.cityArt === id) prefs.cityArt = "city";
            if (prefs.cityAlt === id) prefs.cityAlt = "city-alt";
            if (prefs.eyeArt === id) prefs.eyeArt = "eye";
            if (prefs.eyeAlt === id) prefs.eyeAlt = "eye-alt";
            prefs.favorite = prefs.favorite.filter(x => x !== id);
            prefs.recentArt = prefs.recentArt.filter(x => x !== id);
            prefs.cityExtras = prefs.cityExtras.filter(x => x !== id);
            if (prefs.daily === id) { prefs.daily = ""; prefs.dailyDay = ""; }
            save(); void updateDiscordBackground(); applyAppearance(); galleryModal(); break;
        case "toggle-slide": prefs.slideshow = !prefs.slideshow; save(); notify("Slideshow " + (prefs.slideshow ? "on" : "off")); break;
        case "toggle-animation": prefs.animations = !prefs.animations; save(); applyAppearance(); notify("Animations " + (prefs.animations ? "on" : "off")); break;
        case "day": eventDay(id); break;
        case "today": eventDay(dateKey(new Date())); break;
        case "month-prev": case "month-next":
            month = new Date(month.getFullYear(), month.getMonth() + (name === "month-next" ? 1 : -1), 1); calendarKey = ""; renderCalendar(); break;
        case "new-event": eventForm(); break;
        case "edit-event": eventForm(id); break;
        case "delete-event": prefs.events = prefs.events.filter(e => e.id !== id); save(); renderCalendar(); eventDay(selectedDate); break;
        case "shortcuts": shortcutsModal(); break;
        case "new-link": linkForm(); break;
        case "edit-link": linkForm(id); break;
        case "delete-link": prefs.shortcuts = prefs.shortcuts.filter(s => s.id !== id); save(); renderShortcuts(); shortcutsModal(); break;
        case "move-link": {
            const i = prefs.shortcuts.findIndex(s => s.id === id);
            if (i > 0) [prefs.shortcuts[i - 1], prefs.shortcuts[i]] = [prefs.shortcuts[i], prefs.shortcuts[i - 1]];
            save(); renderShortcuts(); shortcutsModal(); break;
        }
        case "shortcut": { const url = safeUrl(prefs.shortcuts.find(s => s.id === id)?.url || ""); if (url) window.open(url, "_blank", "noopener,noreferrer"); break; }
        case "city-next": prefs.city = (prefs.city + 1) % cities().length; lastCity = Date.now(); save(); renderCity(); break;
        case "city-prev": prefs.city = (prefs.city - 1 + cities().length) % cities().length; lastCity = Date.now(); save(); renderCity(); break;
        case "city-toggle": prefs.cityRotate = !prefs.cityRotate; save(); notify("City rotation " + (prefs.cityRotate ? "on" : "off")); break;
        case "clear-log": logLines = []; renderLog(); break;
        case "log-details": modal("Session log", '<div class="reze-stack">' + logLines.map(l => '<p>' + esc(l.time + " · " + l.text) + '</p>').join("") + '</div>'); break;
        case "library": libraryModal(); break;
        case "queue": queueModal(); break;
        case "expand-player": expandedPlayerModal(); break;
        case "edit-track": trackForm(id); break;
        case "new-playlist": playlistForm(false); break;
        case "edit-playlist": playlistForm(true); break;
        case "delete-playlist": prefs.playlists = prefs.playlists.filter(p => p.id !== prefs.playlist); prefs.playlist = ""; save(); libraryModal(); break;
        case "play": if (audio && !audio.paused) audio.pause(); else await playTrack(); break;
        case "play-track": closeModal(); await playTrack(id); break;
        case "prev-track": await stepTrack(-1); break;
        case "next-track": await stepTrack(1); break;
        case "mute": prefs.muted = !prefs.muted; if (audio) audio.muted = prefs.muted; save(); renderPlayer(); break;
        case "shuffle": prefs.shuffle = !prefs.shuffle; save(); renderPlayer(); break;
        case "repeat":
            prefs.repeatMode = prefs.repeatMode === "off" ? "track" : prefs.repeatMode === "track" ? "playlist" : "off";
            prefs.repeat = prefs.repeatMode === "track"; save(); renderPlayer(); break;
        case "delete-track":
            modal("Delete local track?", '<div class="reze-stack"><p>This removes the stored audio and artwork.</p><button data-action="confirm-delete-track" data-id="' + esc(id) + '">Confirm delete</button><button data-action="library">Cancel</button></div>'); break;
        case "confirm-delete-track":
            if (currentTrack === id) {
                playbackRequest++; audio?.pause(); if (audio) { audio.removeAttribute("src"); audio.load(); }
                if (audioUrl) URL.revokeObjectURL(audioUrl);
                if (coverUrl) URL.revokeObjectURL(coverUrl);
                audioUrl = coverUrl = currentTrack = "";
            }
            await media(id, null); await media("cover-" + id, null); prefs.tracks = prefs.tracks.filter(t => t.id !== id);
            prefs.playlists.forEach(p => p.tracks = p.tracks.filter(t => t !== id)); save(); libraryModal(); renderPlayer(); break;
        case "reset":
            modal("Reset preferences?", '<p>Restore appearance and behavior defaults? Your media, events and shortcuts will be kept.</p><button data-action="confirm-reset">Restore defaults</button>'); break;
        case "reset-category":
            modal("Reset " + activeSettingsTab + "?", '<p>Restore defaults for this category?</p><button data-action="confirm-reset-category">Restore defaults</button>'); break;
        case "confirm-reset-category": {
            const fields: Record<string, (keyof Preferences)[]> = {
                Appearance: ["accent", "intensity", "transparency", "border", "glow", "font", "fontSize", "density", "scanlines"],
                Audio: ["volume", "muted", "shuffle", "repeat", "repeatMode"],
                Artwork: ["artwork", "position", "fit", "slideshow", "interval", "eyeArt", "eyeAlt"],
                Behavior: ["animations", "boot", "cityRotate", "motion", "eventReminders"],
                "Discord wallpaper": ["discordBackground", "discordDim", "discordPosition", "dashboardBackground", "dashboardDim"],
                Destinations: ["mainTitle", "subtitle", "destination", "mainArt", "discordUrl", "cityArt", "cityAlt", "cityExtras"],
                "Time zones": ["zones", "hour12"]
            };
            const fresh = cloneDefaults();
            for (const field of fields[activeSettingsTab] || []) Object.assign(prefs, { [field]: fresh[field] });
            save(); void updateDiscordBackground(); applyAppearance(); renderCity(); settingsModal(activeSettingsTab); break;
        }
        case "confirm-reset":
            prefs = { ...cloneDefaults(), uploads: prefs.uploads, events: prefs.events, tracks: prefs.tracks, playlists: prefs.playlists, shortcuts: prefs.shortcuts,
                favorite: prefs.favorite, recentArt: prefs.recentArt, daily: prefs.daily, dailyDay: prefs.dailyDay, savedLayouts: prefs.savedLayouts };
            save(); void updateDiscordBackground(); applyAppearance(); renderCity(); settingsModal("Appearance"); break;
        case "command":
            rememberCommand(id);
            closeModal();
            if (id.startsWith("note:")) { noteForm(id.slice(5)); break; }
            if (id.startsWith("event:")) {
                const event = prefs.events.find(e => e.id === id.slice(6));
                if (event) eventDay(event.date);
                break;
            }
            if (id.startsWith("track:")) { await playTrack(id.slice(6)); break; }
            if (id.startsWith("playlist:")) { prefs.playlist = id.slice(9); save(); libraryModal(); break; }
            if (id.startsWith("art:")) { changeArt(id.slice(4)); break; }
            if (id.startsWith("link:")) { await action("shortcut", id.slice(5)); break; }
            if (id.startsWith("panel:")) {
                const name = id.slice(6);
                const panel = q(".reze-" + name);
                if (panel?.hidden) {
                    customLayout();
                    const item = prefs.layoutItems.find(x => x.id === name);
                    if (item) item.visible = true;
                    save(); applyAppearance();
                }
                panel?.setAttribute("tabindex", "-1"); panel?.focus(); break;
            }
            await action(id); break;
    }
}
async function onClick(event: Event) {
    const target = event.target as HTMLElement;
    const button = target.closest<HTMLElement>("[data-action]");
    if (!button || !root?.contains(button)) return;
    event.preventDefault();
    try { await action(button.dataset.action!, button.dataset.id || button.dataset.date || ""); }
    catch { notify("Action could not be completed."); }
}
async function onChange(event: Event) {
    const el = event.target as HTMLInputElement;
    try {
        if (el.hasAttribute("data-gallery-filter")) { galleryFilter = el.value; renderGallery(); }
        if (el.hasAttribute("data-gallery-sort")) { gallerySort = el.value; renderGallery(); }
        if (el.hasAttribute("data-track-sort")) filterTracks();
        if (el.hasAttribute("data-repeat-mode")) { prefs.repeatMode = el.value; prefs.repeat = el.value === "track"; save(); renderPlayer(); }
        if (el.hasAttribute("data-layout-mode")) {
            if (el.value.startsWith("saved:")) {
                selectedLayout = Number(el.value.slice(6));
                const saved = prefs.savedLayouts[selectedLayout];
                if (saved) { prefs.layoutItems = validateItems(saved.items); prefs.layout = "custom"; }
            } else { selectedLayout = -1; prefs.layout = el.value; }
            save(); applyAppearance(); layoutModal();
        }
        if (el.hasAttribute("data-widget-visible") || el.hasAttribute("data-widget-width")) {
            const id = el.closest<HTMLElement>("[data-widget-row]")?.dataset.widgetRow;
            customLayout();
            const item = prefs.layoutItems.find(x => x.id === id);
            if (item) {
                if (el.hasAttribute("data-widget-visible")) item.visible = el.checked;
                else item.width = Number(el.value);
                save(); applyAppearance();
            }
        }
        if (el.dataset.upload === "art" && el.files?.[0]) { await validateMedia(el.files[0], "image"); await uploadArt(el.files[0]); }
        if (el.dataset.upload === "cover" && el.dataset.id && el.files?.[0]) {
            await validateMedia(el.files[0], "image");
            await media("cover-" + el.dataset.id, el.files[0]);
            if (currentTrack === el.dataset.id) {
                if (coverUrl) URL.revokeObjectURL(coverUrl);
                coverUrl = URL.createObjectURL(el.files[0]); renderPlayer();
            }
            notify("Track artwork saved.");
        }
        if (el.dataset.upload === "audio" && el.files) {
            for (const file of Array.from(el.files)) {
                try {
                    await validateMedia(file, "audio");
                    const id = uid(); await media(id, file);
                    prefs.tracks.push({ id, name: file.name.replace(/\.[^.]+$/, ""), artist: "Local file" });
                    save();
                } catch (error) { reportError(error instanceof Error ? error.message : "Audio upload failed."); }
            }
            save(); libraryModal(); renderPlayer(); log("Local audio added");
        }
        if (el.hasAttribute("data-playlist")) { prefs.playlist = el.value; save(); libraryModal(); }
        if (el.dataset.toggle === "shuffle" || el.dataset.toggle === "repeat") { prefs[el.dataset.toggle] = el.checked; save(); }
    } catch (error) { reportError(error instanceof Error ? error.message : "Local media storage is unavailable."); }
}
function onInput(event: Event) {
    const el = event.target as HTMLInputElement;
    if (el.hasAttribute("data-track-search")) filterTracks();
    if (el.hasAttribute("data-gallery-search")) { galleryQuery = el.value.trim(); renderGallery(); }
    if (["accent", "intensity", "transparency", "border", "fontSize", "scanlines"].includes(el.name) && root) {
        const form = el.closest("form");
        if (form) {
            const data = new FormData(form);
            const properties: Record<string, [string, (v: string) => string]> = {
                accent: ["--reze-accent", v => v], intensity: ["--reze-brightness", v => String(Number(v) / 100)],
                transparency: ["--reze-surface", v => String(Number(v) / 100)], border: ["--reze-border-opacity", v => String(Number(v) / 100)],
                fontSize: ["--reze-font-size", v => v + "px"], scanlines: ["--reze-scanline", v => String(Number(v) / 100)]
            };
            const [property, format] = properties[el.name];
            root.style.setProperty(property, format(String(data.get(el.name) || "")));
        }
    }
    if (["discordBackground", "discordDim", "discordPosition"].includes(el.name)) {
        const form = el.closest("form");
        if (form) {
            const data = new FormData(form);
            void updateDiscordBackground({ discordBackground: String(data.get("discordBackground") || ""), discordDim: Number(data.get("discordDim")), discordPosition: String(data.get("discordPosition") || "center") });
        }
    }
    if (el.name === "dashboardBackground" || el.name === "dashboardDim") {
        const form = el.closest("form");
        if (form) {
            const data = new FormData(form);
            applyDashboardWallpaper(String(data.get("dashboardBackground") || ""), Number(data.get("dashboardDim")));
        }
    }
    if (el.hasAttribute("data-note-search")) {
        const search = el.value.toLowerCase();
        dialog?.querySelectorAll<HTMLElement>("[data-note-text]").forEach(row => row.hidden = !row.dataset.noteText?.toLowerCase().includes(search));
    }
    if (el.dataset.noteField === "title" || el.dataset.noteField === "body") {
        const note = personal.notes.find(n => n.id === el.dataset.id);
        if (note) {
            note[el.dataset.noteField] = el.value; note.modified = Date.now();
            if (!savePersonal()) notify("Notes could not be saved.");
            const modified = dialog?.querySelector("[data-note-modified]");
            if (modified) modified.textContent = new Date(note.modified).toLocaleString();
            renderPersonal();
        }
    }
    if (el.hasAttribute("data-volume")) { prefs.volume = Number(el.value); if (audio) audio.volume = prefs.volume; save(); }
    if (el.hasAttribute("data-seek") && audio?.duration) audio.currentTime = Number(el.value) / 100 * audio.duration;
}
function filterTracks() {
    const query = dialog?.querySelector<HTMLInputElement>("[data-track-search]")?.value.toLowerCase().trim() || "";
    const sort = dialog?.querySelector<HTMLSelectElement>("[data-track-sort]")?.value === "artist" ? "artist" : "name";
    const list = dialog?.querySelector<HTMLElement>("[data-track-list]");
    if (!list) return;
    const rows = Array.from(list.querySelectorAll<HTMLElement>("[data-track-row]"));
    rows.sort((a, b) => (a.dataset[sort] || "").localeCompare(b.dataset[sort] || ""));
    for (const row of rows) {
        row.hidden = !(row.dataset.name + " " + row.dataset.artist).toLowerCase().includes(query);
        list.appendChild(row);
    }
}
function onSubmit(event: Event) {
    const form = event.target as HTMLFormElement;
    if (!form.dataset.form) return;
    event.preventDefault();
    const f = new FormData(form);
    const val = (name: string) => String(f.get(name) || "").trim();
    const id = val("id") || uid();
    if (form.dataset.form === "layout-save") {
        if (!val("name")) return;
        const items = prefs.layout === "custom" ? prefs.layoutItems : presetItems(prefs.layout);
        prefs.savedLayouts = prefs.savedLayouts.filter(p => p.name !== val("name")).concat({ name: val("name"), items: validateItems(items) }).slice(-20);
        selectedLayout = prefs.savedLayouts.length - 1;
        save(); layoutModal();
    } else if (form.dataset.form === "event") {
        const item = { id, title: val("title"), date: val("date"), time: val("time"), description: val("description"), important: f.has("important") };
        prefs.events = prefs.events.filter(e => e.id !== id).concat(item);
        save(); renderCalendar(); eventDay(item.date); log("Calendar event saved");
    } else if (form.dataset.form === "link") {
        const url = safeUrl(val("url")); if (!url) { notify("Use an HTTP or HTTPS URL."); return; }
        const item = { id, name: val("name"), url };
        const index = prefs.shortcuts.findIndex(s => s.id === id);
        if (index < 0) prefs.shortcuts.push(item); else prefs.shortcuts[index] = item;
        save(); renderShortcuts(); shortcutsModal();
    } else if (form.dataset.form === "track") {
        const track = prefs.tracks.find(t => t.id === id);
        if (track) { track.name = val("name"); track.artist = val("artist"); }
        save(); renderPlayer(); libraryModal();
    } else if (form.dataset.form === "playlist") {
        const item = { id, name: val("name"), tracks: f.getAll("tracks").map(String) };
        prefs.playlists = prefs.playlists.filter(p => p.id !== id).concat(item); prefs.playlist = id;
        save(); libraryModal();
    } else if (form.dataset.form === "settings") {
        if (f.has("destination") && val("destination") && !safeUrl(val("destination"))) { notify("Use an HTTP or HTTPS URL."); return; }
        if (f.has("discordUrl") && val("discordUrl") && !safeUrl(val("discordUrl"))) { notify("Use an HTTP or HTTPS URL."); return; }
        if (f.has("zones")) {
            const zones = val("zones").split(/\n/).map(z => z.trim()).filter(Boolean).slice(0, 2);
            try { zones.forEach(z => new Intl.DateTimeFormat("en", { timeZone: z }).format()); }
            catch { notify("Invalid time zone. Use an IANA name."); return; }
            prefs.zones = zones;
            prefs.hour12 = f.has("hour12");
        }
        if (activeSettingsTab === "Appearance") {
            prefs.accent = val("accent"); prefs.intensity = Number(val("intensity")); prefs.transparency = Number(val("transparency"));
            prefs.border = Number(val("border")); prefs.glow = f.has("glow"); prefs.font = val("font");
            prefs.fontSize = Number(val("fontSize")); prefs.scanlines = Number(val("scanlines")); prefs.density = val("density");
        } else if (activeSettingsTab === "Audio") {
            prefs.volume = Math.max(0, Math.min(1, Number(val("volume")) / 100));
            prefs.muted = f.has("muted"); prefs.shuffle = f.has("shuffle"); prefs.repeatMode = val("repeatMode");
            prefs.repeat = prefs.repeatMode === "track";
            if (audio) { audio.volume = prefs.volume; audio.muted = prefs.muted; }
            renderPlayer();
        } else if (activeSettingsTab === "Discord wallpaper") {
            prefs.discordBackground = val("discordBackground"); prefs.discordDim = Number(val("discordDim")); prefs.discordPosition = val("discordPosition");
            prefs.dashboardBackground = val("dashboardBackground"); prefs.dashboardDim = Number(val("dashboardDim"));
        } else if (activeSettingsTab === "Artwork") {
            prefs.artwork = val("artwork"); prefs.position = val("position"); prefs.fit = val("fit");
            prefs.slideshow = f.has("slideshow"); prefs.interval = Number(val("interval"));
            prefs.eyeArt = val("eyeArt"); prefs.eyeAlt = val("eyeAlt");
        } else if (activeSettingsTab === "Behavior") {
            prefs.animations = f.has("animations"); prefs.boot = f.has("boot"); prefs.cityRotate = f.has("cityRotate"); prefs.motion = val("motion");
            prefs.eventReminders = f.has("eventReminders");
        } else if (activeSettingsTab === "Destinations") {
            prefs.mainTitle = val("mainTitle"); prefs.subtitle = val("subtitle"); prefs.destination = val("destination"); prefs.mainArt = val("mainArt");
            prefs.discordUrl = val("discordUrl"); prefs.cityArt = val("cityArt"); prefs.cityAlt = val("cityAlt");
            prefs.cityExtras = f.getAll("cityExtras").map(String).slice(0, 20); renderCity();
        }
        save(); void updateDiscordBackground(); applyAppearance(); renderZones(new Date()); closeModal(); notify("Settings saved");
    }
}
export function tickFeatures(now: Date) {
    if (!root) return;
    renderCalendar(); renderZones(now); updatePlayer();
    if (prefs.eventReminders) checkReminders(prefs.events, now);
    const next = prefs.events.map(e => ({ event: e, at: new Date(e.date + "T" + e.time).getTime() }))
        .filter(e => e.at >= now.getTime()).sort((a, b) => a.at - b.at)[0];
    const upcoming = q("[data-upcoming]");
    if (upcoming && next) {
        const minutes = Math.max(1, Math.ceil((next.at - now.getTime()) / 60000));
        upcoming.textContent = next.event.title + " · " + (minutes >= 1440 ? Math.ceil(minutes / 1440) + "d" : minutes >= 60 ? Math.ceil(minutes / 60) + "h" : minutes + "m");
        upcoming.dataset.date = next.event.date;
    }
    if (prefs.slideshow && prefs.animations && !matchMedia("(prefers-reduced-motion: reduce)").matches && Date.now() - lastSlide > prefs.interval * 1000) stepArt(1);
    if (prefs.cityRotate && Date.now() - lastCity > 30000) { prefs.city = (prefs.city + 1) % cities().length; lastCity = Date.now(); renderCity(); }
}
export function mountFeatures(host: HTMLElement, close: () => void) {
    unmountFeatures(true);
    root = host; closeDashboard = close;
    generation++;
    const thisGeneration = generation;
    month = new Date(new Date().getFullYear(), new Date().getMonth(), 1); calendarKey = "";
    lastSlide = lastCity = Date.now();
    root.insertAdjacentHTML("beforeend", '<div class="reze-notice" data-notice role="status"></div>');
    q(".reze-layout")?.insertAdjacentHTML("beforeend",
        '<section class="reze-panel reze-notes"><div class="reze-panel-head"><span>12 / NOTES</span><button data-action="notes">Open</button></div><div class="reze-personal-list" data-note-preview></div></section>' +
        '<section class="reze-panel reze-notifications"><div class="reze-panel-head"><span>13 / NOTIFICATIONS</span><button data-action="notifications">Open</button></div><div class="reze-personal-list" data-notice-preview></div></section>');
    const calendarHead = q(".reze-calendar .reze-panel-head");
    if (calendarHead) calendarHead.innerHTML = '<span>04 / CALENDAR</span><span><button data-action="month-prev" aria-label="Previous month">‹</button><button data-action="month-next" aria-label="Next month">›</button></span>';
    q(".reze-calendar-date")?.insertAdjacentHTML("afterend", '<button class="reze-upcoming" data-action="today" data-upcoming>Events</button>');
    q(".reze-calendar .reze-panel-head")?.insertAdjacentHTML("beforeend", '<button data-action="agenda" aria-label="Open agenda">Agenda</button>');
    q(".reze-hero-art")?.insertAdjacentHTML("beforeend", '<div class="reze-gallery-controls"><button data-action="prev-art" aria-label="Previous artwork">‹</button><button data-action="gallery" data-art-name>Gallery</button><button data-action="next-art" aria-label="Next artwork">›</button><button data-action="toggle-slide" aria-label="Toggle slideshow">Auto</button></div>');
    q(".reze-hero-art")?.insertAdjacentHTML("beforeend", '<button class="reze-daily" data-action="daily-view" data-daily></button>');
    q(".reze-topline")?.insertAdjacentHTML("beforeend", '<div class="reze-top-actions"><button data-action="layout">Layout</button><button data-action="settings">Settings</button><button class="reze-command-trigger" data-action="command-home" title="Command palette">Ctrl K</button></div>');
    const discord = q(".reze-discord-mark");
    if (discord) discord.insertAdjacentHTML("beforeend", '<div class="reze-discord-status"><span>VENCORD CLIENT</span><button data-action="discord">Open Discord ↗</button></div>');
    q(".reze-city .reze-panel-head")?.insertAdjacentHTML("beforeend", '<span><button data-action="city-prev" aria-label="Previous city">‹</button><button data-action="city-next" aria-label="Next city">›</button><button data-action="city-toggle" aria-label="Toggle city rotation">Auto</button></span>');
    q(".reze-city-art")?.insertAdjacentHTML("beforeend", '<span class="reze-city-label" data-city-name></span>');
    q(".reze-log .reze-panel-head")?.insertAdjacentHTML("beforeend", '<span><button data-action="log-details">Details</button> <button data-action="clear-log">Clear</button></span>');
    q(".reze-links .reze-panel-head")?.insertAdjacentHTML("beforeend", '<button data-action="shortcuts" aria-label="Manage shortcuts">Edit</button>');
    const brand = q(".reze-brand");
    if (brand) {
        brand.tabIndex = 0; brand.setAttribute("role", "button"); brand.setAttribute("aria-label", "Open command palette"); brand.dataset.action = "command-home";
        brand.onkeydown = e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); palette(); } };
    }
    root.addEventListener("click", onClick); root.addEventListener("change", onChange); root.addEventListener("input", onInput); root.addEventListener("submit", onSubmit);
    keyListener = event => {
        if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k" && root?.isConnected && !root.classList.contains("is-closing")) {
            if (dialog?.querySelector("[data-command-search]")) { event.preventDefault(); palette(); return; }
            if (event.target instanceof HTMLElement && event.target.closest("input, textarea, select, [contenteditable]")) return;
            event.preventDefault(); palette();
        }
    };
    document.addEventListener("keydown", keyListener, true);
    document.addEventListener("visibilitychange", onVisibility);
    applyAppearance(); renderCity(); renderCalendar(); renderZones(new Date()); renderPlayer(); renderPersonal();
    if (audio && !audio.paused) visualize();
    logLines = [];
    const lines = ["Dashboard mounted", "Preferences loaded from local storage", "Local library · " + prefs.tracks.length + " tracks",
        "Motion preference · " + (prefs.animations ? prefs.motion : "off"), "Calendar · " + prefs.events.length + " events", "Session ready"];
    if (prefs.boot && prefs.animations && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
        let i = 0;
        bootTimer = window.setInterval(() => { if (i < lines.length) log(lines[i++]); else clearInterval(bootTimer); }, 220);
    } else lines.forEach(log);
    for (const art of prefs.uploads) {
        void media<Blob>(art.id).then(blob => {
            if (!blob || generation !== thisGeneration) return;
            urls.set(art.id, URL.createObjectURL(blob)); applyAppearance();
        }).catch(() => notify("Artwork storage is unavailable."));
        void media<Blob>("thumb-" + art.id).then(blob => {
            if (!blob || generation !== thisGeneration) return;
            thumbnails.set(art.id, URL.createObjectURL(blob));
        }).catch(() => undefined);
    }
}
export function unmountFeatures(preserveAudio = false) {
    generation++;
    clearInterval(bootTimer);
    clearTimeout(noticeTimer);
    document.removeEventListener("visibilitychange", onVisibility);
    if (root) { root.removeEventListener("click", onClick); root.removeEventListener("change", onChange); root.removeEventListener("input", onInput); root.removeEventListener("submit", onSubmit); }
    if (keyListener) document.removeEventListener("keydown", keyListener, true);
    keyListener = undefined;
    closeModal();
    cancelAnimationFrame(audioFrame);
    if (!preserveAudio) {
        playbackRequest++;
        audio?.pause(); audio = undefined;
        source?.disconnect(); analyser?.disconnect(); void context?.close(); context = undefined; analyser = undefined; source = undefined;
        if (audioUrl) URL.revokeObjectURL(audioUrl);
        if (coverUrl) URL.revokeObjectURL(coverUrl);
        audioUrl = ""; coverUrl = ""; currentTrack = "";
        playedTracks.clear();
    }
    urls.forEach(url => URL.revokeObjectURL(url)); urls.clear();
    thumbnails.forEach(url => URL.revokeObjectURL(url)); thumbnails.clear();
    root = undefined; closeDashboard = undefined;
}
