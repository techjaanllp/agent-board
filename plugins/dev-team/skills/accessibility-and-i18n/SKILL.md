---
name: accessibility-and-i18n
description: Accessibility and localisation requirements for web, mobile and desktop UIs. Use when building or reviewing any user interface.
---

# Accessibility and i18n

## Accessibility
- Every interactive element has an accessible name/label (Flutter `Semantics`, RN `accessibilityLabel`, HTML labels/ARIA only when native elements can't do it).
- Touch targets ≥ 48dp/44pt. Contrast ≥ 4.5:1 for text. Don't rely on color alone.
- Fully keyboard-operable on desktop/web with visible focus; logical focus order.
- Support system font scaling, dark mode, reduced motion, screen readers (TalkBack, VoiceOver, NVDA/Narrator).
- Test: screen reader pass on key flows; axe/Lighthouse on web.

## Localisation
- No hard-coded user-facing strings: ARB (Flutter), i18next/expo-localization (RN), gettext/Django i18n, JSON catalogs (web/Electron).
- Plurals, dates, numbers, currency via locale-aware APIs. Allow text expansion (~30%). Support RTL layouts (logical start/end, not left/right).
- Store/UTC times in backend; format on the client.
