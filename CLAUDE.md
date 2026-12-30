# Butler

A web app where people in Kuwait book a butler for a day or a week to help with errands.

## Read first
- [docs/PRD.md](docs/PRD.md): what we are building and why.
- [docs/PLAN.md](docs/PLAN.md): milestones, tables and stack.
- @AGENTS.md: notes for this version of Next.js.

## Stack
- `app/`: Next.js 16, React 19, TypeScript, Tailwind CSS 4 (all screens)
- `lib/data/`: the only place that reads or saves data
- `lib/rules/`: booking rules, with tests
- Hosting: Vercel. No database in Part 1. Supabase comes in Part 2.

## How to work
1. **One milestone at a time.** Finish the current milestone in PLAN.md before starting the next.
2. **Plan before you build.** Write a short plan for the milestone and get my OK before writing code.
3. **After each milestone:**
   - Check it works by doing its "Try it" step.
   - Explain the changes in simple words.
   - Commit (using the milestone's commit message) and push.
   - Tick the milestone's box in PLAN.md.
4. **Never change docs/PRD.md without asking me first.**

## Rules from the plan
- Screens use `lib/data`. They never read sample files or browser storage directly.
- Save money in fils as whole numbers. Show KWD with 3 decimals.
- Use Kuwait time (`Asia/Kuwait`).
- Every text is in Arabic and English. Check right-to-left on every screen.
- Never ask for card or bank details.
- The repo is public: no real IDs, phone numbers, addresses or secrets.
