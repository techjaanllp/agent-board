---
name: flutter
description: Flutter/Dart conventions, structure and commands for Android, iOS, web and desktop apps. Use when the project stack is Flutter.
---

# Flutter

## Structure (feature-first)
```
lib/
  main.dart
  app/            # app widget, routing, theme
  core/           # shared utils, network client, errors
  features/<name>/{data,domain,presentation}/
test/             # unit + widget tests mirror lib/
integration_test/
```

## Conventions
- State management: Riverpod (default) unless CLAUDE.md says otherwise. No business logic in widgets.
- Routing: go_router. Immutable models (freezed or plain final classes). Null safety everywhere.
- Small widgets, `const` constructors wherever possible. Separate UI from data layers.
- Networking via one client (dio or http); map errors to typed failures.
- Theming through ThemeData, never hard-coded colors/sizes in widgets. Use l10n (ARB files) for all strings.

## Commands
- Setup: `flutter pub get`
- Static check: `flutter analyze`  (must be clean)
- Format: `dart format .`
- Test: `flutter test`; integration: `flutter test integration_test`
- Run: `flutter run -d <device>`; devices: `flutter devices`
- Build: `flutter build apk|appbundle|ios|macos|windows|linux|web`
- Codegen: `dart run build_runner build --delete-conflicting-outputs`

## Platform notes
- iOS/macOS builds need macOS + Xcode. Windows builds need Visual Studio (C++ workload). Linux needs clang, cmake, GTK dev packages.
- Declare permissions per platform (AndroidManifest, Info.plist, macOS entitlements).

## Pitfalls
- Don't call setState after dispose; check `mounted`.
- Avoid rebuilding large trees: split widgets, use selectors.
- Keep secrets out of the app bundle; anything shipped can be extracted.
