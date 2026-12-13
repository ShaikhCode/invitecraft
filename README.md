# InviteCraft — Invitations, Reimagined

Design a card, plan several ceremonies and send a guest-specific invitation. Everything you enter stays in the browser until you share or download it. No account, database or API key is required.

![Desktop gallery](docs/home-1440.jpg)

## Run locally

Use Node.js 24 and npm. From the project root run

```sh
npm ci
npm run dev
```

Visit [localhost:3000](http://localhost:3000). For production run `npm run build` followed by `npm start`. The default deployment expects the site root.

## Create your first invite

1. Choose a template. The play button previews its guest experience. All 12 designs support custom occasion text.
2. Replace the sample names, wording and event details. Add up to ten ceremonies with dress codes and addresses. Choose English, Hindi, Marathi or Urdu for guest controls. Write your own event copy in the appropriate language.
3. In Style choose the design, type, spacing, ink, decoration visibility, portrait, music and opening. Try palace doors, envelope, arch, ticket, confetti or curtains. Check readability in the preview.
4. In Guests add a name for a personalized pass and a host email or international WhatsApp number for replies. Leave the contact fields empty to omit the form. Guests choose attendance, group size and ceremonies. They complete delivery in their messaging or email app.
5. Use Share to copy a snapshot link, open native sharing where available, or download a file. For multiple links upload UTF-8 CSV with a **name** column, up to 500 rows and 100 KB. Keep the downloaded guest list private.

![Desktop studio](docs/editor-1440.jpg)

<p><img src="docs/home-390.jpg" width="23%" alt="Phone gallery"> <img src="docs/editor-390.jpg" width="23%" alt="Phone editing"> <img src="docs/opening.jpg" width="25%" alt="Palace door opening"> <img src="docs/guest.jpg" width="25%" alt="Invitation and countdown"></p>

## Choose a delivery format

| Output | Intended use |
| --- | --- |
| Link | Text-only invitations on a deployed site. The compressed fragment includes contact details. Anyone with a copy can read or modify it. Resend after changes. |
| HTML | Full invitation with embedded media, script, QR and styling. Open the file in a browser. Some mail apps block HTML attachments or scripting. Maps and replies still require external apps or connectivity. |
| PNG / PDF | First-event stationery at 1500 × 2100 pixels or 5 × 7 inches, RGB raster, 300 pixels per inch at print size. For commercial printing check bleed and color requirements. |
| JSON | Editable backup including media. Restore with Import JSON in Wording. One local draft is stored in IndexedDB per browser origin. Clearing browser data removes it. |
| Guest pass | A named visitor can download their QR image. It encodes the name, title and first event in plain text. It offers no identity or admission verification. |

## Architecture and folder structure

The Next.js App Router lives in `src/app`. The repository root holds the npm manifests and framework, lint, TypeScript and Playwright configuration. TypeScript, Next.js, tsx and Playwright resolve `@/` from `src/`.

```text
src/
  app/                      Layout, global styles, manifest, icon and page orchestration
    cards/[id]/route.ts     Static sample SVG endpoint
  components/               Shared dialog
  domain/                   Invitation schema and inferred types, templates, RSVP contact rules
  rendering/                SVG layout, illustrations and embedded font assets
  features/
    gallery/                Landing page, template filters, previews and gallery styles
    editor/                 Studio, feature types and styles
      components/           Fields, uploads, event scheduling and design controls
      hooks/                Draft state and autosave lifecycle
      services/             IndexedDB, edit history and validated media import
    guest/                  Recipient view, translations and animation styles
      components/           GuestPage shared by web and offline exports
      services/             Guest interactions, calendar, QR pass and offline HTML
    sharing/                Share dialog, guest-link navigation and styles
      services/             Link codec, CSV personalization, downloads and print output
scripts/                    Font embedding and release packaging
tests/
  unit/                     Node tests for domain rules and independent services
  e2e/                      Playwright journeys against the production build
docs/                       Reviewed screenshots, product plan and audit
licenses/                   Third-party asset notices
.github/workflows/          Automated build and browser checks
```

### How the pieces fit together

- The page coordinates draft selection, preview and sharing. Next.js loads the editor, recipient view and export dialog on demand. The gallery requests prebuilt sample SVGs. Private projects use the same renderer locally.
- The Zod schema in `src/domain/invitation.ts` defines the project format. Template indices are persisted in projects and links. Append new designs to `src/domain/templates.ts` and add corresponding palettes and illustrations in `src/rendering/`. Keep existing indices stable.
- The editor hook connects the history reducer to IndexedDB. Consecutive typing is grouped and old media versions are bounded. Storage retains the existing `invitecraft` database and `projects` store.
- Online and offline invitations share the same markup, localized copy and interactions. Keep `activateGuest` self-contained because the HTML exporter serializes that function. Keep guest CSS under the `ic-guest` or `ic-viewport` selectors so the exporter can include it.
- Text invitations use raw DEFLATE and URL-safe base64 in the URL fragment. CSV uses that same codec per guest. The editor, guest view and print exports share one SVG image encoder. QR and PDF libraries load on demand.

Run `npm run fonts` after upgrading Fontsource packages to refresh `src/rendering/assets/artFonts.json` and the license notices. Only DM Sans is also imported directly for the interface. Run `npm run format` to format application, test and tooling code.

## Deployment

Push these files to a GitHub repository and import it as a Next.js project in Vercel. Use the root directory, Node 24, the included npm lockfile and the default Next.js output. No environment variables are needed. Use a stable HTTPS production address before generating guest links. Localhost and preview URLs are unsuitable for general distribution. Hosting is subject to the provider's applicable usage and plan terms.

## Validation

```sh
npm run lint
npm run check
npm test
npm run build
npx playwright install chromium
npm run e2e
```

Playwright starts the production server on port 3107. Stop any stale server on that port before testing a new build. Set `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH` only to override Playwright's bundled Chromium. Test screenshots go to ignored `artifacts/screenshots/` so runs leave the reviewed images in `docs/` untouched.

After validation, run `npm run release` to create and verify `dist/InviteCraft-1.0.0.zip`. The packager includes source, configuration, scripts, the dependency lockfile, tests, documentation and licenses. It excludes generated builds, local settings and dependencies.

See the [audit](docs/AUDIT.md), [strategy and roadmap](docs/PLAN.md), [changes](CHANGELOG.md) and [asset notices](NOTICES.md).
