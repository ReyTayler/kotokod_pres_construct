# Constructor — Migration & Manual-Test Checklist

## Manual-Test Checklist (run in browser after each phase)

Open `constructor/index.html` via `file://` before and after each phase.
All items below must behave identically to the baseline.

### Blocks & Canvas
- [ ] Drag a block to a new position; confirm it stays after releasing
- [ ] Resize a block via corner/edge handles
- [ ] Rotate a block on the canvas (rotation knob/grip); Shift = 15° steps; props-panel angle updates
- [ ] Smart-guides appear and snap to nearby blocks while dragging
- [ ] Zoom in/out via the Zoom slider in the footer
- [ ] Zoom to cursor via Ctrl + mouse-wheel
- [ ] "Fit" button (or Ctrl+0) fits the slide to viewport

### Edit Operations
- [ ] Undo (Ctrl+Z) reverses the last action
- [ ] Redo (Ctrl+Y / Ctrl+Shift+Z) re-applies it
- [ ] Copy (Ctrl+C) + Paste (Ctrl+V) duplicates selected block(s)
- [ ] Duplicate shortcut (Ctrl+D) duplicates in-place
- [ ] Delete key removes selected block(s)

### Slides Panel
- [ ] Add a new slide (+ button in slides panel)
- [ ] Duplicate a slide (right-click or duplicate icon)
- [ ] Delete a slide
- [ ] Drag to reorder slides; order persists

### Export & Import
- [ ] Preview opens a correct HTML presentation in a new tab/window
- [ ] Export HTML produces a self-contained `.html` file that opens standalone
- [ ] Export PDF generates a valid PDF
- [ ] Export ZIP produces an archive with HTML + CSS + JS files
- [ ] Export JSON downloads a `.json` snapshot of all slides/blocks
- [ ] Import JSON restores the same slides/blocks exactly

### Persistence
- [ ] Reload the page (`F5`); all slides and blocks are restored from localStorage

---

## Notes

### assets/logo.svg
`constructor/assets/logo.svg` is currently **unused** in the editor UI — the header uses an inline `<svg>` element. The file is kept as a brand asset for future use.

### Export output must stay byte-identical
Every refactor phase must produce **no change** in what the "Export HTML" and "Export ZIP" outputs contain. The export engine uses `.replace(token, () => value)` with a function replacer — never convert these to string replacements, as `$$`, `$&`, and `$1` sequences in CSS/JS payloads would corrupt the output.

---

## Phase Log

