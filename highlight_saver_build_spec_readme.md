# Highlight Saver — Build Spec (README.md)

A production-quality Chrome MV3 extension that lets users **highlight text on any webpage**, **save highlights locally**, **manage them in a polished popup**, and **summarize visible highlights** with an optional OpenAI key.

This spec is optimized for an AI IDE or a human to implement quickly with **great UI/UX** using **Svelte 5 (Runes) + Tailwind + LuxeUI-style classes**.

---

## 1) Product Overview
- **Problem**: Users read across many tabs and lose valuable snippets.
- **Solution**: One-click save from an inline tooltip + a compact, delightful popup to search, review, and summarize.
- **Scope (MVP)**: Save, list, search, delete, open source link, summarize visible highlights, options for OpenAI key.
- **Non-goals (MVP)**: server sync, cross-device sync, re-rendering highlights on page revisit.

**Key outcomes**
- <100ms perceived latency to show tooltip after selection.
- Popup opens and renders in <200ms with 200+ items.
- Summary returns in under a few seconds for 50+ highlights (chunked map–reduce).

---

## 2) UX Principles
- **Zero friction**: Highlight → Tooltip → Save (Enter), dismiss (Esc).
- **Clarity**: Minimal chrome, high-contrast, readable typography.
- **Focus**: Strong empty states and microcopy. Search-first list.
- **Trust**: Local-first storage, explicit action to send to OpenAI.
- **Accessible**: Keyboard & screen-reader friendly.

---

## 3) Architecture
**Surfaces**
- **Content Script** (vanilla + Shadow DOM): Detect selection, render tooltip; on save → message background.
- **Background Service Worker**: Handle `SAVE_HIGHLIGHT` and write to `chrome.storage.local`.
- **Popup** (Svelte 5 + Tailwind): List, search, delete, open, summarize visible.
- **Options** (Svelte 5 + Tailwind): Store OpenAI key locally.

**Message flow**
- Content → Background: `SAVE_HIGHLIGHT` with payload.
- Popup/Options → Storage: direct read/write via `chrome.storage.local`.

**Data**
```ts
export type Highlight = {
  id: string;
  url: string;
  title: string;
  text: string;
  contextBefore?: string;
  contextAfter?: string;
  pageFavicon?: string;
  color?: string;
  createdAt: number; // epoch ms
};
```
Storage key: `chrome.storage.local.highlights: Highlight[]` (flat array; soft cap 5000 items).

---

## 4) Project Structure
```
highlight-saver/
├─ README.md                     # this file
├─ package.json
├─ tsconfig.json
├─ vite.config.ts                # multi-entry (popup, options, content, background)
├─ tailwind.config.cjs           # scans only popup/options
├─ postcss.config.cjs
├─ .editorconfig
├─ .eslintrc.cjs (optional)
├─ .prettierrc   (optional)
│
├─ /extension
│  ├─ manifest.json
│  │
│  ├─ /background
│  │  └─ service-worker.ts
│  │
│  ├─ /common
│  │  ├─ types.ts
│  │  └─ storage.ts
│  │
│  ├─ /content
│  │  └─ content.ts
│  │
│  ├─ /popup
│  │  ├─ index.html
│  │  ├─ main.ts
│  │  ├─ App.svelte
│  │  ├─ summarize.ts
│  │  ├─ styles.css
│  │  └─ /ui (optional atoms)
│  │     ├─ Button.svelte
│  │     ├─ Card.svelte
│  │     └─ Input.svelte
│  │
│  ├─ /options
│  │  ├─ index.html
│  │  ├─ main.ts
│  │  ├─ Options.svelte
│  │  └─ styles.css
│  │
│  └─ /public
│     ├─ icon16.png
│     ├─ icon32.png
│     ├─ icon48.png
│     └─ icon128.png
│
└─ /tools (optional)
   └─ zip.mjs                    # build zip helper
```

---

## 5) Tech Stack
- **Framework**: Svelte 5 (Runes) for popup/options.
- **Content Script**: Vanilla TS + Shadow DOM tooltip (lightweight, no CSS collisions).
- **Styling**: Tailwind CSS + LuxeUI-style utility classes.
- **Bundler**: Vite (multi-entry; MV3-compliant; no inline scripts).
- **Storage**: `chrome.storage.local`.

---

## 6) Manifest (MV3)
**Permissions**: `storage` only.
**Host permissions**: `<all_urls>` (or limit to http/https).

```jsonc
{
  "manifest_version": 3,
  "name": "Highlight Saver",
  "version": "1.0.0",
  "action": { "default_popup": "popup/index.html", "default_title": "Highlights" },
  "icons": { "16": "public/icon16.png", "32": "public/icon32.png", "48": "public/icon48.png", "128": "public/icon128.png" },
  "permissions": ["storage"],
  "host_permissions": ["<all_urls>"],
  "background": { "service_worker": "background/service-worker.js", "type": "module" },
  "content_scripts": [ { "matches": ["<all_urls>"], "js": ["content/content.js"], "run_at": "document_idle" } ],
  "options_page": "options/index.html"
}
```

---

