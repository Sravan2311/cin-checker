# CIN Checker

A single-page website where anyone can paste an Indian company's **CIN**
(Corporate Identity Number) or an **LLPIN** and get a clear, plain-English answer:
what each part means, or exactly which part is wrong and what to do next.

Built for the FileSure AI Builder internship project round (AI tools explicitly allowed).

## What it does

- **Valid CIN** → visual, colour-coded breakdown of all six parts:
  listing status (L/U), industry (NIC) code, state of registration,
  year of incorporation, company type, registration number — each explained
  in plain English.
- **Invalid CIN** → pinpoints the exact problem: too short/long, a letter where
  a digit belongs (with the position number), unknown state code, unknown
  industry division, unknown company-type code, future incorporation year, etc.,
  each with a concrete next step.
- **Messy input is fine** — lowercase, spaces and hyphens are cleaned up
  (`u62013 mh 2023 ptc 411571` works), and the cleaned standard form is shown.
- **LLPINs are recognised** (`AAB-1234`, with or without the hyphen) and
  explained as LLP IDs, not company CINs.
- **Legacy codes are handled honestly** — e.g. `OR` (old Odisha), `UA`/`UR`
  (old Uttarakhand), `TG`/`TS` (both used for Telangana), `CT` (Chhattisgarh),
  plus newer Registrar codes (DC, MR, ME, UW, WR) are explained rather than
  rejected.
- **Industry codes** use NIC 2008 divisions (first two digits) plus a table of
  common specific codes (e.g. 62013 = IT/software). If the exact 5-digit code
  isn't in the table but the division is real, it says so instead of guessing.
- Clickable examples for every case above. Mobile-friendly, accessible
  (labels, focus states, aria-live results). No data leaves the browser.

## The honesty rule (important)

This tool checks **format only**. A correct format means the number is *shaped*
like a real CIN — it does **not** prove the company exists, is active, or who
runs it. The page says this clearly on every result and tells the user how to
verify officially: **mca.gov.in → "View Company / LLP Master Data"**, searching
by CIN/LLPIN or company name. The tool never invents a company name, status or
directors, and never claims to have checked the MCA register.

## How to run

No build step, no dependencies.

- Just open `index.html` in a browser, **or**
- Serve the folder: `python3 -m http.server` then visit `http://localhost:8000`

Run the tests (Node.js):

```bash
node test.js
```

## Files

| File | Purpose |
|---|---|
| `index.html` | Page structure and copy |
| `styles.css` | Styling (responsive, colour-coded segments) |
| `app.js` | All logic: data tables, `checkInput()` validator, browser UI. Also exportable for Node tests |
| `test.js` | Test cases (the 7 brief samples + extra edge cases) |
| `ai-chats/` | AI chat exports for submission (see its README) |

## Decisions

- **Static site, zero backend** — the check is pure format logic, so it runs
  entirely in the browser. That keeps it free to host, instant, and private.
- **Warnings vs errors** — legacy state codes and unknown-but-plausible
  industry sub-codes are *warnings* (the CIN can still be real); unknown state
  codes, unknown company types, future years and wrong character classes are
  *errors*.
- **Position-specific errors** — when a character is the wrong kind, the
  message names the exact position and the common mix-up (O vs 0, I vs 1).
- **Data tables in code** — states, legacy Registrar codes, company types and
  NIC divisions live at the top of `app.js` so they are easy to audit/extend.

## Limitations

- Format ≠ existence (see honesty rule above). Only the MCA register can
  confirm a company.
- The specific-industry table covers common codes, not all ~1,300 NIC
  sub-classes; unknown sub-codes fall back to division-level meaning.
- Registrar/state codes have changed over the years; the table covers known
  current + legacy codes, but a very unusual historical code could be flagged
  as unknown. The error message tells the user to check the original document.
- A CIN's industry/state/type reflect registration-time records; a company may
  have changed its business, office or type since (its CIN usually stays).

## Deploy (GitHub Pages)

1. Create a GitHub repository and push this folder's contents.
2. Repo → **Settings → Pages** → Source: *Deploy from a branch* → branch
   `main`, folder `/ (root)` → Save.
3. The site appears at `https://<username>.github.io/<repo>/` within a minute
   or two. That URL is the public link to submit.
