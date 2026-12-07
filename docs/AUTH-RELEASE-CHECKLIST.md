# Authentication and first-visit release gate
December 7, 2026. Blocking onboarding expansion until front-door flows are reliable.
## Observed
- Test user reported no confirmation email; screenshot shows custom SMTP disabled. Supabase default provider restricts recipients to project team and has a project-wide two-email/hour limit. Check Auth logs for the actual attempt; do not claim delivery from signup success.
- Previous confirmation page used legacy styling and sign-in control was not apparent.
## Source review and committed fixes (not live-tested)
- Confirmation portal with resend and different-address options; login links to resend; friendlier login errors; forgot-password portal updated.
- New-account welcome entry and metadata step exist; full routine autofill not implemented.
- Missing explicit signup confirmation/callback/error routes; inspect actual configured templates and redirect allowlist before implementing.
- Reset page may remain stuck on checking when an ordinary existing session is present, and recovery event/code exchange requires verification. Align signup/reset password requirements.
## Configuration gate
- [ ] Configure verified sending domain and custom SMTP; keep confirmation enabled, keep secrets outside repository and chat.
- [ ] Inspect Auth logs, provider delivery/bounce logs, rate limits, link tracking and exact allowed redirect URLs for stable test and production origins.
- [ ] Verify confirmation/recovery templates and token exchange (including different browser/device); reject arbitrary redirect destinations.
## Functional acceptance scenarios (all pending)
- [ ] Fresh account, correct address, confirmation delivered, link opens correct environment, welcome setup appears.
- [ ] Typo/wrong address: change address or restart signup with clear navigation.
- [ ] Missing/delayed email, resend cooldown, provider outage, rate limit: actionable feedback without false delivery claims.
- [ ] Existing account and wrong password: safe generic messaging and recovery; avoid account enumeration.
- [ ] Expired, already-used, malformed or missing confirmation/recovery token: recovery page with sign-in and resend links.
- [ ] Password reset requested and completed from same and different browser; password mismatch/weak password; verify new password works and old fails.
- [ ] Signed-in visitor opens recovery URL without valid token: no indefinite spinner or false recovery success.
- [ ] First-time setup skip, interruption, refresh, resume, returning user; preserve existing data and do not duplicate schedule entries.
- [ ] Logout, expired session, direct private route while signed out, switching between two consenting test accounts; RLS and storage isolation.
- [ ] Email change and confirmation on appropriate addresses; cancellations, failure and retries.
- [ ] Mobile keyboard, focus, contrast, visible buttons, back navigation, screen reader feedback.
- [ ] Clear privacy/support route and account deletion/export plan.
## Evidence
Use synthetic test accounts and record results without passwords, tokens or other secrets. Build success does not satisfy functional acceptance. Do not merge main or alter live settings without approval.
