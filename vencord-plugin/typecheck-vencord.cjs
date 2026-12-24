// Check the active plugin with the host's TypeScript configuration and dependencies.
const fs = require("node:fs");
const path = require("node:path");
const { spawnSync } = require("node:child_process");
const host = process.env.VENCORD_SOURCE;
if (!host || !fs.existsSync(path.join(host, "tsconfig.json"))) {
    console.error("Set VENCORD_SOURCE to an installed Vencord checkout.");
    process.exit(1);
}
const root = path.resolve(host);
const plugins = path.join(root, "src", "userplugins");
fs.mkdirSync(plugins, { recursive: true });
const temporary = fs.mkdtempSync(path.join(plugins, "rezeTypecheck"));
try {
    fs.cpSync(path.join(__dirname, "system32"), temporary, { recursive: true });
    const tsc = require.resolve("typescript/bin/tsc", { paths: [root] });
    const result = spawnSync(process.execPath, [tsc, "--noEmit", "--project", path.join(root, "tsconfig.json")], { cwd: root, stdio: "inherit" });
    process.exitCode = result.status ?? 1;
} finally {
    fs.rmSync(temporary, { recursive: true, force: true });
}
