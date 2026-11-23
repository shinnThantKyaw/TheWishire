/**
 * explin.ts — TEMP explainer (safe to delete whenever).
 *
 * Three topics: (1) the template system, (2) the draft saving system,
 * (3) the preview behaviour. Written from the actual code as of
 * 2026-11-22, with gaps, risks, and improvement ideas for each.
 */

export {};

/* ════════════════════════════════════════════════════════════════
   1. TEMPLATES SYSTEM
   ════════════════════════════════════════════════════════════════

   WHAT A TEMPLATE IS
   ------------------
   A template = one JSON file describing the *skeleton* of an
   experience: which stages play, in what order, and the visual theme.
   It contains NO personal content (no names, letters, photos) — that
   lives in the wish's own `config`.

   File: src/templates/<occasion>/<name>.json  (only one exists today)
   Shape (TemplateConfig):
     - id            unique, e.g. "birthday-classic" (stored on the wish row)
     - name, description, thumbnail   (UI display only)
     - occasion      which occasion this template belongs to
     - stages[]      ordered pipeline — birthday-classic has 11:
                     introduction → start → gift-reveal → gift-opening →
                     letter → photos → poem → song → timeline → gift → closing
     - theme         { colors, fonts, decorations } — pink/rose palette etc.

   HOW IT WORKS (the pipeline)
   ---------------------------
   1. Registration — src/templates/registry.ts statically imports
      birthday-classic.json and calls registerTemplate() at module load.
      Everything else (getAllTemplates, getTemplatesByOccasion) reads
      from that in-memory Record. There is no dynamic/lazy loading.
   2. Creation — POST /api/wishes stores templateId on the wish row.
      NOTE: create/page.tsx hardcodes templateId: "birthday-classic"
      for every new draft, whatever occasion the user later picks.
   3. Editing — on editor load, getTemplate(row.templateId) ?? first
      template is merged with the draft:
         createDefaultConfig(template)  → stages all enabled, empty content
      Basics step's Template <select> lists getTemplatesByOccasion(occasion),
      falling back to ALL templates when the occasion has none.
   4. Rendering — /w/[slug] does:
         mergeWishWithTemplate(config, template, media) → MergedStage[]
      then hands stages + template.theme to <ExperienceOrchestrator>.
      Settings booleans (enablePoem, enableTimeline, …) can suppress
      legacy stages; the 11 "new" stages are always on if the template
      lists them.

   KNOWN GAPS / BUGS
   -----------------
   a. ONE real template. src/config/occasion list has 7 available
      occasions (birthday, anniversary, valentine, girlfriend-day,
      boyfriend-day, thadingyut, thingyan) but only birthday has a
      JSON — and only "classic".
   b. Occasion ↔ template mismatch. Basics' Occasion select calls
      updateBasics({ occasion }) ONLY — it does NOT reset templateId.
      Pick "Anniversary" and templateId stays "birthday-classic":
      the recipient gets birthday-styled colors/fonts on an
      anniversary wish. The Template select shows birthday-classic
      too (occasion filter is empty → falls back to getAllTemplates).
   c. Dead duplicate registry — src/config/templates.ts lists THREE
      birthday templates (classic, playful, elegant) with thumbnail
      paths, but NOTHING imports it, and playful/elegant JSON does
      not exist. It's leftover from an earlier design; the real
      registry is src/templates/registry.ts. Delete or merge it
      before it confuses anyone again.
   d. src/templates/types.ts has an interface `TemplateRegistry`
      ({ [id: string]: TemplateConfig }) that nothing uses — the
      registry.ts uses inline Record<string, TemplateConfig> instead.
      (That's what the "i don't understand it" comment is about: it
      IS just a typed dictionary — id → template — and it's unused.)
   e. Thumbnails: config/templates.ts points at /templates/*.svg
      which don't exist in public/ — no template picker UI shows
      thumbnails yet, so nothing breaks *visibly*, but don't trust
      those paths.

   WHICH TEMPLATES TO ADD (priority order)
   ---------------------------------------
   Priority is driven by Wave 0 scope (Myanmar recipients first):
   1. anniversary-classic      — #2 occasion, couples are core users
   2. thingyan-classic         — Myanmar New Year, seasonal spike
   3. thadingyut-classic       — festival of lights, second Myanmar pick
   4. valentine-classic
   5. girlfriend-day / boyfriend-day (can share one "romance" theme
      with different copy, or be two thin variants)
   6. birthday-playful + birthday-elegant — resurrect the two that
      config/templates.ts already names; gives birthday (your main
      occasion) real choice.

   HOW TO BUILD ONE CHEAPLY (no code changes needed)
   --------------------------------------------------
   1. Copy birthday/classic.json → <occasion>/classic.json
   2. Change id ("anniversary-classic"), name, description, occasion
   3. Swap theme.colors (and fonts/decorations if desired) — this is
      90% of the visual difference; the stage pipeline is occasion-
      agnostic (letter, photos, poem, timeline fit every occasion)
   4. Add `import anniversaryClassic from "./anniversary/classic.json"`
      + registerTemplate(...) in registry.ts
   5. Add a thumbnail SVG under public/templates/ when a picker UI
      needs it
   6. (Follow-up fix, see 1b) make the Occasion change auto-select
      the new occasion's first template — otherwise nobody will ever
      see your new template.

   Effort per template: ~15 minutes (JSON clone + theme swap + one
   registry line). Variants within birthday (playful/elegant) are the
   same cost.
*/

