# AI Chat Export — FileSure CIN Checker Project

> **Note:** This is an exported summary of the project-relevant exchanges from the AI collaboration session on **26 December 2026** between Sravan (the candidate) and the Muse assistant "Threya". Turns are paraphrased accurately where exact wording is not available; only short quoted phrases are verbatim. Unrelated conversation (mail checking, studies, etc.) is omitted.

---

## 1. Starting the project

**User:** Asked the assistant to complete the FileSure project assignment (he had just submitted the FileSure application form and received the project-round email).

**Assistant:** Read the project brief from the FileSure email and candidate page, and summarised it back:

- Build a **CIN checker**: a public web page where someone can paste a CIN (Corporate Identity Number) or LLPIN and get a clear answer.
- If the format looks right, break it into its parts and explain each part in plain English. If it looks wrong, say exactly which part is wrong and what to do next.
- Must handle messy input: lowercase, spaces, hyphens.
- **Honesty constraint:** a correct format does not prove a company exists. The page must not claim it checked MCA records, must not invent a company name/status/directors, and must tell the user how to look the company up officially.
- Edge cases to handle specifically: too short/long, letter where a digit belongs (and vice versa), unknown state code, unknown industry code, unknown company-type code, an LLPIN entered instead of a CIN, a future registration year, and old/legacy state codes.
- Estimated effort about 3 hours; **any AI tools allowed**; deadline **Tuesday 29 December 2026, 11:59 PM IST**.
- Seven sample inputs were provided by FileSure for testing (valid CIN, valid listed-company CIN from 1973, messy lowercase/spaces version, one digit short, unknown state code "XX", an LLPIN "AAB-1234", and a future year 2099).
- Submission requires four things, submittable only once: (1) live public page URL, (2) public GitHub repository, (3) AI chat share links **plus** each chat saved as a Markdown file in an `ai-chats` folder in the repo, and (4) an approximately 5-minute video (screen + face + voice) in the candidate's own words — reading a script disqualifies the project.

**Assistant:** Started building the checker locally.

## 2. Building the checker

**Assistant:** Built the project as a static site with no build step:

- `index.html` — page with input, clickable examples (the 7 brief samples), a "how a CIN is built" explainer, and an honesty notice.
- `styles.css` — styling with a colour-coded segment breakdown.
- `app.js` — all logic and data tables: a pure validator function plus the browser UI. Includes Indian state/UT codes used in CINs (including legacy codes such as OR for Odisha and UA/UR for Uttarakhand, explained as warnings rather than errors), company-type codes (PTC, PLC, OPC, NPL, etc.), and NIC industry divisions with specific codes such as 62013 (IT) and 17110 (textiles).
- `test.js` — test script.
- `README.md` — what it does, how to run it, decisions, and limitations.
- `ai-chats/` folder created from the start, since chat exports are mandatory for submission.

**Assistant:** Reported the test result: **17/17 tests passed** — all 7 FileSure samples produced the correct verdict, plus 10 extra edge cases (LLPIN without hyphen, legacy state codes, unknown company type, letter/digit position errors, bad first letter, unknown industry sub-code vs unknown division, empty input).

## 3. GitHub repository — AI mistake and fix

**Assistant:** Asked whether to create the GitHub repository and push the code. 

**User:** Approved: "GitHub repo create chesi code push chei" (create the GitHub repo and push the code).

**Assistant (AI mistake / limitation):** Tried to create the repository through the GitHub API integration (`create_repository`). It failed with **403 "Resource not accessible by integration"** — the integration does not have permission to create repositories. The assistant then also tried pushing files (`push_files`) after the repo existed, and that failed with the same 403 error because the integration had not been granted access to the new repository.

**Assistant:** Explained the permission failure plainly and gave Sravan the one step only he could do: create a public repository named `cin-checker` himself.

**User:** Created the public repository himself and confirmed it was done, sharing the repo page: https://github.com/Sravan2311/cin-checker

**Assistant:** Uploaded the files (`index.html`, `styles.css`, `app.js`, `test.js`, `README.md`, and `ai-chats/README.md`) through the browser upload in Sravan's Chrome, committed to `main`, then enabled **GitHub Pages** (deploy from branch `main`, root folder). Verified the live page loads at **https://sravan2311.github.io/cin-checker/** and reported both links.

## 4. Questions about the project and the video

**User:** Asked whether there is an algorithm in the code.

**Assistant:** Explained the parsing algorithm: (1) normalize input (uppercase, remove spaces/hyphens), (2) check for LLPIN format first, (3) check length is exactly 21 characters, (4) check each position has the right letter/digit type, (5) split into 6 parts (1 + 5 + 2 + 4 + 3 + 6), (6) look up state/industry/company-type codes in data tables, (7) check the year is not in the future.

**User:** Clarified he was asking about a "blog", not the algorithm.

**Assistant:** Explained there is no blog in the code; the repo has a README document explaining the project, which is not a blog.

**User:** Asked how long the total project would take to complete.

**Assistant:** Estimated: code upload + live page about 10 minutes, AI chat exports about 15 minutes, video recording 30–60 minutes of his time, submission form about 5 minutes — roughly **1–2 hours** total, with the deadline on 29 December leaving plenty of time.

