# Connected intentions
Annual: Imagine your life. Monthly: Give it direction. Weekly: Make room for it. Daily: Live a little of it.
Optional parent links, not a compulsory hierarchy. Existing annual theme, monthly direction, practices and reflections are preserved. Intentions are additional private records, not replacements.
Example: make more family memories (year) -> start a dinner tradition (month) -> ask for a date (week) -> send the invitation (day).
No streaks, penalties, productivity score or automatic rescheduling. Users may complete, reopen, edit or unlink. No automatic sharing. Dates use local calendar dates; weeks start Monday and overlap adjacent months/years.
Migration 007 is new-table-only, owner-scoped RLS and parent foreign key, strict parent period rules. It must be reviewed/applied explicitly and tested with two test users before enabling persistent UI. Parent deletion is restricted until children are unlinked. No existing data is altered.
Next: build accessible annual/monthly/weekly/today cards, then verify persistence, parent linking, date boundaries, access isolation and failure handling. Today uses actual current date independent of selected board year.
