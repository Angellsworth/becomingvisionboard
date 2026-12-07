# Becoming 2.0 — master roadmap
Updated December 7, 2026. Target: January 1, 2027, conditional on release gates. This is the working checklist, not a claim that all features are tested.
## Product promise
Vision is the heart of Becoming. Intentions give vision meaning; Rhythm makes room for it; Today helps people live it; reflection honors growth. Becoming should help people spend more time living, not more time using Becoming. Preserve creative freedom, approved artwork, existing data and the freeform collage editor. No guilt, forced goals, or automatic sharing.
## Development rules
Work in order, complete coherent user journeys, and capture new ideas in the backlog. Fix blocking defects before expansion. Keep main unchanged until explicitly approved. Additive database changes require explicit user approval. A green build is not a functional test. Mark items complete only with evidence. Use actual dates, private per-account data, explicit consent and clear distinction between plans and recorded actuals.
## 1 — Stabilize (current)
- [x] Latest correction 0031dcc: GitHub verification #83 passed typecheck, build and high-severity dependency audit; user reported Vercel Ready.
- [x] User verified migrations 009–011 and recurring commitments visible.
- [ ] Confirm migration 012 exists, RLS enabled and owner policies work.
- [ ] Test single occurrence edit, overnight continuation, skip, restore and reload.
- [x] Add automated tests for recurrence, midnight, overlap, exception and capacity arithmetic. Verification #86: 12 passed, 0 failed; typecheck, build and high-severity audit also passed. These are pure calculation tests, not database or browser tests.
- [ ] Preserve historical schedules with future-only series revisions; define effects on existing exceptions and avoid destructive edits.
- [ ] Reconcile estimated vs timed categories without misleading capacity after shortened/skipped commitments; label unknown time and protect recovery.
- [ ] Verify sleep logging, recorded budget preservation, and missing vs zero.
- [ ] Verify account isolation, signed-out access, storage and invitation acceptance/revocation with two consenting test accounts.
## 2 — Rhythm
- [ ] Dedicated Rhythm page; retain links from Intentions; navigation Today / Intentions / Rhythm / Vision / People, Account via profile.
- [ ] Unified optional conversational setup: enter commitments once, preserve drafts, review and approve.
- [ ] Daily and weekly agenda; monthly/yearly totals using actual calendar dates, clear planned versus actual and nominal vs elapsed time.
- [ ] Generic activity accounting, editable actuals, history and meaningful empty states.
- [ ] Capacity-aware advice and Art of a Loving No; never automatically sacrifice sleep/recovery.
## 3 — Intentions
- [ ] Simplify existing library; consistent create/edit/connect/complete across pages; private first.
- [ ] Turn intentions into actions with optional cue, duration, frequency and priority.
- [ ] Suggest available times, show tradeoffs, require approval before scheduling.
- [ ] Link dated actions to saved intentions and handle reschedule/skip without guilt.
## 4 — Today
- [ ] Clear daily summary and local-time-aware planned activity, next activity, and quick optional check-ins.
- [ ] Sleep hours/minutes entry and convenient actual activity logging; no inference of actual behavior from schedule.
- [ ] Optional guidance based on recorded evidence, no medical claims.
## 5 — Vision (core, not secondary)
- [x] Annual/monthly freeform collage editor and approved artwork user-tested.
- [ ] Clear annual/monthly/retrospective navigation; preserve existing boards and year selection.
- [ ] Verify all twelve chapters, lunar/zodiac labeling, image persistence, editing on mobile and account isolation.
- [ ] Connect vision, intentions, lived actions and memories without requiring every image to have a measurable goal.
- [ ] Annual reflection: life imagined, life lived, person becoming. Accurate recorded totals; no reconstructed actuals.
## 6 — People
- [ ] Verify invitation lifecycle and privacy; show both incoming and outgoing shared intentions.
- [ ] Simple opt-in encouragement, clear sharing and revocation controls.
## 7 — Release
- [ ] Optional first-visit journey with explore/skip; returning users land on Today.
- [ ] Update landing promise while retaining approved visuals and portal; consistent page styling and navigation.
- [ ] Test sign-up, email confirmation, login, recovery, logout, existing data and new user flows.
- [ ] Account privacy preferences, export/deletion approach and honest data-use disclosures.
- [ ] Mobile, keyboard, focus, contrast, screen reader, touch targets, collage alternatives, performance and failure recovery.
- [ ] Verify all required migrations and deployment config; review test results and explicit production approval.
## Backlog — do not interrupt current milestone
- Optional image on an intention, optionally add to annual/monthly vision board, with user-controlled placement and no automatic sharing; decide whether image is a reference or copy, and preserve freeform edits and deletion semantics.
- Birth time/location only if optional and meaningful; avoid unnecessary collection.
- Reusable circles, collaborative plans, date voting, voluntary availability, shared memories.
- External calendars, opt-in notifications, installable/native app, richer companion personalization.
- Full retrospective time reports and export beyond minimal accurate launch experience.
## Evidence and open questions
See docs/LIFE-BUDGET.md and docs/BECOMING-CIRCLES.md. Current audit is source review plus user screenshots and CI, not independent authenticated end-to-end testing or accessibility certification. January launch scope can be reduced rather than shipping unreliable features. First next action: verify migration 012 and single-occurrence behavior, then automated time tests.