| Phase | Description | Syntax check |
|-------|-------------|--------------|
| 0 | Safety net — headless Node syntax check on inline script | PASS |
| 1 | Moved `constructor.html` → `constructor/index.html`; moved `assets/` → `constructor/assets/`; content unchanged (2116 lines) | PASS |
| 2 | Extracted editor CSS to `css/editor.css`; replaced `<style>` with `<link rel="stylesheet" href="css/editor.css">` | PASS |
| 3 | Split inline script into 8 classic `<script>` modules under `js/kk-*.js`; mutable state on `KK.state`/`KK.project`; blocks on `KK.BLOCKS`; all functions remain global. Per-file + concat syntax: all PASS. | PASS |
| 3-fix | Part A: fixed 2 footer `onclick` handlers referencing bare `state` → `KK.state` in `index.html` lines 121/123. | — |
| 4 | Part B: `buildPresentationHTML(project)` now takes project as parameter; `KK.project` reads removed from function body; 3 callers updated to `KK.Export.buildPresentation(KK.project)`; `KK.Export` namespace added to `kk-export.js`. | PASS |
| 5 | Cleanup: removed dead `.props__empty` / `.props__empty .big` rules from `css/editor.css` (zero references in `index.html`/`js/`); removed orphan `// PDF-экспорт …` comment at end of `kk-interactions.js` (implementation lives in `kk-io.js`); documented `logo.svg` as a kept-but-unused brand asset. No behavior change. | PASS |
| 6 | Component library: new `js/kk-components.js` registers `KK.COMPONENTS` (15 blocks harvested & brand-adapted from EdisonGames decks): kv, timeline, idxtable, ascii, dept, defence, compare, checklist, prompt, ide, kbd, bubble, heronum, timetag, site. Merged into `KK.BLOCKS`; grouped palette via `KK.PALETTE_GROUPS`; array-field parser `KK.parseField`; component CSS injected into editor (`<style id="kk-components-css">`) and appended to `exportCSS()`. Hooks in `kk-render.js` (`renderContent`/`contentSection`/`setContent`/`renderPalette`). Re-skin of `.cv-quote`/`.cv-list`/`.cv-steps`/`.cv-card` in `editor.css` + `exportCSS()` to match deck look (Котокод palette). New visual catalog `components.html`. 9/9 syntax + concat collision: PASS. | PASS |
| 6b | In-editor library: header **«Библиотека»** button opens `libModal` styled like the editor (light chrome, dark slide previews via `renderContent`), click-to-insert (`addFromLibrary`), grouped, live preview per component. | PASS |
| 7 | Production tools (`js/kk-tools.js`): **align/distribute** (`alignBlocks`/`distributeBlocks`/`alignSection`, wired into props panel single+multi; `duplicateSelected`); **lesson manager** (`kotokod_lessons_v1` index + `kotokod_lesson_<id>` data; save-as/open/update/delete; `lessonsModal`, header **«Мои уроки»**); **library search** (`filterLibrary` + `#libSearch`). New header **keyboard** button + `helpModal` shortcuts (hotkey `?`). 4 new brand templates (module_cover/theory/project_ai/defence) on new components. Align icons added to `kk-core.js`. Verified: 10/10 syntax + concat, runtime tests for align/distribute geometry + lessons CRUD + all 7 template types valid. | PASS |
| R8 | Refactor step 8: interaction-controller **seam** `KK.interactions = {setup, sync, attach, hasMoveable}` (additive, both backends behind one entry); extracted the triple-duplicated gesture-end history/rollback from `startDrag`/`startResize`/`startRotate` into one private `endGesture(changed)`. Gesture math / Moveable callbacks / snapping untouched. Verified: GOLDEN IDENTICAL, load+exec OK, seam present, `start*`/`endGesture` private, 93 critical APIs + 39 handlers present. ⚠️ drag/resize/rotate/select need manual browser check (not headless-verifiable). | PASS |
| R7 | Refactor step 7: each `js/kk-*.js` wrapped in an IIFE; only names used by another file or an inline handler are exported to `window` (~50 internal helpers hidden); `KK.*` namespaces unchanged; `init()` stays internal. Verified: all 10 load+exec, GOLDEN IDENTICAL, 93 critical APIs + 39 handler fns on window, index.html/CSS untouched. | PASS |
| R6 | Refactor step 6: unified block registry — all 17 base types moved into `KK.BLOCKS` with `render(b,exp)`/`fields(c,h)` (like components); `renderContent`→3-line lookup, `contentSection`→helpers+`def.fields`. Removed the two-switch antipattern. Verified byte-identical (independent golden snapshot of every type's editor/export/props HTML + full export). | PASS |
| R5 | Refactor step 5: `KK.store.commit({history,mutate,affects})` dispatcher (synchronous region render) replacing ~25 hand-copied snapshot/mutate/save/render sequences; `KK.scheduleRender()` rAF batcher used by `withBlock` so rapid edits coalesce per frame. Verified: commit order/affects, scheduleRender batch/dedupe/re-arm. | PASS |
| R1-4 | Refactor steps 1-4: dead-code removal (`rafPending`, double render), shared helpers (`topZ`/`projectSlug`/`synthBlock`/`isTyping`), named constants (`SAVE_DEBOUNCE`/`COALESCE_MS`/`TOAST_MS`/`RESIZE_DEBOUNCE`/`NUDGE_OFFSET`), `q`→`qSel`. Behavior-preserving; functional + concat verified. Based on architect-reviewer report. | PASS |
| 16 | **Presentation engine → reveal.js** (best-practice adoption; editor canvas unchanged, still Moveable). Exported/preview decks now use reveal.js 5.2.1 for nav, scaling, fullscreen, progress, transitions, fragments — replacing our hand-rolled deck JS (and the fullscreen/focus/keyboard code we'd been bugfixing). **Self-contained:** reveal core CSS+JS embedded as strings (`assets/vendor/reveal/reveal-embed.js`, generated from the dist, loaded in `index.html` like the base64 fonts) and inlined into each export → single file works on `file://`, offline, and on Pages. **Kept (parity):** all block/`.cv-*`/compiler/terminal CSS, base64 brand fonts, Skulpt, Prism, brandmark, and our **notes-on-`N`** panel (reveal's speaker view needs a server → unused; reveal `overview:false` frees `Esc`, `keyboard:{83:null}` disables `S`). Layout maps 1:1: each slide → `<section><div class="kk-stage" 1280×720>…blocks…</div></section>`, reveal config `width:1280,height:720,center:false`. Block entrance animations rekeyed to `section.present`; slide transitions mapped to reveal presets; reveal theme vars set to brand colors. `exportSlideHTML` dropped its `idx` param. ZIP/PDF/JSON paths verified unaffected. Verified headlessly: per-file syntax, 10/10 concat, realistic build with the **real** reveal embed — reveal container/CSS/JS inlined, `$&/$1/$$` survive the function-replacer, no leftover tokens, deck-init IIFE parses, balanced script tags, ZIP split still matches. ⚠️ Existing exported `.html` files must be re-exported. | PASS |
| 15 | Props panel: added a typed **angle number input** (`#rotNum`, `.range-num`) next to the rotation slider — slider and number stay in sync, both clamp to −180…180 and call `setBlockField('rotation', …)`. Replaced the old read-only `#rotVal` label. Verified: kk-render syntax, 10/10 concat, no stale `rotVal` refs. | PASS |
| 14 | On-canvas rotation. Select a block → rotate it directly on the canvas (in addition to the props-panel slider). **Moveable path:** enabled `rotatable` (knob above the block, `rotationPosition:'top'`, snap to 0/45/90/… within 5°); `rotate`/`rotateGroup` handlers write `transform:rotate()`; `commitGeometryFromDOM` now parses the rotation back into `b.rotation`. **Fallback path (no Moveable):** added a `.handle.rot` grip at top-center inside `.cblock` (inside because `.cblock` is `overflow:hidden`) + `startRotate()` — angle from block center to cursor, `Shift` = 15° steps, light snap to right angles, one history step per gesture. Props-panel slider stays in sync. Verified: per-file syntax, 10/10 concat, startRotate + rotatable + rotate handlers + commit-parse present. | PASS |
| 13 | WYSIWYG fonts fix. The editor canvas showed fallback (Inter) fonts instead of the final presentation fonts, so text overflow wasn't visible while editing. Root cause: `css/editor.css` `@font-face` used `url('assets/fonts/…')`, which CSS resolves **relative to the stylesheet** → `constructor/css/assets/fonts/…` (404); the files live in `constructor/assets/fonts/`. Every face silently failed → fallback. (The *export* was fine — it embeds the same fonts as base64.) Fix: `url('../assets/fonts/…')` for all three faces (Onest UI font, Phonk Sans headings, Steppe body) — also restores the editor's own UI font (Onest had been falling back to Inter too). Canvas `.stage`/`.stage *` rules already mapped Steppe/Phonk/JetBrains Mono; they now actually load → canvas matches the deck. Verified: all three corrected paths resolve to real files, no other broken `url('assets/` refs. | PASS |
| 12 | **Real root cause of dead F/N keys: keyboard-layout, not focus.** Letter shortcuts were matched by character (`case 'f'/'F'`, `e.key.toLowerCase()`). With a Cyrillic layout active the physical F/N keys emit `e.key` = `'а'`/`'т'`, so the cases never matched (arrows kept working — they use layout-independent `e.key==='ArrowRight'`). Explains "F worked once then not after reopen" (layout differed). Fix: match the **physical key via `e.code`** (`'KeyF'`/`'KeyN'`) with `e.key` fallback in the exported deck; in the editor added a layout-independent letter `L` (from `e.code` `KeyX→x`) used for Ctrl+Z/Y/C/V/D/A/S and V/H. Verified: per-file syntax, 10/10 concat, generated deck JS parses, deck matches `KeyF/KeyN`, editor uses `L`. NOTE: existing exported `.html` files must be re-exported to get the fix. | PASS |
| 11 | Presentation flow simplified to spec: click «Презентация» → fullscreen with focus on the deck; **any** fullscreen exit (ESC/F) fully closes it — no leftover windowed preview. Editor `F` hotkey removed (button stays); help-modal row updated (presentation is launched by the button, `.help-hint` style added). `openPreview()` no longer keeps a windowed mode; parent `onPreviewFsChange` now `closeModal('previewModal')` on exit. Deck `Escape` (embedded) calls `window.parent.closeModal('previewModal')` as a backup to the fullscreenchange close. **Standalone exported decks — keyboard reliability fix:** root cause was focus — opening an HTML file directly often leaves focus in the browser address bar, so `keydown` never reached the page (F/N "sometimes work"). Deck now sets `body[tabindex=-1]` and grabs focus (`body.focus()`) on load, on click, and on window `focus`, guarded so it never steals focus from the compiler editor. Verified: per-file syntax, 10/10 concat collision, **generated deck JS string parses**, Escape→closeModal + body-tabindex present. | PASS |
| 10 | Removed «Предпросмотр» button (kept only «Презентация»); removed `P` hotkey; help-modal row + preview-modal title updated. Fullscreen + keyboard rework. **Key constraint:** `requestFullscreen()` needs *user activation, which is per-document* — a first attempt requesting fullscreen on the iframe's own `contentDocument.documentElement` from `onload` failed (the iframe's doc had no gesture) and only the windowed modal showed. **Correct approach:** `openPreview()` requests fullscreen on the **iframe element** synchronously inside the click/keydown handler (parent owns the gesture → true fullscreen). Focus is managed by a parent `fullscreenchange` listener (`onPreviewFsChange`): on enter → focus the deck (`frame.contentWindow`) so arrows/`N`/`F` work without a click; on exit → focus the editor so a subsequent `F` re-enters fullscreen via the parent hotkey. Re-entry doesn't rebuild srcdoc (preserves current slide). Deck JS (`exportJS`) `F` → new `toggleFs()`: embedded (same-origin `window.frameElement`) exits via `window.parent.document.exitFullscreen()` (no activation needed); standalone exported files toggle their own document as before. `#previewFrame:fullscreen{width:100vw;height:100vh}` (Phase 9) keeps it filling the screen. Verified: kk-app + kk-export syntax, 10/10 concat collision, deck-JS contains `toggleFs`, no orphan refs. | PASS |
| 9 | Fullscreen bug fix («Презентация» / клавиша F). **Root cause:** `openPreview(true)` requested fullscreen on `.modal__box` — a white (`#fff`), `max-width:1000px`/`max-height:90vh` container with a header bar and an iframe pinned to `height:70vh`; in fullscreen the box filled the screen but the deck stayed at 70vh → white box background showed through the bottom. Separately, `#previewFrame` lacked `allowfullscreen`, so the deck's own `F` handler (requestFullscreen from inside the iframe) was blocked in the embedded preview. **Fix:** (1) `openPreview` now fullscreens the **iframe element** itself (no chrome, no white box, no 70vh gap; deck's `100vw/100vh` + `scaleStages()` fill the screen), called synchronously to preserve user activation; (2) added `allowfullscreen allow="fullscreen"` to `#previewFrame` so in-deck `F` works embedded; (3) added `#previewFrame:fullscreen{width:100vw;height:100vh}` (+ `-webkit-` ) so it fills regardless of UA stylesheet. Verified: kk-app.js syntax + 10/10 concat collision. | PASS |
| 8 | Refactor + bug-fix pass. **Refactor:** extracted duplicated block-frame inline style into `frameStyle(b)` (`kk-core.js`), used by `blockHTML` (`kk-render.js`) and `exportSlideHTML` (`kk-export.js`) — byte-identical output verified. **Bug fixes:** (1) `thumbHTML` dead ternary `solid?value:value` + image-bg now shows the image in slide thumbnails; (2) declared `KK.state.zoomFit` (was read in resize handler before being set); (3) **per-keystroke undo** — `snapshot(key)` now coalesces a series of same-target edits (text typing, slider drag, arrow nudges) into one history step within a 700 ms window; keys added to `setContent`/`setStyle`/`setBlockField`/`setBg`/`setSlideField` + arrow-nudge. Verified: 10/10 syntax + concat, frameStyle equivalence + coalescing tests, full regression (component previews 32/32, tools, 7 templates). | PASS |
