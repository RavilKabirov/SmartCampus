# Project memory

## Product intent & audience

- Room availability checker SPA: validates booking requests against time constraints, duration limits, and existing bookings using fictional sample data.
- Audience: users needing quick room booking validation with clear, immediate feedback on errors.
- Single-page application, production-quality, fully responsive.

## Brand personality & voice

- Technical, precise communication; error messages are direct and in English (e.g., "Start time must be after the current time.").
- Defect tracking is methodical, with numbered IDs (DEF-01, DEF-02, DEF-03) and a `DEFECT_LOG.md`.

## Visual design & UX direction

- Built with Vite + React + Tailwind CSS + Lucide React icons.
- `@/` path alias maps to `src/` for all project imports.
- No external UI/theme/icon packages beyond what the template provides.
- Design goal: beautiful, non-cookie-cutter, production-worthy.

## Decisions, constraints & rationale

- **DEF-01 fix**: `validateInput` must reject `start === currentMinutes`. Changed boundary check from `start < currentMinutes` to `start <= currentMinutes` per AC1 criterion requiring start strictly later than current time.
- Regression test coverage: `validateInput(540, 600, 540)` → `ok: false` with "after current time" error; `validateInput(541, 600, 540)` → not rejected on this condition.
- Defect log maintained in `DEFECT_LOG.md` with sequential IDs (DEF-01 through at least DEF-03 exist).
- Type checking and build pass after fix.
- Core validation function signature: `validateInput(start, end, currentMinutes)` returns `{ ok: boolean, errors?: string[] }`.

## Open questions & assumptions

- DEF-02 and DEF-03 remain unaddressed; user was asked whether to proceed.
- Exact validation constraints (duration limits, booking overlap rules, time range boundaries) beyond the start-time check are inferred from context but not fully documented.
- Fictional sample data structure and room list details not yet captured.