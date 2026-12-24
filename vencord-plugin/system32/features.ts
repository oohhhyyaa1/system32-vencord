import { startMotion, stopMotion } from "./motion";
import { SettingsRouter } from "@webpack/common";

type Art = { id: string; name: string; title: string; url: string; uploaded?: boolean };
type EventItem = { id: string; date: string; time: string; title: string; description: string; important: boolean };
type Shortcut = { id: string; name: string; url: string };
type Track = { id: string; name: string; artist: string };
type Playlist = { id: string; name: string; tracks: string[] };
type Preferences = {
    accent: string; intensity: number; transparency: number; border: number; glow: boolean;
    font: string; animations: boolean; boot: boolean; slideshow: boolean; interval: number;
    favorite: string[]; artwork: string; daily: string; dailyDay: string; layout: string; position: string; fit: string; uploads: Art[];
    city: number; cityRotate: boolean; cityArt: string; cityAlt: string; destination: string; discordUrl: string; mainTitle: string; subtitle: string; mainArt: string;
    zones: string[]; shortcuts: Shortcut[]; events: EventItem[]; tracks: Track[]; playlists: Playlist[];
    playlist: string; volume: number; muted: boolean; shuffle: boolean; repeat: boolean;
};

const builtIn: Art[] = [
    { id: "portrait", name: "Crimson portrait", title: "Anime illustration", url: "var(--art-portrait)" },
    { id: "reze", name: "Reze", title: "Chainsaw Man", url: "var(--art-reze)" },
    { id: "log", name: "Night portrait", title: "Anime illustration", url: "var(--art-log)" },
    { id: "eye", name: "Crimson gaze", title: "Anime illustration", url: "var(--art-eye)" },
    { id: "main", name: "Red horizon", title: "Cyberpunk illustration", url: "var(--art-main)" }
    , { id: "city", name: "Neon district", title: "City scene", url: "var(--art-city)" }
    , { id: "city-alt", name: "Night streets", title: "City scene", url: "var(--art-city-alt)" }
];
const defaults: Preferences = {
    accent: "#f04462", intensity: 75, transparency: 90, border: 25, glow: true, font: "mono",
    animations: true, boot: true, slideshow: true, interval: 30, favorite: [], artwork: "portrait",
    daily: "", dailyDay: "", layout: "cinematic", position: "center", fit: "cover", uploads: [], city: 0, cityRotate: true,
    cityArt: "city", cityAlt: "city-alt", destination: "", discordUrl: "", mainTitle: "ENTER DISCORD", subtitle: "RETURN TO YOUR MESSAGES AND SERVERS",
    mainArt: "main", zones: ["Asia/Tokyo", "America/New_York"],
    shortcuts: [{ id: "docs", name: "Vencord docs", url: "https://docs.vencord.dev/" }, { id: "github", name: "GitHub", url: "https://github.com/oohhhyyaa1/system32-vencord" }],
    events: [], tracks: [], playlists: [], playlist: "", volume: .7, muted: false, shuffle: false, repeat: false
};
const key = "reze.interface.preferences.v1";
const cloneDefaults = (): Preferences => JSON.parse(JSON.stringify(defaults));
function load(): Preferences {
    try { return { ...cloneDefaults(), ...JSON.parse(localStorage.getItem(key) || "{}") }; }
    catch { return cloneDefaults(); }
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
let audioFrame = 0;
let urls = new Map<string, string>();
let lastSlide = Date.now();
let lastCity = Date.now();
let month = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
let selectedDate = "";
let calendarKey = "";
let bootTimer = 0;
let activeSettingsTab = "Appearance";
let logLines: { time: string; text: string }[] = [];
let generation = 0;
const uid = () => crypto.randomUUID();
const esc = (value: string) => value.replace(/[&<>"']/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch] || ch));
const dateKey = (d: Date) => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
const save = () => { try { localStorage.setItem(key, JSON.stringify(prefs)); } catch { notify("Preferences could not be saved."); } };
const q = <T extends HTMLElement = HTMLElement>(selector: string) => root?.querySelector<T>(selector) || null;
const allArt = () => builtIn.concat(prefs.uploads.map(a => ({ ...a, url: urls.has(a.id) ? 'url("' + urls.get(a.id) + '")' : "" })));
const artFor = (id: string) => allArt().find(a => a.id === id) || builtIn[0];
const safeUrl = (value: string) => {
    try { const u = new URL(value); return ["https:", "http:"].includes(u.protocol) ? u.href : ""; } catch { return ""; }
};

function database(): Promise<IDBDatabase> {
    return new Promise((resolve, reject) => {
        const request = indexedDB.open("reze-local-media", 1);
        request.onupgradeneeded = () => request.result.createObjectStore("media");
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
    });
}
async function media<T>(id: string, value?: Blob | null): Promise<T | undefined> {
    const db = await database();
    return new Promise((resolve, reject) => {
        const tx = db.transaction("media", value === undefined ? "readonly" : "readwrite");
        const store = tx.objectStore("media");
        const req = value === undefined ? store.get(id) : value === null ? store.delete(id) : store.put(value, id);
        let result: T | undefined;
        req.onsuccess = () => { result = req.result as T; };
        tx.oncomplete = () => { db.close(); resolve(result); };
        tx.onerror = () => { db.close(); reject(tx.error); };
    });
}
function notify(message: string) {
    const status = q("[data-notice]");
    if (status) {
        status.textContent = message;
        status.classList.add("visible");
        window.setTimeout(() => status.classList.remove("visible"), 3500);
    }
}
function log(message: string) {
    logLines.push({ time: new Date().toLocaleTimeString(), text: message });
    if (logLines.length > 80) logLines.shift();
    renderLog();
}
function renderLog() {
    const el = q(".reze-terminal");
    if (!el) return;
    el.innerHTML = logLines.map(line => '<p><i>' + esc(line.time) + '</i> ' + esc(line.text) + '</p>').join("");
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
    current.addEventListener("close", () => { current.remove(); if (dialog === current) dialog = undefined; }, { once: true });
    dialog.showModal();
    return dialog;
}
function closeModal() { dialog?.close(); }
function applyAppearance() {
    if (!root) return;
    const motionChanged = root.classList.contains("reze-no-motion") === prefs.animations;
    root.style.setProperty("--reze-accent", prefs.accent);
    root.style.setProperty("--reze-border-opacity", String(prefs.border / 100));
    root.style.setProperty("--reze-surface", String(prefs.transparency / 100));
    root.style.setProperty("--reze-brightness", String(prefs.intensity / 100));
    root.classList.toggle("reze-no-motion", !prefs.animations);
    root.classList.toggle("reze-no-glow", !prefs.glow);
    root.classList.toggle("reze-ui-font", prefs.font === "inter");
    root.classList.toggle("reze-focus-layout", prefs.layout === "focus");
    if (motionChanged) { if (prefs.animations) startMotion(root); else stopMotion(); }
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
function changeArt(id: string) {
    if (!allArt().some(a => a.id === id && a.url)) return;
    const hero = q(".reze-hero-art");
    const previous = hero?.style.backgroundImage;
    prefs.artwork = id; lastSlide = Date.now(); save(); applyAppearance();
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
        prefs.shortcuts.slice(0, 2).map((s, i) => '<button data-action="shortcut" data-id="' + esc(s.id) + '"><b>0' + (i + 3) + '</b><span>' + esc(s.name) + '</span><small>External ↗</small></button>').join("");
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
            const options: Intl.DateTimeFormatOptions = { hour: "2-digit", minute: "2-digit", hour12: false };
            if (zone !== "local") options.timeZone = zone;
            node.textContent = now.toLocaleTimeString(undefined, options);
            const dateNode = Array.from(el.querySelectorAll<HTMLElement>("[data-zone-date]")).find(n => n.dataset.zoneDate === zone);
            if (dateNode) dateNode.textContent = now.toLocaleDateString(undefined, { month: "short", day: "numeric", timeZone: options.timeZone });
        } catch { node.textContent = "N/A"; }
    });
}
const cities = () => [artFor(prefs.cityArt), artFor(prefs.cityAlt)];
function renderCity() {
    const city = cities()[prefs.city % 2];
    const el = q(".reze-city-art");
    if (el) { el.style.backgroundImage = city.url; el.setAttribute("aria-label", city.name); }
    const label = q("[data-city-name]");
    if (label) label.textContent = city.name;
}
function galleryModal() {
    modal("Artwork gallery", '<div class="reze-stack">' + allArt().map(a =>
        '<div class="reze-list-row"><span class="reze-thumb" style="background-image:' + esc(a.url) + '"></span><span>' + esc(a.name) + ' <small>' + esc(a.title) + '</small></span><button data-action="select-art" data-id="' + a.id + '">Use</button><button data-action="daily" data-id="' + a.id + '">' + (prefs.daily === a.id && prefs.dailyDay === dateKey(new Date()) ? "Featured" : "Feature") + '</button><button data-action="favorite" data-id="' + a.id + '" aria-label="Toggle favorite">' + (prefs.favorite.includes(a.id) ? "★" : "☆") + '</button>' +
        (a.uploaded ? '<button data-action="delete-art" data-id="' + a.id + '">Delete</button>' : "") + '</div>'
    ).join("") + '<label class="reze-file">Upload artwork<input type="file" data-upload="art" accept="image/png,image/jpeg,image/webp,image/gif"></label></div>');
}
async function uploadArt(file: File) {
    const id = uid();
    await media(id, file);
    urls.set(id, URL.createObjectURL(file));
    prefs.uploads.push({ id, name: file.name, title: "Local artwork", url: "", uploaded: true });
    save(); changeArt(id); galleryModal(); log("Artwork added");
}
function settingsModal(tab = activeSettingsTab) {
    activeSettingsTab = tab;
    const tabs = ["Appearance", "Artwork", "Behavior", "Destinations", "Time zones"];
    const nav = '<div class="reze-tabs">' + tabs.map(t => '<button data-action="settings-tab" data-id="' + t + '" class="' + (t === tab ? "active" : "") + '">' + t + '</button>').join("") + '</div>';
    let fields = "";
    const check = (name: string, label: string, value: boolean) => '<label class="reze-check"><input type="checkbox" name="' + name + '" ' + (value ? "checked" : "") + '> ' + label + '</label>';
    const range = (name: string, label: string, value: number, min: number, max: number) => '<label>' + label + '<input type="range" name="' + name + '" min="' + min + '" max="' + max + '" value="' + value + '"></label>';
    if (tab === "Appearance") fields = '<label>Accent<input name="accent" type="color" value="' + prefs.accent + '"></label>' +
        range("intensity", "Artwork brightness", prefs.intensity, 25, 100) + range("transparency", "Panel opacity", prefs.transparency, 40, 100) +
        range("border", "Border intensity", prefs.border, 5, 80) + check("glow", "Glow effects", prefs.glow) +
        '<label>Font<select name="font"><option value="mono">Terminal</option><option value="inter" ' + (prefs.font === "inter" ? "selected" : "") + '>Interface</option></select></label>';
    if (tab === "Artwork") fields = '<button type="button" data-action="gallery">Manage gallery and uploads</button>' +
        '<label>Character<select name="artwork">' + allArt().map(a => '<option value="' + a.id + '" ' + (a.id === prefs.artwork ? "selected" : "") + '>' + esc(a.name) + '</option>').join("") + '</select></label>' +
        '<label>Position<select name="position">' + ["center", "top", "bottom", "left", "right"].map(p => '<option ' + (p === prefs.position ? "selected" : "") + '>' + p + '</option>').join("") + '</select></label>' +
        '<label>Display<select name="fit"><option value="cover">Cover</option><option value="contain" ' + (prefs.fit === "contain" ? "selected" : "") + '>Contain</option></select></label>' +
        check("slideshow", "Rotate character artwork", prefs.slideshow) + range("interval", "Rotation interval (seconds)", prefs.interval, 10, 300);
    if (tab === "Behavior") fields = check("animations", "Enable animations", prefs.animations) + check("boot", "Animate boot sequence", prefs.boot) +
        check("cityRotate", "Rotate city feed", prefs.cityRotate) +
        '<label>Default layout<select name="layout"><option value="cinematic">Cinematic</option><option value="focus" ' + (prefs.layout === "focus" ? "selected" : "") + '>Character focus</option></select></label>' +
        '<button type="button" data-action="reset">Reset preferences</button>';
    if (tab === "Destinations") fields = '<label>Mainframe title<input name="mainTitle" maxlength="40" value="' + esc(prefs.mainTitle) + '"></label>' +
        '<label>Subtitle<input name="subtitle" maxlength="80" value="' + esc(prefs.subtitle) + '"></label>' +
        '<label>Destination URL (empty opens Discord)<input name="destination" type="url" value="' + esc(prefs.destination) + '"></label>' +
        '<label>Mainframe artwork<select name="mainArt">' + allArt().map(a => '<option value="' + a.id + '" ' + (a.id === prefs.mainArt ? "selected" : "") + '>' + esc(a.name) + '</option>').join("") + '</select></label>' +
        '<label>Discord invite URL<input name="discordUrl" type="url" value="' + esc(prefs.discordUrl) + '"></label>' +
        ["cityArt", "cityAlt"].map(field => '<label>' + (field === "cityArt" ? "City feed image" : "Second city image") + '<select name="' + field + '">' + allArt().map(a => '<option value="' + a.id + '" ' + (a.id === prefs[field as "cityArt" | "cityAlt"] ? "selected" : "") + '>' + esc(a.name) + '</option>').join("") + '</select></label>').join("") +
        '<button type="button" data-action="shortcuts">Manage shortcuts</button>';
    if (tab === "Time zones") fields = '<label>Additional IANA zones, one per line<textarea name="zones">' + esc(prefs.zones.join("\n")) + '</textarea></label>';
    modal("REZE configuration", nav + '<form data-form="settings" class="reze-form">' + fields + '<button>Save settings</button></form>');
}
function palette() {
    const commands = [
        ["Open Discord", "enter"], ["Discord settings", "discord-settings"], ["REZE settings", "settings"], ["Character gallery", "gallery"],
        ["Next artwork", "next-art"], ["Previous artwork", "prev-art"], ["Toggle slideshow", "toggle-slide"],
        ["Toggle animations", "toggle-animation"], ["Toggle music mute", "mute"], ["Calendar events", "today"],
        ["Manage shortcuts", "shortcuts"], ["Music library", "library"], ["Change accent", "settings"]
    ];
    const panelNames = ["hero", "audio", "activity", "calendar", "log", "links", "world", "enter", "city", "resources", "eyes"];
    panelNames.forEach(name => commands.push(["Navigate to " + name, "panel:" + name]));
    const d = modal("Command palette", '<input class="reze-search" data-command-search placeholder="Search commands…" aria-label="Search commands"><div class="reze-command-list"></div>');
    if (!d) return;
    const input = d.querySelector<HTMLInputElement>("[data-command-search]")!;
    const list = d.querySelector<HTMLElement>(".reze-command-list")!;
    let matches = commands, index = 0;
    const render = () => {
        list.innerHTML = matches.map((c, i) => '<button data-action="command" data-id="' + esc(c[1]) + '" class="' + (i === index ? "active" : "") + '">' + esc(c[0]) + '</button>').join("") || "<p>No commands found.</p>";
    };
    input.addEventListener("input", () => { matches = commands.filter(c => c[0].toLowerCase().includes(input.value.toLowerCase())); index = 0; render(); });
    input.addEventListener("keydown", e => {
        if (e.key === "ArrowDown" || e.key === "ArrowUp") {
            e.preventDefault(); index = (index + (e.key === "ArrowDown" ? 1 : -1) + Math.max(1, matches.length)) % Math.max(1, matches.length); render();
        } else if (e.key === "Enter" && matches[index]) { e.preventDefault(); closeModal(); action(matches[index][1]); }
    });
    render(); input.focus();
}
function renderPlayer() {
    const panel = q(".reze-audio");
    if (!panel) return;
    const track = prefs.tracks.find(t => t.id === currentTrack);
    panel.innerHTML = '<div class="reze-panel-head"><span>02 / AUDIO</span><button data-action="library">LIBRARY</button></div>' +
        '<div class="reze-player"><div class="reze-album"></div><div class="reze-player-info"><b>' + esc(track?.name || "No track selected") + '</b><small>' + esc(track?.artist || "Add local audio") + '</small><div class="reze-spectrum">' + '<i></i>'.repeat(24) + '</div></div></div>' +
        '<div class="reze-player-controls"><button data-action="prev-track" aria-label="Previous track">◀</button><button data-action="play" aria-label="Play or pause">' + (audio && !audio.paused ? "Ⅱ" : "▶") + '</button><button data-action="next-track" aria-label="Next track">▶|</button><button data-action="mute" aria-label="Mute">' + (prefs.muted ? "Muted" : "Vol") + '</button><input aria-label="Volume" data-volume type="range" min="0" max="1" step=".01" value="' + prefs.volume + '"></div>' +
        (!track ? '<button class="reze-add-audio" data-action="library">＋ Add local tracks</button>' : "") +
        '<div class="reze-progress-row"><input aria-label="Track progress" data-seek type="range" min="0" max="100" value="0"><small data-play-time>0:00 / 0:00</small></div>';
    updatePlayer();
    const cover = panel.querySelector<HTMLElement>(".reze-album");
    if (cover && coverUrl) cover.style.backgroundImage = 'url("' + coverUrl + '")';
}
function timeFormat(seconds: number) {
    if (!Number.isFinite(seconds)) return "0:00";
    return Math.floor(seconds / 60) + ":" + String(Math.floor(seconds % 60)).padStart(2, "0");
}
function updatePlayer() {
    const seek = q<HTMLInputElement>("[data-seek]");
    const time = q("[data-play-time]");
    if (seek && audio?.duration) seek.value = String(audio.currentTime / audio.duration * 100);
    if (time) time.textContent = timeFormat(audio?.currentTime || 0) + " / " + timeFormat(audio?.duration || 0);
}
function trackList() {
    const playlist = prefs.playlists.find(p => p.id === prefs.playlist);
    return playlist ? playlist.tracks.filter(id => prefs.tracks.some(t => t.id === id)) : prefs.tracks.map(t => t.id);
}
async function playTrack(id?: string) {
    const list = trackList();
    const target = id || currentTrack || list[0];
    if (!target) { libraryModal(); return; }
    if (!audio) {
        audio = new Audio();
        audio.addEventListener("ended", () => { if (prefs.repeat) { audio!.currentTime = 0; void audio!.play(); } else void stepTrack(1); });
        audio.addEventListener("timeupdate", updatePlayer);
        audio.addEventListener("play", () => { renderPlayer(); visualize(); });
        audio.addEventListener("pause", renderPlayer);
        try {
            context = new AudioContext();
            analyser = context.createAnalyser(); analyser.fftSize = 128;
            source = context.createMediaElementSource(audio);
            source.connect(analyser); analyser.connect(context.destination);
        } catch { /* Audio playback can still work without analysis. */ }
    }
    if (target !== currentTrack) {
        const blob = await media<Blob>(target);
        if (!blob || !audio) { notify("Audio file unavailable."); return; }
        if (audioUrl) URL.revokeObjectURL(audioUrl);
        audioUrl = URL.createObjectURL(blob); audio.src = audioUrl; currentTrack = target;
        if (coverUrl) URL.revokeObjectURL(coverUrl);
        coverUrl = "";
        const cover = await media<Blob>("cover-" + target);
        if (cover) coverUrl = URL.createObjectURL(cover);
    }
    audio.volume = prefs.volume; audio.muted = prefs.muted;
    try { await context?.resume(); await audio.play(); } catch { notify("This audio file could not be played."); }
    renderPlayer();
}
async function stepTrack(direction: number) {
    const list = trackList();
    if (!list.length) { libraryModal(); return; }
    const index = list.indexOf(currentTrack);
    const next = prefs.shuffle && list.length > 1 ? list.filter(id => id !== currentTrack)[Math.floor(Math.random() * (list.length - 1))] : list[(Math.max(0, index) + direction + list.length) % list.length];
    await playTrack(next);
}
function visualize() {
    cancelAnimationFrame(audioFrame);
    if (!root || !audio || audio.paused || !analyser || !prefs.animations || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const bins = new Uint8Array(analyser.frequencyBinCount);
    const frame = () => {
        if (!audio || audio.paused || !analyser) return;
        analyser.getByteFrequencyData(bins);
        root?.querySelectorAll<HTMLElement>(".reze-spectrum i").forEach((bar, i) => bar.style.height = (3 + bins[i * 2] / 255 * 22) + "px");
        audioFrame = requestAnimationFrame(frame);
    };
    audioFrame = requestAnimationFrame(frame);
}
function libraryModal() {
    modal("Local music library", '<div class="reze-stack"><label class="reze-file">Add audio files<input data-upload="audio" type="file" accept="audio/*" multiple></label>' +
        '<label>Playlist<select data-playlist><option value="">All tracks</option>' + prefs.playlists.map(p => '<option value="' + p.id + '" ' + (prefs.playlist === p.id ? "selected" : "") + '>' + esc(p.name) + '</option>').join("") + '</select></label>' +
        '<div class="reze-list-row"><button data-action="new-playlist">New playlist</button><button data-action="edit-playlist" ' + (!prefs.playlist ? "disabled" : "") + '>Edit playlist</button></div>' +
        '<label class="reze-check"><input data-toggle="shuffle" type="checkbox" ' + (prefs.shuffle ? "checked" : "") + '> Shuffle</label>' +
        '<label class="reze-check"><input data-toggle="repeat" type="checkbox" ' + (prefs.repeat ? "checked" : "") + '> Repeat track</label>' +
        prefs.tracks.map(t => '<div class="reze-list-row"><span>' + esc(t.name) + ' · ' + esc(t.artist) + '</span><button data-action="play-track" data-id="' + t.id + '">Play</button><button data-action="edit-track" data-id="' + t.id + '">Edit</button><button data-action="delete-track" data-id="' + t.id + '">Delete</button></div>').join("") + '</div>');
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
            if (url) window.open(url, "_blank", "noopener,noreferrer");
            closeModal(); closeDashboard?.(); break;
        }
        case "command-home": palette(); break;
        case "settings": settingsModal(); break;
        case "settings-tab": settingsModal(id); break;
        case "gallery": galleryModal(); break;
        case "select-art": changeArt(id); closeModal(); break;
        case "daily-view": changeArt(id); break;
        case "daily": prefs.daily = id; prefs.dailyDay = dateKey(new Date()); save(); applyAppearance(); galleryModal(); break;
        case "next-art": stepArt(1); break;
        case "prev-art": stepArt(-1); break;
        case "favorite": prefs.favorite = prefs.favorite.includes(id) ? prefs.favorite.filter(x => x !== id) : prefs.favorite.concat(id); save(); galleryModal(); break;
        case "delete-art":
            await media(id, null); if (urls.has(id)) URL.revokeObjectURL(urls.get(id)!);
            urls.delete(id); prefs.uploads = prefs.uploads.filter(a => a.id !== id);
            if (prefs.artwork === id) prefs.artwork = "portrait";
            if (prefs.mainArt === id) prefs.mainArt = "main";
            save(); applyAppearance(); galleryModal(); break;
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
        case "city-next": prefs.city = (prefs.city + 1) % 2; lastCity = Date.now(); save(); renderCity(); break;
        case "city-toggle": prefs.cityRotate = !prefs.cityRotate; save(); notify("City rotation " + (prefs.cityRotate ? "on" : "off")); break;
        case "clear-log": logLines = []; renderLog(); break;
        case "log-details": modal("Session log", '<div class="reze-stack">' + logLines.map(l => '<p>' + esc(l.time + " · " + l.text) + '</p>').join("") + '</div>'); break;
        case "library": libraryModal(); break;
        case "edit-track": trackForm(id); break;
        case "new-playlist": playlistForm(false); break;
        case "edit-playlist": playlistForm(true); break;
        case "delete-playlist": prefs.playlists = prefs.playlists.filter(p => p.id !== prefs.playlist); prefs.playlist = ""; save(); libraryModal(); break;
        case "play": if (audio && !audio.paused) audio.pause(); else await playTrack(); break;
        case "play-track": closeModal(); await playTrack(id); break;
        case "prev-track": await stepTrack(-1); break;
        case "next-track": await stepTrack(1); break;
        case "mute": prefs.muted = !prefs.muted; if (audio) audio.muted = prefs.muted; save(); renderPlayer(); break;
        case "delete-track":
            if (currentTrack === id) { audio?.pause(); currentTrack = ""; }
            await media(id, null); await media("cover-" + id, null); prefs.tracks = prefs.tracks.filter(t => t.id !== id);
            prefs.playlists.forEach(p => p.tracks = p.tracks.filter(t => t !== id)); save(); libraryModal(); renderPlayer(); break;
        case "reset":
            modal("Reset preferences?", '<p>Restore appearance and behavior defaults? Your media, events and shortcuts will be kept.</p><button data-action="confirm-reset">Restore defaults</button>'); break;
        case "confirm-reset":
            prefs = { ...cloneDefaults(), uploads: prefs.uploads, events: prefs.events, tracks: prefs.tracks, playlists: prefs.playlists, shortcuts: prefs.shortcuts };
            save(); applyAppearance(); renderCity(); settingsModal("Appearance"); break;
        case "command":
            closeModal();
            if (id.startsWith("panel:")) {
                const name = id.slice(6);
                const panel = q(".reze-" + name);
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
        if (el.dataset.upload === "art" && el.files?.[0]) await uploadArt(el.files[0]);
        if (el.dataset.upload === "cover" && el.dataset.id && el.files?.[0]) {
            await media("cover-" + el.dataset.id, el.files[0]);
            if (currentTrack === el.dataset.id) {
                if (coverUrl) URL.revokeObjectURL(coverUrl);
                coverUrl = URL.createObjectURL(el.files[0]); renderPlayer();
            }
            notify("Track artwork saved.");
        }
        if (el.dataset.upload === "audio" && el.files) {
            for (const file of Array.from(el.files)) {
                const id = uid(); await media(id, file);
                prefs.tracks.push({ id, name: file.name.replace(/\.[^.]+$/, ""), artist: "Local file" });
            }
            save(); libraryModal(); renderPlayer(); log("Local audio added");
        }
        if (el.hasAttribute("data-playlist")) { prefs.playlist = el.value; save(); libraryModal(); }
        if (el.dataset.toggle === "shuffle" || el.dataset.toggle === "repeat") { prefs[el.dataset.toggle] = el.checked; save(); }
    } catch { notify("Local media storage is unavailable."); }
}
function onInput(event: Event) {
    const el = event.target as HTMLInputElement;
    if (el.hasAttribute("data-volume")) { prefs.volume = Number(el.value); if (audio) audio.volume = prefs.volume; save(); }
    if (el.hasAttribute("data-seek") && audio?.duration) audio.currentTime = Number(el.value) / 100 * audio.duration;
}
function onSubmit(event: Event) {
    const form = event.target as HTMLFormElement;
    if (!form.dataset.form) return;
    event.preventDefault();
    const f = new FormData(form);
    const val = (name: string) => String(f.get(name) || "").trim();
    const id = val("id") || uid();
    if (form.dataset.form === "event") {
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
        }
        if (activeSettingsTab === "Appearance") {
            prefs.accent = val("accent"); prefs.intensity = Number(val("intensity")); prefs.transparency = Number(val("transparency"));
            prefs.border = Number(val("border")); prefs.glow = f.has("glow"); prefs.font = val("font");
        } else if (activeSettingsTab === "Artwork") {
            prefs.artwork = val("artwork"); prefs.position = val("position"); prefs.fit = val("fit");
            prefs.slideshow = f.has("slideshow"); prefs.interval = Number(val("interval"));
        } else if (activeSettingsTab === "Behavior") {
            prefs.animations = f.has("animations"); prefs.boot = f.has("boot"); prefs.cityRotate = f.has("cityRotate"); prefs.layout = val("layout");
        } else if (activeSettingsTab === "Destinations") {
            prefs.mainTitle = val("mainTitle"); prefs.subtitle = val("subtitle"); prefs.destination = val("destination"); prefs.mainArt = val("mainArt");
            prefs.discordUrl = val("discordUrl"); prefs.cityArt = val("cityArt"); prefs.cityAlt = val("cityAlt"); renderCity();
        }
        save(); applyAppearance(); renderZones(new Date()); closeModal(); notify("Settings saved");
    }
}
export function tickFeatures(now: Date) {
    if (!root) return;
    renderCalendar(); renderZones(now); updatePlayer();
    const next = prefs.events.map(e => ({ event: e, at: new Date(e.date + "T" + e.time).getTime() }))
        .filter(e => e.at >= now.getTime()).sort((a, b) => a.at - b.at)[0];
    const upcoming = q("[data-upcoming]");
    if (upcoming && next) {
        const minutes = Math.max(1, Math.ceil((next.at - now.getTime()) / 60000));
        upcoming.textContent = next.event.title + " · " + (minutes >= 1440 ? Math.ceil(minutes / 1440) + "d" : minutes >= 60 ? Math.ceil(minutes / 60) + "h" : minutes + "m");
        upcoming.dataset.date = next.event.date;
    }
    if (prefs.slideshow && prefs.animations && !matchMedia("(prefers-reduced-motion: reduce)").matches && Date.now() - lastSlide > prefs.interval * 1000) stepArt(1);
    if (prefs.cityRotate && Date.now() - lastCity > 30000) { prefs.city = (prefs.city + 1) % 2; lastCity = Date.now(); renderCity(); }
}
export function mountFeatures(host: HTMLElement, close: () => void) {
    unmountFeatures(true);
    root = host; closeDashboard = close;
    generation++;
    const thisGeneration = generation;
    month = new Date(new Date().getFullYear(), new Date().getMonth(), 1); calendarKey = "";
    lastSlide = lastCity = Date.now();
    root.insertAdjacentHTML("beforeend", '<div class="reze-notice" data-notice role="status"></div>');
    const calendarHead = q(".reze-calendar .reze-panel-head");
    if (calendarHead) calendarHead.innerHTML = '<span>04 / CALENDAR</span><span><button data-action="month-prev" aria-label="Previous month">‹</button><button data-action="month-next" aria-label="Next month">›</button></span>';
    q(".reze-calendar-date")?.insertAdjacentHTML("afterend", '<button class="reze-upcoming" data-action="today" data-upcoming>Events</button>');
    q(".reze-hero-art")?.insertAdjacentHTML("beforeend", '<div class="reze-gallery-controls"><button data-action="prev-art" aria-label="Previous artwork">‹</button><button data-action="gallery" data-art-name>Gallery</button><button data-action="next-art" aria-label="Next artwork">›</button><button data-action="toggle-slide" aria-label="Toggle slideshow">Auto</button></div>');
    q(".reze-hero-art")?.insertAdjacentHTML("beforeend", '<button class="reze-daily" data-action="daily-view" data-daily></button>');
    q(".reze-topline")?.insertAdjacentHTML("beforeend", '<button class="reze-command-trigger" data-action="command-home" title="Command palette">⌘ / Ctrl K</button>');
    const discord = q(".reze-discord-mark");
    if (discord) discord.insertAdjacentHTML("beforeend", '<div class="reze-discord-status"><span>VENCORD · ' + (navigator.onLine ? "ONLINE" : "OFFLINE") + '</span><button data-action="discord">Open Discord ↗</button></div>');
    q(".reze-city .reze-panel-head")?.insertAdjacentHTML("beforeend", '<span><button data-action="city-next" aria-label="Next city">›</button><button data-action="city-toggle" aria-label="Toggle city rotation">Auto</button></span>');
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
            event.preventDefault(); palette();
        }
    };
    document.addEventListener("keydown", keyListener, true);
    applyAppearance(); renderCity(); renderCalendar(); renderZones(new Date()); renderPlayer();
    if (audio && !audio.paused) visualize();
    logLines = [];
    const lines = ["BOOT SIMULATION / REZE initializing", "Core interface .......... READY", "UI engine ............... READY", "Motion layer ............ " + (prefs.animations ? "ENABLED" : "DISABLED"), "Audio library ........... LOCAL", "Preferences ............. LOADED", "Dashboard ............... READY", "ACCESS GRANTED"];
    if (prefs.boot && prefs.animations && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
        let i = 0;
        bootTimer = window.setInterval(() => { if (i < lines.length) log(lines[i++]); else clearInterval(bootTimer); }, 220);
    } else lines.forEach(log);
    for (const art of prefs.uploads) {
        void media<Blob>(art.id).then(blob => {
            if (!blob || generation !== thisGeneration) return;
            urls.set(art.id, URL.createObjectURL(blob)); applyAppearance();
        }).catch(() => notify("Artwork storage is unavailable."));
    }
}
export function unmountFeatures(preserveAudio = false) {
    generation++;
    clearInterval(bootTimer);
    if (root) { root.removeEventListener("click", onClick); root.removeEventListener("change", onChange); root.removeEventListener("input", onInput); root.removeEventListener("submit", onSubmit); }
    if (keyListener) document.removeEventListener("keydown", keyListener, true);
    keyListener = undefined;
    closeModal();
    cancelAnimationFrame(audioFrame);
    if (!preserveAudio) {
        audio?.pause(); audio = undefined;
        source?.disconnect(); analyser?.disconnect(); void context?.close(); context = undefined; analyser = undefined; source = undefined;
        if (audioUrl) URL.revokeObjectURL(audioUrl);
        if (coverUrl) URL.revokeObjectURL(coverUrl);
        audioUrl = ""; coverUrl = ""; currentTrack = "";
    }
    urls.forEach(url => URL.revokeObjectURL(url)); urls.clear();
    root = undefined; closeDashboard = undefined;
}
