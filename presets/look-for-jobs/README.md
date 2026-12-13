# Preset: "look for jobs for me"

A review-first way to run career-ops. You say **`/career-ops hunt`** (or just "look for
jobs for me"), and career-ops:

1. scans your tracked companies and sweeps every public Greenhouse, Lever and Ashby board
   for postings from the last 2 days;
2. drops closed postings, out-of-scope locations and levels, and duplicates, and sets aside
   reposts that hide the employer;
3. scores every survivor with a full A-G report, in parallel;
4. drafts a tailored **markdown** CV for every job that clears the CV gate (3.0 by default);
5. files each job in its own folder in `output/`, named by score, e.g.
   `output/3.8_018-acme-senior-software-engineer/`, holding the CV draft and the report;
6. adds new employers it found to your company list (optional rule);
7. hands back one table, sorted by score, with when and where each job was posted.

You then review each folder, edit the CV, run `/career-ops cover` for the cover letter,
render the PDF when the CV is ready (`/career-ops pdf`), and run `/career-ops apply`.
Nothing is ever submitted for you: apply stops before Submit.

## Set up

1. Install career-ops and finish onboarding (your CV, `config/profile.yml`,
   `modes/_profile.md`).
2. **House rules:** paste the bullets from [`_custom.md`](_custom.md) into your
   `modes/_custom.md`.
3. **Filters (optional):** [`portals-filters.yml`](portals-filters.yml) has the location and
   title filters this preset was built with (Canada, junior through Senior, software /
   forward deployed / AI / SRE). Swap them into your `portals.yml` and adjust.
4. Run `/career-ops hunt`.

## Keep it running

In Claude Code, `/loop 3h /career-ops hunt` repeats the hunt every 3 hours while the
session stays open. Stop it by asking Claude to cancel the loop.

## What goes where

| Path | What it is |
|---|---|
| `output/{score}_{NNN}-{company}-{role}/` | One folder per job: the CV draft to edit, the report, later the cover letter and PDF |
| `reports/NNN-*.md` | The same reports, where the tracker links them |
| `data/applications.md` | The tracker (`/career-ops tracker`) |
| `data/pipeline.md` | The inbox: Pending postings and what each run processed |

`node organize-output.mjs` rebuilds the folders from `reports/` at any time.