## 7) Design System (LuxeUI-inspired)
**Foundations**
- **Colors**
  - Brand: `brand-600 #466fe5` primary, `brand-700 #385aca` hover.
  - Surface: `white / slate-900` with subtle borders.
  - Accents: `green-500` success, `red-500` error, `yellow-400` tooltip button.
- **Typography**: system-ui stack; sizes: 12/14/16 for dense popup; 20 for headers.
- **Spacing**: 4/8/12/16/24 rhythm. Popup padding `p-3`, list items `p-4`.
- **Radius**: `rounded-2xl` for cards, `rounded-xl` for inputs/buttons.
- **Shadows**: `shadow-soft` = `0 8px 30px rgba(0,0,0,.08)`.

**Utility Tokens** (Tailwind classes)
- `.card` → `bg-white dark:bg-slate-900 rounded-2xl shadow-soft border border-slate-200/60 dark:border-slate-800`.
- `.btn` → `inline-flex items-center justify-center px-3 py-2 rounded-xl font-semibold shadow-soft transition active:scale-[.98]`.
- `.btn-primary` → `bg-brand-600 text-white hover:bg-brand-700`.
- `.btn-ghost` → `bg-transparent text-slate-600 dark:text-slate-300 hover:bg-slate-100/60 dark:hover:bg-slate-800`.
- `.input` → `w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500`.
- `.badge` → `inline-flex items-center px-2 py-0.5 rounded-lg text-xs bg-slate-100 dark:bg-slate-800`.
- `.snippet` → `text-sm text-slate-600 dark:text-slate-300 line-clamp-2`.

**States**
- Hover/active transitions on buttons and list items.
- Focus rings visible for keyboard users.
- Dark mode via `prefers-color-scheme`.

**Microinteractions**
- Tooltip entrance: 120ms ease-out translateY.
- Buttons: `active:scale-[.98]` press.
- “Saved ✓” replaces label briefly; summary copy shows “Copied!”.

---

## 8) UX Flows
**Create Highlight**
1) User selects text → content script detects non-collapsed selection.
2) Tooltip near selection with **Save** (+ Close). Enter=Save, Esc=Close.
3) On Save → build payload → `SAVE_HIGHLIGHT` → store → show “Saved ✓” → fade out.

**Manage Highlights (Popup)**
- Header: Title + Count badge + Search input + **Summarize visible** button.
- List: favicon, page/title, timestamp, 2-line snippet, **View** and **Delete**.
- Empty state: friendly hint to select and save.

**Summarize Visible**
- Takes current filtered list; chunk by char + item count; map–reduce to final digest.
- States: idle → loading → result/error; copy button.

**Options**
- Input for OpenAI key (password field), Save button, “Saved” micro-feedback.
- Copy explaining privacy: key stored locally; used only on summarize.

---

## 9) Summarization Design
**Chunking**
- Per-highlight truncate: ~600 chars; strip excess whitespace.
- Chunk budgets: ~12k input chars or 60 items per chunk.

**Prompts**
- **Pass 1**: 4–6 sentence digest + 5 bullets (key takeaways) + 3 actions per chunk.
- **Pass 2**: Synthesize to: narrative (5–7 sentences) + Themes (4–6 bullets) + Open Questions (2–4 bullets).

**Model & Settings**
- Default: `gpt-4o-mini`, `temperature: 0.2`. Expose model in Options later.

**Errors**
- Missing key → CTA to Options; network/model errors → inline message in popup.

---

## 10) Accessibility
- Tooltip: `role="dialog"`, buttons reachable by Tab; Esc dismiss.
- Popup: labeled inputs, visible focus rings, color contrast ≥ WCAG AA.
- Announce saved state via text change (no reliance on color alone).

---

## 11) Security & Privacy
- Data stays **local** in `chrome.storage.local`.
- Only on **Summarize** are texts sent to OpenAI; key is user-supplied and stored locally.
- MV3 least privilege: no unnecessary permissions.

---

## 12) Build & Run
1. Install deps: `pnpm i` (or npm/yarn).
2. Build: `pnpm build` → outputs `dist/`.
3. Load: Chrome → `chrome://extensions` → Developer mode → **Load unpacked** → select `dist/`.
4. Test: select text on any site → Save; open popup; add key in Options; Summarize visible.

**Packaging**: optional `zip.mjs` to create `dist.zip` for distribution.

---

## 13) Vite & Tailwind Notes
- **Multi-entry** inputs: `popup/index.html`, `options/index.html`, `background/service-worker.ts`, `content/content.ts`.
- **No inline scripts**; CSP-safe outputs only.
- Tailwind `content` globs: `extension/popup/**/*.{svelte,ts,html}`, `extension/options/**/*.{svelte,ts,html}` only (keeps CSS small).
- Separate CSS files for popup & options to avoid bloat.

---

## 14) Testing & QA
- Tooltip placement at viewport edges; Esc/Enter behavior; auto-dismiss on scroll/resize.
- Large selections clipped to limit.
- Popup perf with 0/50/200 items; search correctness; delete persistence; open link.
- Options save/read; key masked.
- Summarize with 10/50/150 items; chunking triggers; error handling; copy summary.
- Dark mode visual audit; keyboard navigation.

