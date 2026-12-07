# Becoming launch board

Target: January 1, 2027. Target is conditional on readiness, not a guarantee. Update this tracker as work is completed; distinguish implemented, tested and released.

## Approved
- [x] Desktop and mobile visual direction (APPROVED-VISUAL-DIRECTION.md)
- [x] Application wireframe (APP-WIREFRAME.md)
- [x] Experience design standard (EXPERIENCE-DESIGN-STANDARD.md)
- [x] Initial scoped CSS design tokens committed (not yet build-tested)

## Dec 6–10 — Foundation
- [ ] Preserve canonical artwork files and create optimized clean assets
- [x] Implement responsive public landing and auth links (user approved appearance; accessibility/runtime checks pending)
- [x] Implement authenticated Today shell reusing existing functionality (runtime verification pending)
- [ ] Reconcile repair branch, verify migrations, resolve reflection saves and selected-year persistence
- [ ] Build and test mobile and desktop previews

## Dec 11–16 — Personal experience
- [ ] Annual board and monthly chapter redesign
- [ ] Non-destructive image fit, zoom and positioning
- [ ] Optional annual/month/week/day goal links, weekly and daily planning
- [ ] Dreamarium, private by default
- [ ] Distinct artwork and usable layouts for each destination

## Dec 17–22 — Shared experience (stretch if personal gates not met)
- [ ] Invitation-only friends and circles, access controls and revocation
- [ ] Shared goals and encouragement
- [ ] Polls, events, RSVP and calendar

## Dec 23–27 — Polish and verification
- [ ] Installable PWA and safe caching
- [ ] Responsive, keyboard, contrast, reduced-motion and touch tests
- [ ] Save/reload, conflict recovery, account isolation and privacy tests
- [ ] Dependency audit and production build
- [ ] Original artwork, empty/error/loading states, performance review

## Dec 28–31 — Beta
- [ ] Family/friends beta with consent and feedback
- [ ] Fix release blockers, verify rollback and recovery
- [ ] Explicit approval before merge or production deployment

## Jan 1 — Conditional launch
Personal core must be reliable and beautiful; defer unfinished social features rather than expose broken or unsafe functionality. No destructive migration, production deploy or merge without explicit approval. No user data changes made by this tracker.

## Current next action
Landing preview route /landing-preview committed in 773d583742374f23d450bd62c4a1ebf9e437c037. Responsive structure and auth links implemented; temporary SVG architectural study is not approved production artwork. Next: preserve approved reference assets, replace temporary illustration, verify build and inspect desktop/mobile preview. Keep repair work visible as a release blocker. Update checklist only on evidence.

## Implementation log — December 6
- Public root route updated in ccfd461187efba4bfe5845131a0701bc53a65e1f; original artwork and verification outstanding.
- Authenticated /home Today shell updated in ce526c3a506c530f91df0dc7b0362ae3ea840265; existing AnnualCollage retained, live local date, links to months and overview. Temporary sun icon, not final artwork. Daily actions and connected goals not implemented. Build and auth verification pending.
- Next: align shared navigation and auth screens, then resolve repair blockers before release. Artwork remains outstanding.

## December 6 — artwork and Today
- Approved artwork ZIP uploaded on design branch; build extraction added in 03ee9442850ff3894b66dc5636fbc52eedc98a60. Landing reconstructed in 6b0d90f536bb679fdc1483989029fd9e80d8c87e; user approved appearance. Build extraction portability and full responsive/accessibility checks pending.
- Today updated in 3fbc5fae02b27627e4ab5c943e5c28893a9c1ffc: approved artwork reused temporarily, real current-month links, weekday prompts, existing annual board retained. Distinct Today artwork and daily goal actions pending. No data schema changes.
- PR #3 draft; main untouched. Next: verify preview and fix selected-year persistence and reflection saving before expanding personal features.

## December 6 — verified foundation and Studio requirements
- User verified existing-account login, annual board access, selected 2027 surviving refresh, and reflection save surviving refresh after installing migration 005. Preview branch environment names corrected. Production unchanged.
- Retry visibility fixed and writing debounce implemented; rapid typing, navigation and offline recovery still require testing.
- Photo framing controls implemented in annual and monthly editors; optional fit, zoom and focus metadata preserve existing appearance. Build and persistence testing pending; verify migration 004 before board save tests.
- User explicitly requires Canva-like editing: free movement, arbitrary planar tilt/rotation, resize, and exact arrangement persistence. Preserve originals and existing layouts. Add independent frame dimensions, direct photo pan/zoom, touch gestures, undo/redo, alignment guides and snapping, text/quotes/decorative elements as subsequent Studio improvements. Test desktop and mobile before marking complete. Keep explicit Save/Cancel and confirmed save status.

## Approved Studio checkpoint — December 6
User enthusiastically approved the direct photo editing experience: “it is perfection! save this!! push it up! make it so! I love it!” Preserve the approved interface and gestures. Checkpoint code commit `6656e49e7ce5bc0326d1d33fe39ea995a2c7a5c6` includes contextual controls, fit-to-photo dimensions, eight handles, crop mode and undo/redo. Approval is not a substitute for persistence, mobile or security tests. Further gestures must be additive and preserve existing behavior. No production merge yet.

## Approved annual shell and chapter rollout
- User viewed and approved annual studio appearance after 4769dfe1734ebdf36e90f0b17cb5b85ee390a9a3. Preserve this checkpoint.
- Monthly shell b2d97b690b75320271bc25ed30376c90788f140e, chapter identity data dfdd26691c563690e0108285806404e9e7123dbd, chapter header/navigation 07496bd426c7ebe98ca189858707f04dc26f79fa, redesigned selector implemented. Individual artwork not yet installed; approved landing image reused temporarily. User requests imagined Germany, Croatia, Italy, Hawaii, Bali, Thailand, France, Spain and Mediterranean influences, with learning, growth and imagination; no literal landmarks or geometric placeholders. Runtime, touch and persistence checks pending. No production merge.
