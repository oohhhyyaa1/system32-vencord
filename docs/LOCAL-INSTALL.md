# Local Vencord installation

System32 is a private Vencord userplugin. It does not require a pull request or official Vencord integration.

## Requirements

- Windows 10 or 11
- Git for Windows
- Node.js LTS with Corepack
- A supported Discord desktop installation

## One-click setup

1. Download or clone this repository.
2. Extract it if you downloaded a ZIP.
3. Double-click `install.bat`.
4. Enter a Vencord source folder, or press Enter to use `%USERPROFILE%\Vencord`.
5. Let the script clone Vencord if needed, copy the plugin, install dependencies, and build.
6. Choose whether to run `pnpm inject`.
7. Restart Discord, open **User Settings → Vencord → Plugins**, and enable **System32**.

The script checks prerequisites, validates the Vencord source directory, asks before replacing an existing System32 plugin folder, and stops if a command fails.

## What the script does

- Clones `https://github.com/Vendicated/Vencord` only if the selected folder does not exist.
- Copies only `vencord-plugin/system32` into `src/userplugins/system32`.
- Runs `pnpm install --frozen-lockfile`.
- Runs `pnpm build`.
- Optionally runs `pnpm inject`, which opens the Vencord installer.

It does not automatically update an existing Vencord checkout, close Discord, or select an installation for you. Review the injector and select the correct Discord installation yourself.

## Updating System32

Download the latest System32 repository, run `install.bat` again, and confirm replacement when prompted. Then rebuild and inject when asked.

## Troubleshooting

- If `pnpm` is missing, the script attempts to enable it with Corepack.
- If Corepack cannot be enabled, install pnpm using the official pnpm installation guide.
- If the build fails after a Vencord update, check the TypeScript/build error. Vencord APIs can change.
- If Discord does not show System32, verify that the plugin was copied to `src/userplugins/system32/index.ts`, rebuild, inject, and fully restart Discord.

## Safety

Custom plugins and custom Vencord builds are advanced, unsupported by the Vencord maintainers, and used at your own risk. Keep a backup of important Discord settings and use the official Vencord build if your custom build causes problems.
