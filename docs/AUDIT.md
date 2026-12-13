# Release review · 1.0.0

Tested locally on Windows with Node 24.11.1 and npm 11.21.3. Browser checks used headless Chromium from the available Playwright browser cache (revision 1248). CI configuration is included. Remote CI and hosting were not run.

| Check | Result |
| --- | --- |
| ESLint and TypeScript | Passed |
| Node unit tests | 5 passed. RSVP contact rules, schema, Unicode, dates, all sample link round trips, edit history and calendar escaping/folding |
| Production build | Passed. Next.js 16.5.1 with static gallery routes |
| Playwright | 10 passed. Browser flows and file checks described below |
| npm audit | 0 known vulnerabilities reported in the checked dependency tree |

## Architecture verification

After moving to src/app and splitting the features, all 12 production SVG responses matched their pre-refactor SHA-256 hashes. Desktop and mobile gallery and studio screenshots and the tablet opening matched byte for byte. The opened invitation differed only in the countdown area. Regenerating embedded fonts reproduced the previous font asset exactly. Type generation now runs before TypeScript to prevent stale route references. The final browser run completed with automatic server shutdown.

## Coverage and findings

- Reviewed phone and desktop gallery and editor screenshots, tablet guest view, opening and a contact sheet of all twelve SVGs. Fixed editor overflow at 375 px, an inherited footer margin and file label alignment. Browser checks cover widths from 360 through 1440, mobile RTL and reduced motion. The tablet test verifies opening and reveal for every scene.
- Tested multi-event edits, undo and redo, autosave and restoration after reload, valid and malformed imports, photo and audio validation, addition and removal. Checked a hostile guest string in the DOM and SVG. Guest content renders as text and the QR was decoded from its rendered pixels.
- Tested attendance changes, ceremony validation, generated WhatsApp destination and text via interception, calendar contents and Maps URL. The final send remains with the guest. No external messages were sent.
- Downloaded personalized CSV, JSON, PNG, PDF and HTML. Decoded a generated CSV link, checked JSON guest value, image dimensions and PDF media box. Opened the downloaded HTML with networking disabled, revealed the card and checked embedded QR. Separately verified uploaded WAV bytes in the HTML.
- One pre-refactor unthrottled localhost desktop observation recorded load event at 148 ms, about 400 KB transferred subresources and 4.25 MB used JS heap at idle. After opening the editor, 30 short title edits and forced collection, used JS heap was 5.63 MB. This small sample excludes native image memory and is unsuitable as a field benchmark. Static HTML measured about 25 KB. Keep an eye on large data URLs on low-memory phones.
- In an earlier restricted Windows run the production server needed manual shutdown after Playwright finished. The run exited successfully. The TypeScript unit runner needed access to OS user information outside the sandbox.

## Operational limits and outstanding review

- No server storage, centralized RSVP reporting, authenticated passes, revocation, analytics or link updates. Fragments stay out of ordinary HTTP requests but remain readable in history and by link holders. Sharing includes host details. Never use sensitive information in guest passes.
- Text links have a 4,000-byte compressed budget. Messaging apps may truncate long URLs. Photos and music require file delivery. Media is limited to 7 MB input photos and 5.9 MB audio. Direct photo uploads are resampled. Browser decoding occurs before the pixel limit check. Only import projects from trusted senders.
- Event times are floating local times. Cross-time-zone guests should confirm the venue time. Long text shrinks on the artwork. Custom colors may reduce contrast. Non-Latin glyphs rely on installed fonts. The host must supply translations of original wording.
- A manifest supports standalone launch. Offline use is through exported HTML. The editor needs the site to load. The HTML exporter relies on same-origin CSS and serialized guest behavior, covered in production browser tests.
- No physical device, Safari, Firefox, real mail delivery, native share sheet, physical print, assistive technology or formal WCAG audit. No guarantee of compatibility with all HTML attachment viewers. Screen reader, language expert and print vendor checks are recommended before a public launch.
