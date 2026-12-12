# AGENTS.md: rules for AI in this project

## 1. About the project
Ration Desk is a simple web app for a welfare desk in Karachi. It helps the desk register families, manage ration stock, give out the monthly ration, and see reports. Users: desk volunteers (daily work) and a supervisor (checks difficult cases). What to build is defined in CLIENT-BRIEF.md and in specs/. This file only says HOW to work.

## 2. Tech and folders
- Next.js (App Router) with TypeScript. Tests with Vitest.
- app/ — pages and UI (routes and components).
- lib/ — business rules only: pure TypeScript functions and data (e.g. ration-desk.ts). No    React, no localStorage, no database code.
- tests/ — Vitest tests for the rules and the app behavior.
- specs/ — feature specs (spec.md, plan.md, tasks.md) that define what to build and how.
- Imports flow one way: `app/` and `tests/` import `lib/`; `lib/` never imports them.
- Types shared by the rules live in `lib/`.
- Ask before creating a new top-level folder.
## 3. Commands
- Install: `npm install`
- Run the app: `npm run dev`, then open http://localhost:3000
- Run tests: `npm test`
- Check the build: `npm run build`
- Run every command from the repo root.
- Do not change npm scripts or config files unless the task says so.
- Never edit or commit `.next/`, `node_modules/` or `.env`.

## 4. How we work
 - Read the feature's spec.md, plan.md and tasks.md in specs/ first, before writing any code.
- Follow the tasks in order. Do ONE task at a time, then stop and report what you did.
- Do not start the next task or the next feature until I say so.
- Change only the files the current task needs. Do not edit other files.
- If the spec is unclear or a detail is missing, ask me. Do not guess.
- Before coding, name the task number and the R-IDs it covers.
- After a task, report files changed plus the real test and build output.
- If tests or the build fail, stop and report; do not start the next task.
- Do not refactor, rename or tidy anything the task does not mention.
- The spec is the source of truth for its feature; if it conflicts with the brief, stop and ask.
- Never edit a spec file except ticking `tasks.md`.
## 5. Code rules
- Keep business rules in lib/ only. UI code in app/ calls lib/; it does not repeat the rules.
- No React, localStorage or database code in lib/.
- Write small functions with clear, simple names. One function, one job.
- Use TypeScript types. Do not use any.
- Do not add new libraries without asking first.
- Export only the names in section 9; keep helpers unexported.
- A user mistake returns `Result`, never a thrown error.
- No `Date.now()`, randomness or global state in `lib/`; the caller passes date and month in.
- Reuse `AREAS` and `ITEMS`; do not retype those lists.
- No console output of names, CNICs, phones or income.

## 6. Testing rules
- Every acceptance criterion in the spec has a test, and the test name starts with its ID (e.g. R1).
- Never delete, skip or weaken a test to make it pass. If a test fails, fix the code.
- Write or update the test together with the code it checks.
- Run npm test before you say a task is finished.
- One test file per module in tests/, named after the module.
- Use fixed made-up inputs and fixed dates; never depend on today's date.
- Test exported behavior only, not private helpers.
- Run the tests for the changed module first, then `npm test`.


## 7. Safety and data
- Use made-up data only. Never use real people's CNICs, names or phone numbers, in code, tests or examples.
- Treat a CNIC as private. Never show or log a full CNIC; always follow the masking rule in the spec.
- Never put secrets (keys, passwords, tokens) in code. Use .env for them. Never commit .env; only .env.example is committed.
- Ask me before installing a package or deleting a file.
- Mask the CNIC in UI, error messages and logs; never print the raw value.
- No CNIC or phone in URLs, file names, commits or screenshots.
- Validate before saving; if any check fails, save nothing.
- Document every `.env` key in `.env.example` with a fake value.

## 8. A task is done when
- The task is completed exactly as the spec describes, and nothing extra was added.
- Its tests are written and npm test passes.
- npm run build passes.
- The task is ticked in tasks.md.
- Tick `tasks.md` only after that task's tests and build pass.
- Paste real output; never claim green without running it.
- Say which tests you added or changed, and why.

## 9. Function names (do not change)
The lead's tests use these. They are written in `lib/ration-desk.ts`.
- Keep every name, input and output in `lib/ration-desk.ts`. Build the insides only.
- `lib/ration-desk.ts` holds the rules only. No React, no localStorage, no database code in it.
- If a change card adds a new input, add it to `lib/ration-desk.ts` and to this list.
- Never rename, remove or reorder an export; change a signature only when a change card asks.
- New inputs join the types in `lib/ration-desk.ts`; update this list in the same task.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