---

## 15) Demo Script (2–3 minutes)
1. Select text → tooltip → **Save** (Enter) → “Saved ✓”.
2. Open popup → search → open source link → delete item (optimistic update).
3. Options: paste key → back to popup → **Summarize visible** → copy result.
4. Explain **Shadow DOM isolation**, **least permissions**, **map–reduce summarization**.

---

## 16) Roadmap (Post-MVP)
- **Re-annotate on revisit** via text-quote selectors + fuzzy matching.
- **Color tags & notes**; per-site grouping; pinning.
- **Export/Import** (JSON/Markdown); optional `chrome.storage.sync`.
- **Keyboard shortcuts** (e.g., save, open popup, summarize).
- **Per-highlight summarization** and topic clustering.

---

## 17) Acceptance Criteria (MVP Done)
- Content tooltip appears reliably on selection; save works on common sites.
- Popup loads quickly, supports search, delete, and open link.
- Options persists OpenAI key locally.
- Summarize produces a coherent digest of visible items; handles 100+ items via chunking.
- No console errors; passes manual QA list above.

---

## 18) Appendix — Minimal Templates
> Use these as scaffolding starters; fill in details during implementation.

**`popup/index.html` (no inline scripts)**
```html
<!doctype html>
<html>
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Highlights</title>
    <link rel="stylesheet" href="/popup/styles.css" />
  </head>
  <body class="bg-white text-slate-900 dark:bg-slate-950 dark:text-slate-100 min-w-[360px] min-h-[560px]">
    <div id="app"></div>
    <script type="module" src="/popup/main.ts"></script>
  </body>
</html>
```

**`options/index.html`**
```html
<!doctype html>
<html>
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Options</title>
    <link rel="stylesheet" href="/options/styles.css" />
  </head>
  <body class="bg-white text-slate-900 dark:bg-slate-950 dark:text-slate-100 min-w-[360px] min-h-[420px] p-4">
    <div id="app"></div>
    <script type="module" src="/options/main.ts"></script>
  </body>
</html>
```

**`tailwind.config.cjs` (tokens)**
```js
module.exports = {
  content: [
    './extension/popup/**/*.{svelte,ts,html}',
    './extension/options/**/*.{svelte,ts,html}',
  ],
  theme: {
    extend: {
      borderRadius: { xl: '1rem', '2xl': '1.25rem' },
      boxShadow: { soft: '0 8px 30px rgba(0,0,0,.08)' },
      colors: {
        brand: { 600: '#466fe5', 700: '#385aca' }
      }
    }
  },
  darkMode: 'media'
};
```

**`postcss.config.cjs`**
```js
module.exports = { plugins: { tailwindcss: {}, autoprefixer: {} } };
```

**`package.json` (scripts)**
```json
{
  "name": "highlight-saver-mv3",
  "private": true,
  "type": "module",
  "scripts": {
    "dev": "vite --config vite.config.ts",
    "build": "vite build --config vite.config.ts",
    "zip": "rimraf dist.zip && cd dist && bestzip ../dist.zip * && cd .."
  },
  "devDependencies": {
    "@sveltejs/vite-plugin-svelte": "^4.0.0",
    "autoprefixer": "^10.4.20",
    "bestzip": "^2.2.1",
    "rimraf": "^5.0.10",
    "svelte": "^5.0.0",
    "tailwindcss": "^3.4.10",
    "typescript": "^5.5.4",
    "vite": "^5.4.0"
  }
}
```

**`background/service-worker.ts`**
```ts
chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
  if (msg?.type === 'SAVE_HIGHLIGHT') {
    chrome.storage.local.get({ highlights: [] }, ({ highlights }) => {
      const next = [msg.payload, ...highlights].slice(0, 5000);
      chrome.storage.local.set({ highlights: next }, () => sendResponse({ ok: true }));
    });
    return true; // async
  }
});
```

**`content/content.ts` (tooltip skeleton)**
```ts
// Detect selection → render Shadow DOM tooltip → Save → message background.
// Keep this file tiny; no framework here.
```

**`popup/styles.css` (utility tokens)**
```css
@tailwind base; @tailwind components; @tailwind utilities;
.card { @apply bg-white dark:bg-slate-900 rounded-2xl shadow-soft border border-slate-200/60 dark:border-slate-800; }
.btn { @apply inline-flex items-center justify-center px-3 py-2 rounded-xl font-semibold shadow-soft transition active:scale-[.98]; }
.btn-primary { @apply bg-brand-600 text-white hover:bg-brand-700; }
.btn-ghost { @apply bg-transparent text-slate-600 dark:text-slate-300 hover:bg-slate-100/60 dark:hover:bg-slate-800; }
.input { @apply w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500; }
.badge { @apply inline-flex items-center px-2 py-0.5 rounded-lg text-xs bg-slate-100 dark:bg-slate-800; }
.snippet { @apply text-sm text-slate-600 dark:text-slate-300 line-clamp-2; }
```

---

**End of spec.**

