// Headless smoke test. Set VENCORD_SOURCE to a Vencord checkout with dependencies installed.
const fs = require("node:fs");
const path = require("node:path");
const { createRequire } = require("node:module");
const http = require("node:http");
const source = process.env.VENCORD_SOURCE;
if (!source) throw new Error("Set VENCORD_SOURCE to the Vencord checkout.");
const hostRequire = createRequire(path.join(source, "package.json"));
const esbuild = hostRequire("esbuild");
const puppeteer = hostRequire("puppeteer-core");
const plugin = path.join(__dirname, "system32");
const chrome = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const executablePath = process.env.REZE_BROWSER || (fs.existsSync(chrome) ? chrome : "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe");

(async () => {
    const bundle = await esbuild.build({
        stdin: { contents: 'import { startDashboard, stopDashboard } from "./dashboard"; Object.assign(window, { rezeTestStart: startDashboard, rezeTestStop: stopDashboard }); startDashboard();', resolveDir: plugin, loader: "ts" },
        bundle: true, write: false, format: "iife", nodePaths: [path.join(source, "node_modules")],
        plugins: [{
            name: "settings-stub",
            setup(build) {
                build.onResolve({ filter: /^@webpack\/common$/ }, () => ({ path: "common", namespace: "stub" }));
                build.onLoad({ filter: /.*/, namespace: "stub" }, () => ({ contents: "export const SettingsRouter = { openUserSettings() {} };" }));
            }
        }]
    });
    const css = ["style.css", "dashboard.css", "layout.css", "art.css", "fonts.css", "features.css", "polish.css"]
        .map(f => fs.readFileSync(path.join(plugin, f), "utf8")).join("\n");
    const browser = await puppeteer.launch({
        executablePath, headless: true,
        args: ["--no-sandbox", "--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"]
    });
    const server = http.createServer((_, res) => { res.setHeader("Content-Type", "text/html"); res.end("<!doctype html><html><body></body></html>"); });
    await new Promise(resolve => server.listen(0, "127.0.0.1", resolve));
    try {
        const page = await browser.newPage();
        const errors = [];
        page.on("pageerror", error => { errors.push(String(error)); console.error(error); });
        await page.setViewport({ width: 1920, height: 1080, deviceScaleFactor: 1 });
        await page.goto("http://127.0.0.1:" + server.address().port);
        await page.setContent("<!doctype html><html><head><style>" + css + "</style></head><body><script>" + bundle.outputFiles[0].text.replace(/<\/script/gi, "<\\/script") + "</script></body></html>");
        await new Promise(resolve => setTimeout(resolve, 1200));
        const geometry = await page.evaluate(() => {
            const root = document.querySelector("#reze-dashboard");
            const panels = [...root.querySelectorAll(".reze-panel")].map(el => {
                const r = el.getBoundingClientRect();
                return { name: el.className, x: r.x, y: r.y, width: r.width, height: r.height };
            });
            return { viewport: [innerWidth, innerHeight], root: [root.clientWidth, root.clientHeight, root.scrollWidth, root.scrollHeight], panels };
        });
        if (geometry.root[2] > geometry.root[0] + 1 || geometry.root[3] > geometry.root[1] + 1) throw new Error("Dashboard overflows at desktop size.");
        if (process.env.REZE_SCREENSHOT) await page.screenshot({ path: process.env.REZE_SCREENSHOT });
        await page.keyboard.down("Control"); await page.keyboard.press("k"); await page.keyboard.up("Control");
        await page.waitForSelector("[data-command-search]");
        await page.type("[data-command-search]", "calendar events");
        await page.keyboard.press("Enter");
        await page.waitForSelector('[data-action="new-event"]');
        await page.click('[data-action="new-event"]');
        await page.waitForSelector('[data-form="event"]');
        await page.type('[name="title"]', "Test event");
        await page.click('[data-form="event"] button');
        await page.waitForSelector('[data-action="edit-event"]');
        const stored = await page.evaluate(() => JSON.parse(localStorage.getItem("reze.interface.preferences.v1")).events.length);
        if (stored !== 1) throw new Error("Calendar persistence failed.");
        await page.click('[data-action="edit-event"]');
        await page.$eval('[data-form="event"] [name="title"]', el => el.value = "");
        await page.type('[data-form="event"] [name="title"]', "Edited event");
        await page.click('[data-form="event"] button');
        await page.waitForSelector('[data-action="delete-event"]');
        await page.click('[data-action="delete-event"]');
        const remaining = await page.evaluate(() => JSON.parse(localStorage.getItem("reze.interface.preferences.v1")).events.length);
        if (remaining !== 0) throw new Error("Calendar deletion failed.");
        await page.click(".reze-dialog-head button");
        await page.click('[data-action="gallery"]');
        await page.waitForSelector(".reze-thumb");
        const webp = await page.$eval(".reze-thumb", el => getComputedStyle(el).backgroundImage.includes("data:image/webp;base64,"));
        if (!webp) throw new Error("Built-in gallery thumbnail is not WebP.");
        await page.click('[data-action="favorite"]');
        await page.select('[data-gallery-filter]', "favorites");
        if (await page.$$eval('[data-gallery-list] [data-action="favorite"]', els => els.length) !== 1) throw new Error("Favorite filter failed.");
        await page.type('[data-gallery-search]', "no-such-artwork");
        await page.waitForFunction(() => document.querySelector('[data-gallery-list]')?.textContent.includes("No matching"));
        await page.focus('[data-gallery-search]');
        await page.keyboard.down("Control"); await page.keyboard.press("a"); await page.keyboard.up("Control");
        await page.keyboard.press("Backspace");
        await page.select('[data-gallery-filter]', "all");
        const scrollStyle = await page.evaluate(() => {
            const root = document.querySelector("#reze-dashboard");
            const scrollers = [...root.querySelectorAll("*")].filter(el => {
                const s = getComputedStyle(el);
                return /(auto|scroll)/.test(s.overflowY + " " + s.overflowX);
            });
            return scrollers.filter(el => getComputedStyle(el).scrollbarWidth !== "none").map(el => el.className);
        });
        if (scrollStyle.length) throw new Error("Visible REZE scrollbars: " + scrollStyle.join(", "));
        const body = await page.$(".reze-dialog-body");
        const box = await body.boundingBox();
        await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
        await page.mouse.wheel({ deltaY: 450 });
        await page.waitForFunction(() => document.querySelector(".reze-dialog-body").scrollTop > 0);
        await page.$eval(".reze-dialog-body", el => { el.tabIndex = 0; el.focus(); el.scrollTop = 0; });
        await page.keyboard.press("PageDown");
        await page.waitForFunction(() => document.querySelector(".reze-dialog-body").scrollTop > 0);
        console.log("Event persistence and gallery controls OK.");
        console.log("Palette and calendar form OK. Page errors:", errors);
        await page.click(".reze-dialog-head button");
        await page.click('[data-action="layout"]');
        await page.select('[data-layout-mode]', "productivity");
        await page.waitForSelector(".reze-notes:not([hidden])");
        await page.click(".reze-dialog-head button");
        await page.click('.reze-notes [data-action="notes"]');
        await page.click('[data-action="new-note"]');
        await page.type('[data-note-field="title"]', "Preview note");
        await page.click(".reze-dialog-head button");
        await page.click('[data-action="settings"]');
        await page.click('[data-action="settings-tab"][data-id="Discord wallpaper"]');
        await page.select('[name="discordBackground"]', "reze");
        await page.click('[data-form="settings"] button:last-child');
        await page.waitForSelector("html.reze-discord-background");
        await page.click('[data-action="layout"]');
        await page.select('[data-layout-mode]', "cinematic");
        await page.click(".reze-dialog-head button");
        await page.click('[data-action="gallery"]');
        const artInput = await page.waitForSelector('[data-upload="art"]');
        await artInput.uploadFile(path.join(__dirname, "art", "web", "jx566m.jpg"));
        await page.waitForSelector('[data-action="delete-art"]');
        await page.click('[data-action="delete-art"]');
        await page.click('[data-action="confirm-delete-art"]');
        await page.waitForSelector('[data-gallery-list]');
        await page.waitForFunction(() => !document.querySelector('[data-action="delete-art"]'));
        await page.click(".reze-dialog-head button");
        const audioFixture = process.env.REZE_TEST_AUDIO || "C:\\Windows\\Media\\Alarm01.wav";
        if (fs.existsSync(audioFixture)) {
            await page.click('[data-action="library"]');
            const input = await page.waitForSelector('[data-upload="audio"]');
            await input.uploadFile(audioFixture);
            await page.waitForSelector('[data-action="play-track"]');
            await page.click('[data-action="play-track"]');
            await page.waitForFunction(() => document.querySelector("[data-track-title]")?.textContent !== "No track selected");
            await page.waitForFunction(() => document.querySelector('[data-action="play"]')?.textContent === "Ⅱ");
            await page.$eval("[data-seek]", el => { el.value = "30"; el.dispatchEvent(new Event("input", { bubbles: true })); });
            await page.$eval("[data-volume]", el => { el.value = ".4"; el.dispatchEvent(new Event("input", { bubbles: true })); });
            await page.click('[data-action="shuffle"]');
            await page.click('[data-action="repeat"]');
            await page.click('[data-action="play"]');
            await page.waitForFunction(() => document.querySelector('[data-action="play"]')?.textContent === "▶");
            await page.click('[data-action="library"]');
            await page.click('[data-action="new-playlist"]');
            await page.type('[data-form="playlist"] [name="name"]', "Test queue");
            await page.click('[data-form="playlist"] button');
            await page.waitForSelector('[data-action="edit-playlist"]:not(:disabled)');
            await page.click('[data-action="delete-track"]');
            await page.waitForFunction(() => !document.querySelector('[data-action="delete-track"]'));
            await page.click(".reze-dialog-head button");
            console.log("Local artwork and audio library interactions OK.");
        } else console.log("Audio fixture unavailable; playback test skipped.");
        for (const [width, height] of [[1920,1080],[1600,900],[1440,900],[1366,768],[1280,720],[1024,768],[768,1024],[600,900],[390,844],[360,800]]) {
            await page.setViewport({ width, height, deviceScaleFactor: 1 });
            const result = await page.evaluate(() => {
                const grid = document.querySelector(".reze-layout");
                const panels = [...grid.querySelectorAll(".reze-panel")].filter(el => !el.hidden && getComputedStyle(el).display !== "none");
                const rects = panels.map(el => ({ name: el.className, r: el.getBoundingClientRect() }));
                const overlaps = [];
                const clippedControls = [];
                for (const panel of panels) {
                    const bounds = panel.getBoundingClientRect();
                    for (const control of panel.querySelectorAll("button, input, select")) {
                        const r = control.getBoundingClientRect();
                        if (r.width && r.height && (r.left < bounds.left - 1 || r.right > bounds.right + 1 || r.top < bounds.top - 1 || r.bottom > bounds.bottom + 1))
                            clippedControls.push(panel.className + " / " + (control.getAttribute("aria-label") || control.textContent));
                    }
                }
                for (let i = 0; i < rects.length; i++) for (let j = i + 1; j < rects.length; j++) {
                    const a = rects[i].r, b = rects[j].r;
                    if (Math.min(a.right,b.right) - Math.max(a.left,b.left) > 1 && Math.min(a.bottom,b.bottom) - Math.max(a.top,b.top) > 1)
                        overlaps.push(rects[i].name + " / " + rects[j].name);
                }
                return { width: grid.clientWidth, scrollWidth: grid.scrollWidth, height: grid.clientHeight, scrollHeight: grid.scrollHeight, panels: panels.length, overlaps, clippedControls,
                    details: overlaps.length ? rects.map(({name,r}) => [name, r.x, r.y, r.width, r.height]) : undefined };
            });
            console.log(width + "x" + height, JSON.stringify(result));
            if (result.scrollWidth > result.width + 1 || result.overlaps.length || result.clippedControls.length || result.panels !== 11) throw new Error("Invalid layout at " + width + "x" + height);
        }
        await page.click('[data-action="gallery"]');
        const mobileBody = await page.waitForSelector(".reze-dialog-body");
        const mobileBox = await mobileBody.boundingBox();
        const cdp = await page.createCDPSession();
        await cdp.send("Emulation.setTouchEmulationEnabled", { enabled: true });
        const x = Math.round(mobileBox.x + mobileBox.width / 2);
        const y = Math.round(mobileBox.y + mobileBox.height * .75);
        await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x, y }] });
        for (let i = 1; i <= 5; i++)
            await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x, y: y - i * 24 }] });
        await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
        await page.waitForFunction(() => document.querySelector(".reze-dialog-body").scrollTop > 0);
        await cdp.send("Emulation.setTouchEmulationEnabled", { enabled: false });
        await cdp.detach();
        await page.keyboard.press("Escape");
        await page.waitForSelector(".reze-dialog", { hidden: true });
        await page.keyboard.press("Escape");
        await page.waitForSelector("#reze-dashboard", { hidden: true });
        await page.keyboard.press("Space"); await page.keyboard.press("Space");
        await page.waitForSelector("#reze-dashboard");
        await page.evaluate(() => window.rezeTestStop());
        await page.waitForFunction(() => !document.querySelector("#reze-dashboard") && !document.querySelector(".reze-webgl"));
        await page.evaluate(() => window.rezeTestStart());
        await page.waitForSelector("#reze-dashboard");
        await page.evaluate(() => window.rezeTestStop());
        const migration = await browser.newPage();
        migration.on("pageerror", error => { errors.push(String(error)); console.error(error); });
        await migration.evaluateOnNewDocument(() => {
            localStorage.setItem("reze.interface.preferences.v1", JSON.stringify({
                accent: "#dd3355", volume: 0.25, layout: "focus", events: [],
                shortcuts: [], futureSetting: "preserve"
            }));
        });
        await migration.goto("http://127.0.0.1:" + server.address().port);
        await migration.setContent("<!doctype html><html><head><style>" + css + "</style></head><body><script>" + bundle.outputFiles[0].text.replace(/<\/script/gi, "<\\/script") + "</script></body></html>");
        await migration.waitForSelector("#reze-dashboard.reze-focus-layout");
        await migration.click('[data-action="toggle-slide"]').catch(() => migration.evaluate(() => {
            document.querySelector('[data-action="layout"]').click();
        }));
        const preserved = await migration.evaluate(() => JSON.parse(localStorage.getItem("reze.interface.preferences.v1")));
        if (preserved.futureSetting !== "preserve" || preserved.volume !== 0.25) throw new Error("Legacy preferences were not preserved.");
        await migration.close();
        console.log("Legacy preference migration OK.");
        if (errors.length) throw new Error(errors.join("\n"));
        if (errors.length) process.exitCode = 1;
    } finally { await browser.close(); server.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
