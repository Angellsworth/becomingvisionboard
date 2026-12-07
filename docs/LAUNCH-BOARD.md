# Becoming launch board

Target: January 1, 2027. Target is conditional on readiness, not a guarantee. Update this tracker as work is completed; distinguish implemented, tested and released.

## Approved
- [x] Desktop and mobile visual direction (APPROVED-VISUAL-DIRECTION.md)
- [x] Application wireframe (APP-WIREFRAME.md)
- [x] Experience design standard (EXPERIENCE-DESIGN-STANDARD.md)
- [x] Initial scoped CSS design tokens committed (not yet build-tested)

## Dec 6–10 — Foundation
- [ ] Preserve canonical artwork files and create optimized clean assets
- [ ] Implement responsive public landing, auth links and accessible navigation
- [ ] Implement authenticated Today shell reusing existing functionality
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
