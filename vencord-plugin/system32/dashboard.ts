let dashboard: HTMLElement | undefined;
let clockInterval: number | undefined;
let closeTimeout: number | undefined;
let lastSpaceAt = 0;
let keyHandler: ((event: KeyboardEvent) => void) | undefined;

const pad = (value: number) => String(value).padStart(2, "0");

function updateLiveData() {
    if (!dashboard) return;
    const now = new Date();
    const time = dashboard.querySelector<HTMLElement>("[data-live-time]");
    const date = dashboard.querySelector<HTMLElement>("[data-live-date]");
    const weekday = dashboard.querySelector<HTMLElement>("[data-live-weekday]");
    const calendar = dashboard.querySelector<HTMLElement>("[data-calendar]");
    const session = dashboard.querySelector<HTMLElement>("[data-session-time]");

    if (time) time.textContent = `${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;
    if (date) date.textContent = now.toLocaleDateString(undefined, { month: "long", day: "2-digit", year: "numeric" }).toUpperCase();
    if (weekday) weekday.textContent = now.toLocaleDateString(undefined, { weekday: "long" }).toUpperCase();
    if (session) session.textContent = now.toLocaleTimeString(undefined, { hour12: false });

    if (calendar) {
        const year = now.getFullYear();
        const month = now.getMonth();
        const firstDay = new Date(year, month, 1).getDay();
        const days = new Date(year, month + 1, 0).getDate();
        const labels = ["SU", "MO", "TU", "WE", "TH", "FR", "SA"];
        calendar.innerHTML = labels.map(label => `<span class="reze-day-label">${label}</span>`).join("");
        for (let i = 0; i < firstDay; i++) calendar.insertAdjacentHTML("beforeend", '<span class="reze-day reze-empty"></span>');
        for (let day = 1; day <= days; day++) {
            const current = day === now.getDate();
            calendar.insertAdjacentHTML("beforeend", `<span class="reze-day ${current ? "is-today" : ""}">${pad(day)}</span>`);
        }
        const monthLabel = dashboard.querySelector<HTMLElement>("[data-calendar-month]");
        if (monthLabel) monthLabel.textContent = now.toLocaleDateString(undefined, { month: "long", year: "numeric" }).toUpperCase();
    }
}

function makeDashboard() {
    const root = document.createElement("div");
    root.id = "reze-dashboard";
    root.innerHTML = `
      <div class="reze-noise"></div>
      <header class="reze-topline">
        <div class="reze-brand"><span class="reze-brand-mark">R</span><div><b>REZE</b><small>ULTIMATE INTERFACE // 01.0.0</small></div></div>
        <div class="reze-top-status"><i></i> SYSTEM ONLINE <span>LOCAL SESSION</span></div>
        <button class="reze-minimize" type="button" aria-label="Open Discord" data-enter>×</button>
      </header>
      <main class="reze-layout">
        <section class="reze-panel reze-hero">
          <div class="reze-panel-head"><span>01 / CORE</span><span>REZE.SYS</span></div>
          <div class="reze-hero-art"><div class="reze-orbit orbit-one"></div><div class="reze-orbit orbit-two"></div><div class="reze-hero-sigil">零</div><div class="reze-hero-copy"><small>WELCOME BACK</small><h1>REZE<span>.</span></h1><p>YOUR SPACE. YOUR SIGNAL.</p></div></div>
          <div class="reze-hero-foot"><span><i></i> ALL SYSTEMS OPERATIONAL</span><span>ACCESS GRANTED <b>↗</b></span></div>
        </section>
        <section class="reze-panel reze-audio">
          <div class="reze-panel-head"><span>02 / AUDIO VISUALIZER</span><span>LIVE</span></div>
          <div class="reze-audio-body"><div class="reze-album"><span>REZE</span></div><div class="reze-track"><small>NOW PLAYING // AMBIENCE</small><b>Silence in the Red</b><span>LOCAL INTERFACE SOUNDTRACK</span><div class="reze-wave">${Array.from({length:42},(_,i)=>`<i style="--h:${12+((i*17)%35)}px;--d:${(i%9)*.08}s"></i>`).join("")}</div></div></div>
          <div class="reze-audio-foot"><span>◀</span><span class="reze-play">Ⅱ</span><span>▶</span><div class="reze-volume"><i></i></div><small>VISUAL</small></div>
        </section>
        <section class="reze-panel reze-activity">
          <div class="reze-panel-head"><span>03 / CURRENT ACTIVITY</span><span>CLIENT</span></div>
          <div class="reze-activity-main"><div class="reze-app-icon">◈</div><div><b>Discord</b><small>Community / Messages</small></div></div>
          <div class="reze-data-lines"><div><span>CLIENT</span><b>VENCORD</b></div><div><span>MODE</span><b>READY</b></div><div><span>SESSION</span><b data-session-time>--:--:--</b></div></div>
          <div class="reze-progress-label"><span>INTERFACE STATUS</span><b>100%</b></div><div class="reze-progress"><i></i></div>
        </section>
        <section class="reze-panel reze-calendar">
          <div class="reze-panel-head"><span>04 / CALENDAR</span><span>LOCAL DATE</span></div>
          <div class="reze-calendar-title"><b data-calendar-month>MONTH YEAR</b><span data-live-weekday>DAY</span></div>
          <div class="reze-calendar-grid" data-calendar></div>
          <div class="reze-calendar-date"><b data-live-time>00:00:00</b><span data-live-date>DATE</span></div>
        </section>
        <section class="reze-panel reze-log">
          <div class="reze-panel-head"><span>05 / SYSTEM LOG</span><span>BOOT SEQUENCE</span></div>
          <div class="reze-log-body"><div class="reze-log-art"><div class="reze-log-eye">◉</div><span>REZE // CORE</span></div><div class="reze-terminal"><p><i>&gt;&gt;</i> Initializing Reze Interface...</p><p><i>&gt;&gt;</i> Loading modules</p><p class="indent">Core System ............. <b>[ OK ]</b></p><p class="indent">UI Engine ............... <b>[ OK ]</b></p><p class="indent">Motion Service .......... <b>[ OK ]</b></p><p class="indent">Audio Visualizer ........ <b>[ OK ]</b></p><p class="indent">Discord Bridge .......... <b>[ OK ]</b></p><p class="indent">Theme Engine ............ <b>[ OK ]</b></p><p class="terminal-good">&gt;&gt; All systems operational</p><p class="terminal-good">&gt;&gt; Welcome back.</p><p class="terminal-access">&gt;&gt; ACCESS GRANTED</p></div></div>
        </section>
        <section class="reze-panel reze-links">
          <div class="reze-panel-head"><span>06 / QUICK ACCESS</span><span>SHORTCUTS</span></div>
          <div class="reze-link-grid">
            <div><b>01</b><span>DISCORD</span><small>OPEN CHAT ↗</small></div>
            <div><b>02</b><span>SETTINGS</span><small>CLIENT CONFIG</small></div>
            <div><b>03</b><span>COMMUNITY</span><small>SERVER SPACE</small></div>
            <div><b>04</b><span>GITHUB</span><small>SOURCE CODE ↗</small></div>
          </div>
        </section>
        <section class="reze-panel reze-world">
          <div class="reze-panel-head"><span>07 / WORLD CLOCK</span><span>LOCAL</span></div>
          <div class="reze-world-clock"><div><small>LOCAL TIME</small><b data-world-local>--:--</b><span>YOUR DEVICE</span></div><div><small>UTC</small><b data-world-utc>--:--</b><span>UNIVERSAL</span></div></div>
          <div class="reze-world-map"><span>●</span><i></i><i></i><i></i></div>
        </section>
        <button class="reze-panel reze-enter" type="button" data-enter>
          <span class="reze-panel-head"><span>08 / MAINFRAME</span><span>READY ↗</span></span>
          <span class="reze-enter-title">ENTER DISCORD <b>↗</b></span>
          <span class="reze-enter-sub">RETURN TO YOUR MESSAGES AND SERVERS</span>
          <span class="reze-enter-hint">CLICK HERE OR DOUBLE-TAP SPACE</span>
        </button>
      </main>
      <footer class="reze-footer"><span>REZE INTERFACE <small>ALL SYSTEMS OPERATIONAL</small></span><span>CPU <b>--</b></span><span>MEM <b>--</b></span><span>NETWORK <b>CONNECTED</b></span><span>UPTIME <b data-session-time>--:--:--</b></span><span class="reze-footer-date">EST. 2026</span></footer>
    `;
    root.querySelectorAll("[data-enter]").forEach(button => button.addEventListener("click", hideDashboard));
    return root;
}

function startLiveClock() {
    window.clearInterval(clockInterval);
    updateLiveData();
    clockInterval = window.setInterval(() => {
        updateLiveData();
        if (!dashboard) return;
        const now = new Date();
        const local = dashboard.querySelector<HTMLElement>("[data-world-local]");
        const utc = dashboard.querySelector<HTMLElement>("[data-world-utc]");
        if (local) local.textContent = now.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit", hour12: false });
        if (utc) utc.textContent = now.toISOString().slice(11, 16);
    }, 1000);
}

function showDashboard() {
    window.clearTimeout(closeTimeout);
    if (dashboard?.isConnected) {
        dashboard.classList.remove("is-closing");
        dashboard.classList.add("is-visible");
        startLiveClock();
        return;
    }
    dashboard = makeDashboard();
    document.body.appendChild(dashboard);
    requestAnimationFrame(() => dashboard?.classList.add("is-visible"));
    startLiveClock();
}

function hideDashboard() {
    if (!dashboard?.isConnected) return;
    dashboard.classList.remove("is-visible");
    dashboard.classList.add("is-closing");
    window.clearInterval(clockInterval);
    closeTimeout = window.setTimeout(() => {
        dashboard?.remove();
        dashboard = undefined;
    }, 380);
}

function isTypingTarget(target: EventTarget | null) {
    if (!(target instanceof HTMLElement)) return false;
    return Boolean(target.closest("input, textarea, select, [contenteditable='true'], [role='textbox']"));
}

export function startDashboard() {
    showDashboard();
    if (keyHandler) return;
    keyHandler = event => {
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
    window.clearInterval(clockInterval);
    window.clearTimeout(closeTimeout);
    if (keyHandler) document.removeEventListener("keydown", keyHandler);
    keyHandler = undefined;
    dashboard?.remove();
    dashboard = undefined;
    lastSpaceAt = 0;
}