/* ════════════════════════════════════════════════════════════════
   2. DRAFT SAVING SYSTEM
   ════════════════════════════════════════════════════════════════

   HOW IT WORKS TODAY
   ------------------
   Everything lives in wish-editor.tsx and PATCHes /api/wishes/[id]
   (owner-checked; UpdateWishSchema: title/recipient/sender must be
   ≥1 char when present, config stored as loose JSON — full schema
   only runs at publish).

   There are THREE save paths with different timing:

   a. Seed on load — GET the wish; if config is empty, PATCH
      createDefaultConfig(template) once so the draft has stages.
   b. Basics fields (title, names, occasion, template) —
      updateBasics() → optimistic setWish() → patchWish() IMMEDIATELY.
      A PATCH fires on EVERY KEYSTROKE. No debounce.
   c. Config fields (everything in story/gift/timeline/…) —
      updateConfig() → mergeConfig() into a ref + state → 800ms
      debounce (AUTOSAVE_DELAY_MS) → PATCH the whole config object.
      mergeConfig merges one level deep so a step can send only its
      slice without clobbering siblings.

   UI feedback: saveState "idle | saving | saved | error" shown as a
   small label under the wish title (spinner / check / retry text).

   WHAT'S GOOD
   -----------
   - Optimistic basics updates → typing never waits on the network.
   - Debounced config saves → one PATCH per pause, not per keystroke.
   - configRef pattern → the debounced closure always sends the LATEST
     config, never a stale snapshot.
   - Owner-only PATCH + rate limiting on create; publish re-validates
     everything with the strict schemas.

   PROBLEMS (worst first)
   ----------------------
   1. DATA LOSS ON LEAVE — the "flush on unmount" effect only does
      clearTimeout(). It cancels the pending save instead of sending
      it! Type in any config field, hit Preview (or close the tab)
      within 800ms, and those edits are silently gone. The comment
      says "flush"; the code says "discard". Fix: send the request
      before clearing (plain fetch() in cleanup works during
      unmount; navigator.sendBeacon is the bulletproof variant).

   2. PER-KEYSTROKE PATCH on basics — type "Birthday" → 8 PATCHes,
      each returning the full wish row, each flipping saveState
      saving→saved (label flickers). Network + DB churn for nothing.
      Fix: same debounce pattern as config (300–500ms is plenty —
      validity gating is local state anyway, it doesn't need the
      server).

   3. NO REQUEST COALESCING — if a config PATCH is in flight when
      the next debounce fires, two PATCHes race; responses can arrive
      out of order (server has last-writer-wins, but the UI's
      saveState can say "saved" for the older one). Fix: a tiny
      save queue — if in flight, remember "one more pending" and
      send it when the current one resolves.

   4. FULL-ROW RESPONSES — PATCH returns the entire wish row every
      time; the editor only needs "ok". Returning 204/`{ok:true}`
      shrinks payload (minor, but it's on every keystroke today —
      becomes meaningful once #2 is debounced too).

   5. saveState FLICKER — "Saving…" appears for every single PATCH.
      Standard fix: only show it after ~300ms of pending work, and
      show "Saved ✓" briefly then fade. Today it toggles on every
      burst.

   6. NO PATCH RATE LIMIT — create is limited (10/h), PATCH is not.
      Once #2 is debounced this matters less, but a limit (e.g.
      120/min) is cheap insurance.

   RECOMMENDED ORDER
   -----------------
   1. Fix the unmount flush (correctness bug, tiny diff)
   2. Debounce basics (perf + stops label flicker)
   3. Coalesce overlapping PATCHes (correctness under load)
   4. Trim response + delayed saveState indicator (polish)

   Nothing here needs a redesign — the three-path structure
   (seed / immediate basics / debounced config) is sound; it just
   needs the same debounce discipline everywhere and an actual
   flush on exit.
*/

