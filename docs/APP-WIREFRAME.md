# Becoming application wireframe

Proposed December 6, 2026; approved visual direction remains unchanged. Product wireframe for review, not implemented functionality.

## Preserve existing bones
Existing home renders AnnualCollage. MonthlyView renders MonthlyCollage, BecomingDirection, BecomingPractices and MonthlyReflection keyed by year and month. Preserve annual_collages, monthly_collages, practices and practice_completions and existing user data. Reconcile repair branch before implementation.

## Navigation
Public landing -> sign in / onboarding -> Today. Mobile primary tabs: Today, Becoming, Dreams, People, Plans. Profile/settings via header. Desktop equivalent navigation with wider layouts.

Today: guiding intention, daily actions, existing practice check-ins, upcoming plans, optional creative prompt. Becoming: year/month/week/day views, boards, goals, practices, reflections and year overview. Dreams: Dreamarium and vision studio; dreams need not become goals. People: friends, private circles, shared goals and encouragement. Plans: calendar, events, voting, RSVP.

## Alignment model
Annual intention -> monthly goal -> weekly step -> daily action. Optional explicit parent links; allow independent goals, multiple steps, recurring practices, rest, rescheduling and revision. Weeks may span months or years; use local dates and explicit goal links rather than inferring parent from dates. Keep completion and reflection distinct; no forced completion percentages or streaks. Shared goals require explicit consent; personal reflections private by default.

Example: annual intention make family memories -> January monthly goal start family dinners -> weekly step choose date -> daily action send poll -> shared calendar event -> memories and reflection.

## Build order
1. Resolve saving, year selection and photo framing; preserve existing data.
2. Responsive approved public landing and authenticated Today shell; reuse existing screens.
3. Explicit goals and optional alignment links, weekly and daily views; validate ownership, dates, recovery and cross-device saves.
4. Dreamarium and creative tools.
5. Invitation-only circles, shared goals, encouragement, polls and calendar.
6. Installable PWA, accessibility, mobile testing and beta release gates.

No schema changes, deployment or merge authorized by this wireframe. Exact goal schema, navigation labels, onboarding and visual details remain proposals pending review. Existing database script inspected; live schema not verified here.