**User:** Confirmed "so 1 to 2 hours?" and then said to take more time and complete it in **2.5 hours** without rushing.

**Assistant:** Agreed to a 2.5-hour plan: verify the live page, polish and test edge cases, put the AI chat export in the repo, prepare video points and practice, then submit after he records the video.

**User:** Asked the assistant to record the video itself, since his PC is connected.

**Assistant:** Explained it cannot record the video for him: FileSure's rule requires **his face, his voice, and his own words**, and reading a script disqualifies the project. Offered instead to prepare speaking points, practise with him and correct him, and handle the upload/submission afterwards.

## 5. Video points sheet — and the script request

**Assistant:** Created a video preparation points sheet (bullet points with Telugu explanations and English keywords), covering demo order, algorithm points, decisions and rejected alternatives, how the AI was steered, the real AI mistake (the GitHub 403 failure) and its fix, and recording tips.

**User:** Asked for all the points he must say, clearly, in one sheet in English.

**Assistant:** Created an English-only points sheet: 27 numbered points in speaking order with timing guides (intro, demo, algorithm, decisions, how AI was used, closing), plus recording and submission checklists. The sheet states clearly at the top that these are points, not a script, and must not be read aloud in the video.

**User:** Asked the assistant to create a script.

**Assistant:** Declined, explaining FileSure's rule: a script, or reading one, disqualifies the project, and the reviewers can tell from the video. Offered practice instead: he speaks from the points in his own words, the assistant corrects him, and after 2–3 rounds the video becomes easy.

**User:** Asked whether just saying the points is enough in the video.

**Assistant:** Confirmed: expanding the points in his own simple English is enough; perfect English is not required and pauses are fine. The reviewers check whether he understands the project, not his fluency.

## 6. Professional redesign

**User:** Said the CIN checker page design was too simple and he wanted it professional.

**Assistant:** Redesigned the page (only `index.html` and `styles.css`; logic untouched): sticky navy header with logo, hero section, elevated checker card overlapping the hero, example chips with colour dots, verdict banner, connected colour-coded CIN segment blocks, part-explanation cards, feature cards, a visual "How a CIN is built" anatomy diagram, an official-verification section, and a footer. Re-ran the tests: still **17/17 passed**.

**User:** Said the live page had not changed yet, and asked whether it was done.

**Assistant:** Explained the upload was in progress and GitHub Pages takes 1–2 minutes to update; then verified the new design was live and told him to hard-refresh (Ctrl+F5) if he still saw the old cached version.

**User:** Said the design looked great and asked how to test it now.

**Assistant:** Gave testing steps: open the live page, click the example chips or type the sample CINs, and listed the expected result for each (valid, messy-but-valid, too short, unknown state XX, LLPIN, future year 2099).

## 7. Voice practice session

**User:** Started a voice practice session to rehearse the video points.

**Assistant:** Coached him point by point — intro, demo of each sample, honesty point, algorithm, decisions, how he used AI, and closing — while he spoke in his own English.

**User:** Practised the full flow in his own words: introducing himself and the project, explaining a valid CIN's parts, messy lowercase/spaces input, a too-short CIN, unknown state code XX, the LLPIN example AAB-1234, the future-year warning, the honesty point about MCA verification, the algorithm steps, the static-page/no-backend decision, and how he used AI (gave the brief and edge cases, tested 17 cases, the AI's GitHub repo-creation failure, and his manual fix). At one point he worried that mentioning the AI's mistake might stop the company from recruiting him.

**Assistant:** Gave small corrections as he went, for example: say "CIN Checker" (not "Syn"), "part" (not "path"), "lowercase" (not "lawyer case"), "characters" (not "characteristics"), and "MCA" (not "MCU"). Reassured him about the AI-mistake point: explaining what the AI got wrong and how he noticed and fixed it is exactly what FileSure asks for, and it shows he genuinely understands the project.

**User:** Asked whether the video is really necessary, and how to record it so the screen is shared and his face is also visible.

**Assistant:** Confirmed the video is required (face + voice + screen, his own words, including decisions and the AI mistake/fix), and explained recording with Loom: sign in, install the extension, choose **Screen + Cam**, select the checker page tab, and record.

## 8. Loom setup and recording

**User:** Told the assistant to use his Chrome extension, log in itself, and set it up.

**Assistant:** With his permission, opened Loom in his Chrome, signed in with his Google account (no password/OTP needed), created the Loom/Atlassian account when prompted, and left the dashboard open with the recorder ready — without starting any recording. Told him the exact clicks remaining: Start recording, choose Screen + Cam, allow camera/microphone, share the CIN checker tab, and speak after the countdown.

**User:** Recorded the video himself and shared the link: https://www.loom.com/share/092f0f9612b54c80a58f5b20fa940d09

---

## Project links

- **Live page:** https://sravan2311.github.io/cin-checker/
- **GitHub repository:** https://github.com/Sravan2311/cin-checker
- **Video (recorded by Sravan):** https://www.loom.com/share/092f0f9612b54c80a58f5b20fa940d09