/* ════════════════════════════════════════════════════════════════
   3. PREVIEW BEHAVIOUR
   ════════════════════════════════════════════════════════════════

   HOW IT WORKS TODAY
   ------------------
   - Route: /w/[slug]?preview=1 (the REAL recipient experience —
     same page, same ExperienceOrchestrator, same stages/theme).
   - Gate (src/app/w/[slug]/page.tsx): a wish that is NOT published
     → notFound() unless preview=1 AND the session user IS the
     owner. Published wishes ignore the flag entirely.
   - Preview chrome: sticky amber banner "Preview — this wish isn't
     published yet." + a <meta name="robots" noindex> emitted.
   - Entry points: "Preview" button in the editor header (disabled
     until a slug exists — always does, slugs are assigned at draft
     creation) and the Publish step. Both do router.push() — same
     tab, editor unmounts.

   IS IT OK? IS IT NECESSARY?
   --------------------------
   NECESSARY — yes, clearly. The builder is a FORM; the product is an
   EXPERIENCE. Without preview the owner publishes blind: wrong
   photos, broken challenge PIN, embarrassing typos — discovered by
   the recipient, not the creator. Preview is the only place the
   real stage pipeline, theme, and challenge gates run before the
   world sees them. Keep it.

   Current quality: functionally correct (owner gate is solid,
   noindex present, banner clear) but three rough edges:

   1. LEAVES THE EDITOR — router.push unmounts the editor, which
      trips the save-flush bug above: preview can show STALE content
      (the last ≤800ms of typing never saved), and "Back" relies on
      Next's client cache to restore form state. Feels fragile.
      Cheapest fix: open preview in a NEW TAB (window.open or
      <a target="_blank" rel="noopener">) — editor stays mounted,
      no state to restore, no race with the pending save.
      Better fix (bigger): an in-builder overlay — a modal with an
      <iframe src="/w/{slug}?preview=1"> — preview without leaving
      at all. Same-tab full navigation then becomes unnecessary.

   2. noindex METADATA PLACEMENT — the <meta name="robots"> is
      rendered inside the page BODY (JSX fragment). Bots that honor
      meta-in-body (Google does) are fine; spec-clean way is
      generateMetadata(), which also receives searchParams — return
      { robots: { index: false, follow: false } } when preview=1.
      Small, worth doing.

   3. NO DRAFT PREVIEW FROM THE DASHBOARD — the wish list has edit
      + copy-link (published only). Owners re-opening a draft from
      the dashboard must enter the editor and hit Preview. A small
      "Preview" action on draft rows (link to /w/slug?preview=1)
      is a two-line addition and matches how people actually think
      ("check the thing I made").

   VERDICT
   -------
   Keep the mechanism (owner-gated ?preview=1 on the real route is
   the right architecture — preview IS production rendering, so it
   can't drift from what recipients see). Improve the flow: new tab
   or iframe overlay, proper robots metadata, dashboard entry point.
   Fix the save-flush bug FIRST — it's what makes current preview
   untrustworthy.
*/
