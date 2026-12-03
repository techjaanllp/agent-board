---
name: electron
description: Electron (TypeScript) desktop app conventions, security rules, packaging and commands for Windows, macOS and Linux. Use when the project stack is Electron.
---

# Electron

## Structure
```
src/main/       # main process (Node): windows, menus, IPC handlers, updates
src/preload/    # preload scripts: the ONLY bridge to the renderer
src/renderer/   # UI (React/Vue/plain), no Node access
```

## Security rules (non-negotiable)
- `contextIsolation: true`, `nodeIntegration: false`, `sandbox: true` for every window.
- Expose a minimal, typed API from preload via `contextBridge`; never expose `ipcRenderer` itself.
- Validate every IPC message in main (sender, shape, values). No `remote` module.
- Set a strict Content-Security-Policy. Never load remote content into a privileged window. Deny unexpected navigation and `window.open`.
- Never `shell.openExternal` with unvalidated URLs.

## Conventions
- Heavy/blocking work in main goes to worker threads or child processes; keep UI responsive.
- Persist settings with electron-store or app.getPath('userData'). Use safeStorage for secrets.
- Single instance lock; handle app lifecycle per OS (macOS keeps running with no windows).

## Commands
- Dev: `npm run dev`; build: `npm run build`; tests: `npm test`; e2e: Playwright for Electron
- Package: electron-builder or Electron Forge (`npm run make`)
- Installers: Windows NSIS/MSI, macOS dmg/zip, Linux — one format chosen in CLAUDE.md (AppImage/deb/Flatpak)

## Release notes
- Windows needs code signing; macOS needs Developer ID signing + notarisation (macOS machine/runner); configure auto-update (electron-updater) only with signed builds.
- Consider Tauri if bundle size / memory matter and Rust is acceptable.
