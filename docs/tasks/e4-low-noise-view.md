# E4 — low-noise application view in the employer workspace

Status: implemented on branch `e4/low-noise-view` (2026-12-01); `main` keeps E1 only. Source plan: Supersprint week 2, experiment E4 (idea I8, opportunity OP1) in the AIPH3 Super Brain vault, `3-Projects/doroboty-ai/supersprint/tydzien-2-ponowny-zakup/experiments/bet-pack.md`.

## Intent

Test whether recruiters choose more accurately whom to invite when the application is shown **without noise**: the candidate's original answer by default, the assistant-polished answer only after a click, and no Match Score. E1 adds information (scope fields, idea I2); E4 removes what misleads (idea I8). Comparing both tells whether structure is needed or removing noise is enough.

Task per participant (6–8 recruiters, not the E1 participants, ~30 min): identical to E1. For each of two jobs, invite exactly 3 of 8 applicants and write one sentence about what each invited person did themselves. One job shows version A (today), the other version C (low noise).

## Scope

- Employer candidate list `/#/app/kandydaci` (EMP-07): in version C the card shows an excerpt of the original answer ("Odpowiedź kandydata") and no Match Score.
- Employer application detail `/#/app/kandydaci/:id` (EMP-08): in version C the Answer tab shows "Odpowiedź kandydata" (original), then a disclosure button "Pokaż wersję po asystencie" that reveals the submitted, assistant-polished answer. No Match Score in the header or elsewhere.
- Candidate views are unchanged: a candidate always sees their own submitted answer.
- Out of scope: hiding the score outside E4 scenarios, logging disclosure clicks (the facilitator notes them), candidate application form.

## Decisions

1. **No variant switch.** As in E1, version is a property of the data: an application with optional `originalAnswer` renders as version C for the employer. Fits the rule against hidden local switches and experiment metadata (OPS-02, OPS-05, CAN-11).
2. **Reuse the E1 scenarios.** `scripts/e4-scenarios.mjs` reads `docs/case/e1/scenario-pola-*.json`, removes the scope fields and adds `originalAnswer` from `application_answer_raw` in the course `applications.csv` (matched by source application id). Same 16 applications, same IDs, same list order, so the facilitator outcomes file and `scripts/e1-score.mjs` work unchanged.
3. **Counterbalancing through two importable files:** `docs/case/e4/scenario-szum-K.json` (version C on job K) and `scenario-szum-Z.json` (version C on job Z).
4. **Score labels version C.** `scripts/e1-score.mjs` reports "C (bez szumu)" for jobs whose applications carry `originalAnswer`.

## Model change

Optional `originalAnswer` (plain text) on `applicationSchema`. Optional keeps version-1 saves and imports valid; no version bump.

## Acceptance criteria

- Version A applications look exactly as today; version C applications show the original answer first, the polished answer only after the disclosure, and no Match Score, on list and detail, desktop and mobile (320px), keyboard accessible (`aria-expanded`, `aria-controls`), Poster People design system.
- Both E4 scenario files import without validation errors; the E1 scenarios still behave as before.
- The export contains everything needed to score hits; no outcome is visible in the UI or present in the scenario files.
- FEATURES.md updated (EMP-07, EMP-08); format, lint, typecheck, unit tests and build pass.
