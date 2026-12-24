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
        stdin: { contents: 'import { startDashboard } from "./dashboard"; startDashboard();', resolveDir: plugin, loader: "ts" },
        bundle: true, write: false, format: "iife", nodePaths: [path.join(source, "node_modules")],
        plugins: [{
            name: "settings-stub",
            setup(build) {
                build.onResolve({ filter: /^@webpack\/common$/ }, () => ({ path: "common", namespace: "stub" }));
                build.onLoad({ filter: /.*/, namespace: "stub" }, () => ({ contents: "export const SettingsRouter = { openUserSettings() {} };" }));
            }
        }]
    });
    const css = ["style.css", "dashboard.css", "layout.css", "art.css", "fonts.css", "features.css"]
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
        page.on("pageerror", error => errors.push(String(error)));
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
        console.log("Geometry:", JSON.stringify(geometry));
        await page.screenshot({ path: path.join(__dirname, "..", "screenshots", "reze-redesign-preview.png") });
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
        await page.click(".reze-dialog-head button");
        await page.click('[data-action="gallery"]');
        await page.waitForSelector(".reze-thumb");
        await page.click('[data-action="favorite"]');
        console.log("Event persistence and gallery controls OK.");
        console.log("Palette and calendar form OK. Page errors:", errors);
        await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 1 });
        console.log("Mobile:", await page.evaluate(() => {
            const grid = document.querySelector(".reze-layout");
            return { width: grid.clientWidth, scrollWidth: grid.scrollWidth, height: grid.clientHeight };
        }));
        if (errors.length) process.exitCode = 1;
    } finally { await browser.close(); server.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
