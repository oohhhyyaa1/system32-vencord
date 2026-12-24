import { SettingsRouter } from "@webpack/common";
import { startMotion, stopMotion } from "./motion";
import { mountFeatures, unmountFeatures, tickFeatures } from "./features";

let dashboard: HTMLElement | undefined;
let clockInterval: number | undefined;
let closeTimeout: number | undefined;
let lastSpaceAt = 0;
let keyHandler: ((event: KeyboardEvent) => void) | undefined;
let calendarDay = "";
let openedAt = 0;
let previousFocus: HTMLElement | null = null;
let eyeFrame = 0;

const pad = (value: number) => String(value).padStart(2, "0");

function updateLiveData() {
    if (!dashboard) return;
    const now = new Date();
    const time = dashboard.querySelector<HTMLElement>("[data-live-time]");
    const date = dashboard.querySelector<HTMLElement>("[data-live-date]");
    const weekday = dashboard.querySelector<HTMLElement>("[data-live-weekday]");

    if (time) time.textContent = `${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;
    if (date) date.textContent = now.toLocaleDateString(undefined, { month: "long", day: "2-digit", year: "numeric" }).toUpperCase();
    if (weekday) weekday.textContent = now.toLocaleDateString(undefined, { weekday: "long" }).toUpperCase();
    const elapsed = Math.max(0, Math.floor((Date.now() - openedAt) / 1000));
    const uptime = `${pad(Math.floor(elapsed / 3600))}:${pad(Math.floor(elapsed / 60) % 60)}:${pad(elapsed % 60)}`;
    dashboard.querySelectorAll<HTMLElement>("[data-uptime]").forEach(el => el.textContent = uptime);
    tickFeatures(now);

}

function makeDashboard() {
    const root = document.createElement("div");
    root.id = "reze-dashboard";
    root.innerHTML = `
      <div class="reze-noise"></div>
      <header class="reze-topline">
        <div class="reze-brand"><span class="reze-brand-mark">R</span><div><b>REZE</b><small>ULTIMATE INTERFACE // 1.0.1</small></div></div>
        <div class="reze-top-status"><i></i> DASHBOARD ACTIVE <span>LOCAL SESSION</span></div>
        <button class="reze-minimize" type="button" aria-label="Open Discord" data-enter>×</button>
      </header>
      <main class="reze-layout">
        <section class="reze-panel reze-hero">
          <div class="reze-panel-head"><span>01 / REZE</span><span>VISUAL FEED</span></div>
          <div class="reze-hero-art" role="img" aria-label="Dark anime portrait with red eyes"></div>
        </section>
        <section class="reze-panel reze-audio">
          <div class="reze-panel-head"><span>02 / AUDIO</span></div>
        </section>
        <section class="reze-panel reze-activity">
          <div class="reze-panel-head"><span>03 / DISCORD</span><span>CLIENT</span></div>
          <div class="reze-discord-mark" role="img" aria-label="Discord"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M20.317 4.3698a19.7913 19.7913 0 00-4.8851-1.5152.0741.0741 0 00-.0785.0371c-.211.3753-.4447.8648-.6083 1.2495-1.8447-.2762-3.68-.2762-5.4868 0-.1636-.3933-.4058-.8742-.6177-1.2495a.077.077 0 00-.0785-.037 19.7368 19.7368 0 00-4.8852 1.515.0699.0699 0 00-.0321.0277C.5334 9.0458-.319 13.5799.0992 18.0578a.0824.0824 0 00.0312.0561c2.0528 1.5076 4.0413 2.4228 5.9929 3.0294a.0777.0777 0 00.0842-.0276c.4616-.6304.8731-1.2952 1.226-1.9942a.076.076 0 00-.0416-.1057c-.6528-.2476-1.2793-.5495-1.8722-.8923a.0777.0777 0 01-.0076-.1277c.1258-.0943.2517-.1923.3718-.2914a.0743.0743 0 01.0776-.0105c3.9278 1.7933 8.18 1.7933 12.0614 0a.0739.0739 0 01.0785.0095c.1202.099.246.1981.3728.2924a.077.077 0 01-.0066.1276 12.2986 12.2986 0 01-1.873.8914.0766.0766 0 00-.0407.1067c.3604.6988.7688 1.3628 1.225 1.9932a.076.076 0 00.0842.0286c1.961-.6067 3.9496-1.5219 6.0023-3.0294a.0757.0757 0 00.0313-.0552c.5004-5.177-.8382-9.6739-3.5485-13.6604a.061.061 0 00-.0312-.0286zM8.02 15.3312c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9555-2.4189 2.157-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.9555 2.4189-2.1569 2.4189zm7.9748 0c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9554-2.4189 2.157-2.4189 1.2107 0 2.1756 1.0952 2.1567 2.419 0 1.3332-.9466 2.4189-2.1568 2.4189Z"/></svg></div>
        </section>
        <section class="reze-panel reze-calendar">
          <div class="reze-panel-head"><span>04 / CALENDAR</span><span>LOCAL DATE</span></div>
          <div class="reze-calendar-title"><b data-calendar-month>MONTH YEAR</b><span data-live-weekday>DAY</span></div>
          <div class="reze-calendar-grid" data-calendar></div>
          <div class="reze-calendar-date"><b data-live-time>00:00:00</b><span data-live-date>DATE</span></div>
        </section>
        <section class="reze-panel reze-log">
          <div class="reze-panel-head"><span>05 / SYSTEM LOG</span><span>BOOT SEQUENCE</span></div>
          <div class="reze-log-body"><div class="reze-log-art"><div class="reze-log-eye">◉</div><span>REZE // CORE</span></div><div class="reze-terminal" role="log" aria-label="Session log"></div></div>
        </section>
        <section class="reze-panel reze-links">
          <div class="reze-panel-head"><span>06 / QUICK ACCESS</span><span>SHORTCUTS</span></div>
          <div class="reze-link-grid">
            <button type="button" data-enter><b>01</b><span>DISCORD</span><small>OPEN CHAT ↗</small></button>
            <button type="button" data-settings><b>02</b><span>SETTINGS</span><small>CLIENT CONFIG</small></button>
            <a href="https://docs.vencord.dev/" target="_blank" rel="noreferrer"><b>03</b><span>DOCS</span><small>VENCORD ↗</small></a>
            <a href="https://github.com/oohhhyyaa1/system32-vencord" target="_blank" rel="noreferrer"><b>04</b><span>GITHUB</span><small>SOURCE CODE ↗</small></a>
          </div>
        </section>
        <section class="reze-panel reze-world">
          <div class="reze-panel-head"><span>07 / WORLD CLOCK</span><span>LOCAL</span></div>
          <div class="reze-world-clock"><div><small>LOCAL TIME</small><b data-world-local>--:--</b><span>YOUR DEVICE</span></div><div><small>UTC</small><b data-world-utc>--:--</b><span>UNIVERSAL</span></div></div>
          <div class="reze-world-map"><span>●</span><i></i><i></i><i></i></div>
        </section>
        <button class="reze-panel reze-enter" type="button" data-action="mainframe">
          <span class="reze-panel-head"><span>08 / MAINFRAME</span><span>READY ↗</span></span>
          <span class="reze-enter-title">ENTER DISCORD <b>↗</b></span>
          <span class="reze-enter-sub">RETURN TO YOUR MESSAGES AND SERVERS</span>
          <span class="reze-enter-hint">CLICK HERE OR DOUBLE-TAP SPACE</span>
        </button>
        <section class="reze-panel reze-city">
          <div class="reze-panel-head"><span>09 / CITY FEED</span><span>CAM 01</span></div>
          <div class="reze-city-art" role="img" aria-label="Night city with illuminated trees"></div>
        </section>
        <section class="reze-panel reze-eyes">
          <div class="reze-panel-head"><span>11 / EYE FEED</span><button type="button" data-eye-next aria-label="Switch eye artwork">NEXT ↗</button></div>
          <div class="reze-eye-art" role="img" aria-label="Anime eye close-up"></div>
        </section>
        <section class="reze-panel reze-resources">
          <div class="reze-panel-head"><span>10 / RESOURCES</span><span>LOCAL</span></div>
          <div class="reze-data-lines"><div><span>CPU THREADS</span><b data-cpu>—</b></div><div><span>JS HEAP</span><b data-mem>—</b></div><div><span>HEAP LIMIT</span><b data-heap-limit>—</b></div><div><span>BROWSER NETWORK</span><b data-network>—</b></div><div><span>PLUGIN UPTIME</span><b data-uptime>00:00:00</b></div></div>
        </section>
      </main>
      <footer class="reze-footer"><span>REZE INTERFACE <small>LOCAL WORKSPACE</small></span><span>CPU <b data-cpu>—</b></span><span>JS HEAP <b data-mem>—</b></span><span>NET <b data-network>—</b></span><span>UPTIME <b data-uptime>00:00:00</b></span><span class="reze-footer-date">EST. 2026</span></footer>
    `;
    root.querySelectorAll("[data-enter]").forEach(button => button.addEventListener("click", hideDashboard));
    root.querySelector("[data-settings]")?.addEventListener("click", () => {
        hideDashboard();
        SettingsRouter.openUserSettings();
    });
    root.querySelector("[data-eye-next]")?.addEventListener("click", () => {
        eyeFrame = (eyeFrame + 1) % 2;
        root.querySelector(".reze-eyes")?.classList.toggle("alternate", eyeFrame === 1);
    });
    root.querySelector(".reze-eyes")?.classList.toggle("alternate", eyeFrame === 1);
    return root;
}

function startLiveClock() {
    window.clearInterval(clockInterval);
    const tick = () => {
        updateLiveData();
        if (!dashboard) return;
        const now = new Date();
        const local = dashboard.querySelector<HTMLElement>("[data-world-local]");
        const utc = dashboard.querySelector<HTMLElement>("[data-world-utc]");
        if (local) local.textContent = now.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit", hour12: false });
        if (utc) utc.textContent = now.toISOString().slice(11, 16);
        const mem = dashboard.querySelectorAll<HTMLElement>("[data-mem]");
        const cpu = dashboard.querySelectorAll<HTMLElement>("[data-cpu]");
        const network = dashboard.querySelectorAll<HTMLElement>("[data-network]");
        const memory = (performance as Performance & { memory?: { usedJSHeapSize: number; jsHeapSizeLimit: number } }).memory;
        cpu.forEach(el => el.textContent = navigator.hardwareConcurrency ? `${navigator.hardwareConcurrency} THREADS` : "N/A");
        mem.forEach(el => el.textContent = memory ? `${Math.round(memory.usedJSHeapSize / 1048576)} MB` : "N/A");
        dashboard.querySelectorAll<HTMLElement>("[data-heap-limit]").forEach(el => el.textContent = memory?.jsHeapSizeLimit ? `${Math.round(memory.jsHeapSizeLimit / 1048576)} MB` : "N/A");
        network.forEach(el => el.textContent = navigator.onLine ? "ONLINE" : "OFFLINE");
    };
    tick();
    clockInterval = window.setInterval(tick, 1000);
}

function showDashboard() {
    window.clearTimeout(closeTimeout);
    if (dashboard?.isConnected) {
        dashboard.classList.remove("is-closing");
        dashboard.classList.add("is-visible");
        startMotion(dashboard);
        startLiveClock();
        return;
    }
    dashboard = makeDashboard();
    calendarDay = "";
    previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    dashboard.setAttribute("role", "dialog");
    dashboard.setAttribute("aria-modal", "true");
    dashboard.setAttribute("aria-label", "REZE dashboard");
    dashboard.tabIndex = -1;
    document.body.appendChild(dashboard);
    mountFeatures(dashboard, hideDashboard);
    startMotion(dashboard);
    dashboard.focus();
    requestAnimationFrame(() => dashboard?.classList.add("is-visible"));
    startLiveClock();
}

function hideDashboard() {
    if (!dashboard?.isConnected) return;
    dashboard.classList.remove("is-visible");
    dashboard.classList.add("is-closing");
    window.clearInterval(clockInterval);
    stopMotion();
    previousFocus?.focus();
    closeTimeout = window.setTimeout(() => {
        unmountFeatures(true);
        dashboard?.remove();
        dashboard = undefined;
    }, 380);
}

function isTypingTarget(target: EventTarget | null) {
    if (!(target instanceof HTMLElement)) return false;
    return Boolean(target.closest("input, textarea, select, button, a, [contenteditable]:not([contenteditable='false']), [role='textbox'], [role='button']"));
}

export function startDashboard() {
    if (!openedAt) openedAt = Date.now();
    showDashboard();
    if (keyHandler) return;
    keyHandler = event => {
        if (dashboard?.isConnected && !dashboard.classList.contains("is-closing")) {
            if (document.querySelector(".reze-dialog[open]")) return;
            if (event.key === "Escape") { event.preventDefault(); hideDashboard(); return; }
            if (event.key === "Tab") {
                const focusable = Array.from(dashboard.querySelectorAll<HTMLElement>("button:not(:disabled), a[href], input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex='0']"))
                    .filter(el => el.getClientRects().length > 0);
                if (!focusable.length) { event.preventDefault(); dashboard.focus(); return; }
                const first = focusable[0], last = focusable[focusable.length - 1];
                if (event.shiftKey && (document.activeElement === first || document.activeElement === dashboard) ||
                    !event.shiftKey && document.activeElement === last) {
                    event.preventDefault(); (event.shiftKey ? last : first).focus();
                }
                return;
            }
        }
        if (event.code !== "Space" || event.repeat || event.altKey || event.ctrlKey || event.metaKey || isTypingTarget(event.target)) return;
        const now = performance.now();
        if (now - lastSpaceAt < 360) {
            event.preventDefault();
            lastSpaceAt = 0;
            if (dashboard?.isConnected) hideDashboard();
            else showDashboard();
        } else {
            lastSpaceAt = now;
        }
    };
    document.addEventListener("keydown", keyHandler);
}

export function stopDashboard() {
    stopMotion();
    unmountFeatures();
    window.clearInterval(clockInterval);
    window.clearTimeout(closeTimeout);
    if (keyHandler) document.removeEventListener("keydown", keyHandler);
    keyHandler = undefined;
    dashboard?.remove();
    dashboard = undefined;
    lastSpaceAt = 0;
    openedAt = 0;
    calendarDay = "";
}
