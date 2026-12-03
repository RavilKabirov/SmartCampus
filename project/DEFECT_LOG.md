# Defect Log: Smart Campus Room Availability Checker

Date: 2026-10-29
Scope: Edge-case checks of the availability logic (acceptance criteria AC1 to AC5), source review of the time inputs and duration presets, typecheck, and lint.

## Summary

| Result | Count |
|---|---|
| Logic edge tests run | 35 |
| Passed | 33 |
| Failed | 2 (both logged as defects below) |
| Typecheck | Passed |
| Lint | 0 errors, 1 warning |

## Open defects

### DEF-01: Start time equal to current time is accepted (High, violates AC1)

- **Requirement:** Start must be *after* the supplied current time.
- **Actual:** A booking starting at exactly the current time (e.g. current 08:00, start 08:00) is accepted and can show "Available".
- **Cause:** The check in `validateInput` uses `start < currentMinutes`; it should be `start <= currentMinutes`.
- **Failing test:** AC1-g.

### DEF-02: Clearing or partially typing a time field snaps it to 00:00 (Medium, usability)

- **Where:** The onChange handlers for Current Time, Start Time, and End Time in the app screen.
- **Actual:** An empty time value is read as `0`, not as "no value". Clearing a field, or the brief empty state while a browser time field is being typed, sets it to 00:00 immediately. Users cannot clear the field and retype naturally, and a partial entry can produce a misleading "start must be after current time" error.
- **Cause:** `Number("")` returns `0`, so the `Number.isNaN` guard never triggers.
- **Failing test:** UI-a.

### DEF-03: Quick duration presets can push end time past midnight (Medium)

- **Where:** Quick duration buttons (30, 60, 90, 120 min).
- **Actual:** Starting at 23:00 and pressing 60 min sets end to 24:00 or later. The validator reports "End time cannot be after 24:00", but the end field cannot display values past 23:59, so it goes blank while the stored value is still shown in the duration text and error.
- **Cause:** `applyDuration` does not clamp the end value to the 24:00 limit.
- **Evidence:** Formatting 1470 gives "24:30" (FMT-d).

### DEF-04: Bookings ending exactly at midnight cannot be requested (Low)

- **Actual:** The time inputs top out at 23:59, so the end of 24:00 (1440) that AC1 allows cannot be entered by hand. Only a preset could reach it, and that path is broken by DEF-03.
- **Impact:** Late-evening requests that run to midnight are not possible.

### DEF-05: Timeline only shows 07:00 to 22:00 (Low)

- **Actual:** Bookings or requests outside 07:00 to 22:00 are clipped to the edges of the timeline. A 06:00 request appears to start at 07:00, and a 22:30 booking is not visible.
- **Cause:** Fixed `DAY_START` and `DAY_END` constants in the screen.

### DEF-06: Stale lint suppression comment (Low)

- **Where:** The timeline hour-markers `useMemo` in the screen.
- **Actual:** An `eslint-disable-next-line react-hooks/exhaustive-deps` directive is no longer needed; lint reports a warning.
- **Fix:** Remove the directive, or add the missing dependency if one is needed.

### DEF-07: Room cards do not announce selection state (Low, accessibility)

- **Actual:** Room cards are buttons, but they have no pressed/selected state for screen readers. Only the visual highlight shows which room is chosen.

## Passed checks

- AC1: Start of 0 accepted; negative start rejected; end of 1440 accepted; end of 1441 rejected; start equal to end rejected; start after end rejected; start one minute after current accepted; start before current rejected.
- AC2: Duration of exactly 120 accepted; 121 rejected; 1 minute accepted.
- AC3: Blocked room rejected for a free slot, with a reason that mentions "blocked".
- AC4: Full overlap, covering overlap, and 1-minute overlap rejected; touching at the end and at the start allowed; a booking in another room does not conflict; no bookings means available; the check does not modify booking data.
- AC5: No room selected gives Unavailable with a reason; Available has no reasons; the overlap reason names the conflicting booking; multiple invalid inputs are all reported.
- Typecheck of the whole source passes.

## Test method

The edge tests were run as a temporary script against the logic module and removed afterwards. No test framework was added to the project, so these tests are not part of the codebase.
