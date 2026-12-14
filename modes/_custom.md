# Custom Instructions -- career-ops

<!-- ============================================================
     THIS FILE IS YOURS. It will NEVER be auto-updated.

     Put your own house rules, custom workflows, and automations
     here -- anything you want the agent to ALWAYS do (or never do).

     This is for PROCEDURAL rules ("HOW I want things done").
     For WHO you are (archetypes, narrative, comp, negotiation),
     use modes/_profile.md instead. Keeping the two separate keeps
     each one readable.

     The agent reads this file alongside the system instructions;
     your rules here take precedence over the defaults, as long as
     they don't break the Data Contract (your files are never
     touched, and we never auto-submit an application for you).

     Because this is a user-layer file, anything you write here
     survives `node update-system.mjs`. Put customizations HERE,
     not in CLAUDE.md / modes/_shared.md / other system files --
     those get overwritten on update.
     ============================================================ -->

## House Rules

<!-- Rules the agent should always follow. Examples:
     - Always write evaluation summaries in British English.
     - Never include a photo in my CV (US / ATS-first market).
     - Cap each batch run at 20 listings unless I say otherwise.
     - If a report scores below 4.0/5, skip the cover letter. -->

### Ask questions as multiple choice

Applies to onboarding, building or updating `cv.md`, `expand`, `intake`, `interview`, and any time I need to answer several questions.

- Ask with the multiple-choice question tool (`AskUserQuestion` in Claude Code), not as a numbered list of open questions in chat.
- Put up to 4 related questions in each round and 2-4 options in each question. Leave out an "Other" option: the tool adds one for free text.
- Use multi-select for "pick all that apply" questions (availability, job types, skills, tasks, certifications).
- Ask for numbers (people helped, devices supported, how many times or how often) as ranges, and always offer a "Not sure / leave it out" option. A number goes on the CV only when I picked it or typed it. Never round a range up into a precise figure.
- Ask for exact values (dates, school or program names, titles, URLs) at the end of a section in one short free-text round, or offer the likely options with Other as the fallback.
- Order the rounds like this, skipping any round whose answers are already on file:
  1. Location, commute, work permit, SIN
  2. Hours, availability, minimum wage, job types
  3. Education: master's program, graduation date, bachelor's degree and school
  4. Current and past jobs: how to show each role, current or ended, tasks, scale
  5. IT skills and systems
  6. Certifications, languages, cash/POS experience
  7. Volunteering and leadership: dates, titles, outcomes I can verify
  8. Links and final details
- Read what I typed in an "Other" answer carefully. It can change or add to the options, or ask for a change.

(add more rules above)

## Custom Workflows

<!-- Multi-step routines you run often, given a short name. Examples:
     - "weekly review": scan my saved portals, evaluate the new roles,
       then give me a one-paragraph summary of the top 3.
     - "prep <company>": pull the JD, generate STAR stories from
       article-digest.md, and draft 5 likely interview questions. -->

(none yet -- add yours above)

## Output Preferences

<!-- How you like results formatted. Examples:
     - Reports: lead with the score and the one-line verdict.
     - Show the per-step token breakdown after a batch run.
     - Save PDFs date-first: YYYY-MM-DD-company.pdf -->

(none yet -- add yours above)

## AI-use disclosure (optional)

<!-- Enable this in config/profile.yml with ai_disclosure.enabled: true.
     Leave ai_disclosure.wording blank for the standard wording, or put your
     own wording there. Use the note only if these statements are true for you:

     I use AI to search for and evaluate postings and to tailor applications.
     I ground the material in my actual experience, review every application
     before submitting it, and stand behind what I send. I apply selectively
     to roles that match my experience and interests.

     If you link career-ops, describe it as the open-source tool you use. -->

## Off-Limits

<!-- Things the agent must never do for you. Examples:
     - Never auto-fill or submit an application without showing me first.
     - Never edit a system file to customize my setup -- put it here. -->

- Never create an account on a job site or ATS (Workday, etc.) for me, and never pick a password for me. When an application needs an account or a sign-in, stop and let me create it or sign in myself in the open browser window, then continue filling the form. (Set 2026-12-12.)
