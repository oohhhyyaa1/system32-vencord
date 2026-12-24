# Local installation

On Windows, run `install.bat` from this repository. Git, Node.js and pnpm are required. The script can clone Vencord into the selected folder and prompts before replacing an existing System32 plugin.

The installer installs the Vencord dependencies, adds `three@0.188.0` and `@types/three@0.188.0`, and builds the checkout. The optional injector patches the selected Discord installation. Use a separate Vencord source checkout for development.

## Manual build

1. Copy `vencord-plugin/system32` into the Vencord checkout as `src/userplugins/system32`.
2. From the Vencord root, run `pnpm install --frozen-lockfile`.
3. Run `pnpm add -w three@0.188.0` and `pnpm add -w -D @types/three@0.188.0`.
4. Run `pnpm build` and optionally `pnpm inject`.
5. Restart Discord and enable System32 in Vencord's plugin settings.

For a clean uninstall, use the Vencord installer to uninject the custom build. Back up any local media you want to keep before clearing Discord's renderer storage.

For development, set `$env:VENCORD_SOURCE` to the installed checkout path in PowerShell. From this repository run `npm run typecheck:plugin` and `npm run test:preview`. The preview uses a standalone browser with a Discord settings stub. It does not verify injection into the Discord desktop client.
