# portfolio-2027

Gen Ichihashi's portfolio, in English (`/`) and Japanese (`/ja`), made for recruiters.

The profile comes first: the photo, the name, "Medicine × Engineering", GitHub, LinkedIn, Instagram and Facebook, the email address with a button that copies it, and the résumé. On a computer the profile stays at the left as the page scrolls, the résumé is a picture of its first page that opens the PDF, and **Ask AI** sits beside the name. On a phone the profile is above the tabs, Résumé and Email are two buttons (Email opens the address and its copy button in a popup), and Ask AI is at the right end of the tab row. Pointing at the profile's buttons shows a label that says what each does.

Below or beside it are three tabs: **Experience** (a timeline of jobs and schools), **Work** (projects that open in place, with pictures and short loops) and **Articles**. The selected tab is a white pill that springs into place, and the tab row stays at the top of the window as the page scrolls (level with the profile on wide screens; on phones under the name, which stays at the top too, with a small photo popping in beside it). On a touch screen the panels can also be swiped sideways to the next tab (beside the profile, as on an iPad held sideways, within their own column). Every panel is rendered on the server, so its text is in the HTML.

## Pictures and loops

- Pictures go through `next/image`: each is sent at the size it is drawn, as AVIF (WebP for browsers without it), and kept in caches for 31 days. **A picture that changes gets a new file name** (as the résumé's picture carries its month, `resume-2026-12.jpg`), so no cache keeps showing the old one.
- The résumé's picture is fetched on computers only; a phone shows the Résumé button instead.
- A project's loop (an `.mp4` beside its picture in `public/work`) plays when its row is open. On a computer every loop is fetched ahead, one at a time, once the page has loaded. On a phone or a tablet, or for a visitor saving data, a loop is fetched only as its row opens; until it arrives its first frame stands in for it. For a visitor asking for less motion no loop is fetched or played (`loopPolicy` in `src/features/sections/loops.ts`).

## /bio, unlisted

`/bio` and `/ja/bio` hold an **interactive biography** that the visitor writes. It is still in development: nothing links to it, and it asks search engines not to index it. It opens with one sentence, and ⊕ sits at its end:

- **Drag ⊕** ahead of the text and the next words are written toward it, one at a time; drag it back to rewind. Dropped, ⊕ stays put and the text keeps filling until it gets there.
- **Press below the text** to write toward the cursor: a click adds one word, holding keeps going until the text reaches the cursor.
- **Click words** to pick them (a line runs from ⊕ to each); picked words steer what is written next. Changing picks never rewrites text that is already there.
- **Hold ⊕** for the tendency dial (concise, personal, future), which sets the tone of what follows.
- **Double-click ⊕** to drop every pick, or, with nothing picked, to pick a few words at random.

From the keyboard, the words are one tab stop (arrow keys move, Enter or Space picks) and arrow keys on ⊕ write or erase one word at a time.

The biography's text is English on both language versions; the words around it are translated.

## For search engines and AI assistants

The facts are also published as plain text:

| | |
| --- | --- |
| `/ai`, `/ja/ai` | A plain profile page with no client script, meant to be quoted |
| JSON-LD | `ProfilePage` and `Person` (with the Japanese name and its reading) on the home and /ai pages |
| `/llms.txt` | The same facts as Markdown |
| `/robots.txt`, `/sitemap.xml` | All crawlers allowed, AI training crawlers included; both languages listed with hreflang |

Ask AI opens on hover or click: ask ChatGPT with a prepared question, copy the same question for Claude, or open /ai.

A link to any page, shared in Slack, LINE, X or anywhere else, shows a **share card**: the round photo in the middle, a heartbeat running into it and a git branch running out of it, the name and the headline below, white on black, one for each language (`opengraph-image.tsx` in `(en)` and `(ja)/ja`, drawn by `src/features/site/share-card/` at build time). Its fonts are cut down to the characters it can show; a new kanji in the Japanese name or headline needs them cut again (`glyphs.ts` says how, and a test fails until then).

## Setup

Requires Node 24 (see `.nvmrc`).

```bash
npm install
npm run dev
```

| Script | |
| --- | --- |
| `npm run dev` | Dev server on http://localhost:3000 |
| `npm run build` | Production build |
| `npm run lint` | ESLint (Next.js + React Compiler rules) |
| `npm run typecheck` | TypeScript |
| `npm test` | Vitest |

Set `SITE_URL` (e.g. `https://example.com`) in production: canonical links, JSON-LD, llms.txt and the sitemap are built from it. On Vercel the production domain is used when it is not set; otherwise it falls back to `http://localhost:3000`.

Stack: Next.js 16 (App Router), React 19, Tailwind CSS 4, shadcn/ui on Base UI.

## Layout

```
src/
  app/
    (en)/              English pages (/, /ai and /bio) and their root layout
    (ja)/ja/           Japanese pages (/ja, /ja/ai and /ja/bio); (ja)/layout.tsx is their root layout
    llms.txt/, robots.ts, sitemap.ts, global-not-found.tsx
    globals.css        global styles and theme tokens (colours, easings, the focus ring, phone zoom)
  components/ui/       shadcn components (regenerate with `npx shadcn add`)
  hooks/               generic React hooks (useCopy, useLatest)
  lib/                 small shared helpers: cn, prefersReducedMotion, TEXT_LINK
  features/
    site/              the home page, the shared <html>, metadata, SITE_URL
    profile/           the facts about Gen (profile.ts), and the profile: header, contact links, résumé
                       picture, social links, hover labels, the name that stays at the top on phones
    sections/          the tabs (section-tabs.tsx), the Experience, Work and Articles lists, their content,
                       and how pictures and loops are loaded (work-pictures.ts, loops.ts)
    i18n/              locales, interface copy in both languages, the language switch
    ai/                /ai page, JSON-LD, llms.txt and Ask AI
    bio/               the interactive biography at /bio
      model/           pure logic, no React: content, text, generator, reducer (+ tests)
      session.ts       the live state: model, ⊕, pointer, writer loop (read with useSyncExternalStore)
      scene.ts         what to draw for a given state: links, crosshair, readout, chips (+ tests)
      geometry.ts      word boxes → lines, and a point's place in the text (+ tests)
      dial.ts          the tendency dial's maths and shapes (+ tests)
      dom.ts           measuring the laid-out text
      hooks/           pointer and keyboard handling for ⊕, the canvas and the words
      components/      the biography UI
      constants.ts     copy and tuning values
```

Rendering is pure: the DOM is measured only in layout effects and event handlers, and anything time-based is drawn against a timestamp kept in the session.

## Editing

- **Profile** (names, headline, summary, status, email, résumé, links): `src/features/profile/profile.ts`. The home page, /ai, JSON-LD and llms.txt are all built from it; bump `updated` when a fact changes. The photo is `public/profile.jpg`.
- **Résumé**: `resume` in the same file is the PDF's link. On a computer the profile shows a picture of its first page, `resumePreview`: when the résumé changes, save the new picture under a new name (the month in it, as `resume-2026-12.jpg`) and point `resumePreview` at it.
- **Experience**: `EXPERIENCE` in `src/features/sections/content.ts`: the jobs (role, company, first and last month, what was done, tools), the schools and the year of birth, in English and Japanese. The timeline works out its own order, lanes and colours from the months: the nearest lane beside main is orange, the next yellow, the next red. A logo is a square picture in `public/experience`; an entry without one has no tile.
- **Work, Articles**: `WORK` and `ARTICLES` in the same file, each entry in English and Japanese, with pictures and videos in `public/work` and `public/articles`; a changed picture gets a new file name (see Pictures and loops). Entries marked `draft: true` are placeholders in [brackets]: the home page shows them, while /ai, JSON-LD and llms.txt leave them out. Replace the text and remove the flag.
- **Interface copy** (tab names, the profile's buttons and hover labels, the Ask AI menu, /ai headings) in both languages: `src/features/i18n/messages.ts`.
- **Biography text**: `src/features/bio/model/content.ts`. `SEED_TEXT` is the fixed first sentence; `CANDIDATES` are the sentences the generator can write. The sentences marked as placeholders only restate the real facts and should be replaced.
- **Copy and feel** (labels, gesture distances, writing speed, dial size): `src/features/bio/constants.ts`.

## Generation

Words come from a `Generator` (`src/features/bio/model/types.ts`). Today that is `mockGenerator`, which continues the best-scoring hand-written candidate given the picked words and the tendencies. An LLM-backed generator can replace it without touching the UI; the reducer takes the generator as an argument.

The UI lays out what would be written next invisibly, so each word can appear exactly where ⊕ passes it. A real model therefore needs to produce a few words ahead of the visible text, and the projection should be refreshed when picks or tendencies change.
