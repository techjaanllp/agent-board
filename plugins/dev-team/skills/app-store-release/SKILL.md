---
name: app-store-release
description: Release preparation checklist for Google Play, Apple App Store, Mac App Store/notarised macOS, Microsoft Store/Windows installers, Linux packages and web. Use when preparing a release build.
---

# Release preparation

Agents PREPARE; the human performs uploads, signing with real keys, and publishing.

## Common
- Bump version/build number; update CHANGELOG; tag after human approval. All tests, lint and security checks green. Release build (not debug) tested on a real device/OS.
- Privacy policy URL, data-collection disclosures, support contact, screenshots, descriptions, age rating.

## Android (Google Play)
- Build an AAB (`flutter build appbundle` / `eas build`). Upload keystore kept by the human; enable Play App Signing. Target current required API level; declare permissions; complete Data safety form; internal → closed → production tracks.

## iOS (App Store)
- Requires macOS + Xcode (or EAS/cloud macOS CI). Apple Developer account, bundle ID, provisioning/signing, TestFlight first. Provide privacy manifest, usage-description strings for every permission, review notes + demo login.

## macOS
- Developer ID signing + notarisation + hardened runtime for direct distribution; sandbox + entitlements for Mac App Store.

## Windows
- Code-sign the installer (EV/OV cert); MSI/NSIS/MSIX; test SmartScreen behaviour; Microsoft Store needs MSIX.

## Linux
- Ship ONE chosen format (AppImage, deb, Flatpak, or Snap); include desktop file and icon; test on a clean distro VM.

## Web / backend
- Environment configs and secrets set in host; DB migration plan with backup and rollback; health check; monitoring and error reporting.

Output a checklist marking each step as AGENT-done or HUMAN-required, and list targets that could not be built in the current environment.
