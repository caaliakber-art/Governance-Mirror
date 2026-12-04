# Governance Mirror (founders, web version)

Founders scan a QR code, type their name, answer the statements one at a time on their phone, and see their own radar straight away. Each result (name plus area scores) lands in a Google Sheet, and the class page shows the room's radar live.

- `index.html` is the founder page (the QR code points here).
- `class.html` is the room view for the projector. It refreshes every 10 seconds.
- **All the content lives in the Google Sheet**: statements, which area each belongs to, which are reverse scored, Part 1 or 2, the answer scale, the bands, area names and the "one step this week" advice. Edit the Sheet and the page picks it up the next time someone opens it. No code changes.
- `questions.json` is a backup copy of the founders v2 content, used only if the Sheet cannot be reached.
- `apps-script.gs` is the code you paste into the Sheet once.

## One-time setup (about 10 minutes)

**A. Make the Google Sheet**
1. Go to sheets.google.com and create a blank sheet. Name it "Governance Mirror".
2. Menu: Extensions, then Apps Script.
3. Delete what is in the editor, paste the whole of `apps-script.gs`, and press Save.
4. In the toolbar, pick the function `setup` and press Run. Allow the permissions it asks for (it is your own script working on your own Sheet; on the "Google hasn't verified this app" screen, choose Advanced, then Go to the project).
5. Back in the Sheet you now have tabs: Questions, Areas, Bands, Settings, Responses, already filled with the founders v2 content.

**B. Publish it as a web app**
1. In Apps Script: Deploy, then New deployment. Click the gear and choose Web app.
2. Execute as: **Me**. Who has access: **Anyone**. Press Deploy.
3. Copy the Web app URL (it ends in `/exec`).
4. Put that URL in `config.js` between the quotes (or send it to Claude to do it).

**C. Print the QR code** for the page address, for example `https://caaliakber-art.github.io/governance-mirror/`. The class view is the same address with `class.html` at the end.

## Changing the questions later

Everything below is done in the Google Sheet. Changes show up for anyone who opens or refreshes the page afterwards. You never need to redeploy.

| To do this | Do this in the Sheet |
|---|---|
| Reword a statement | Questions tab: edit the text in the Statement column. |
| Add a statement | Questions tab: add a row. Give it a number, an Area code (A to H), Reverse Y or N, and Part 1 or 2. |
| Remove a statement | Questions tab: delete the row. |
| Change the order | Questions tab: change the numbers in the No column. Part 1 statements always come first. |
| Mark a statement as a trap | Questions tab: Reverse = Y. Then "Never" scores highest. |
| Rename an area or change its advice | Areas tab. |
| Change the "why it matters" line for a statement | Questions tab, last column. It shows under "What pulled this down" when a founder scores 1 or 2 on that statement. |
| Change the disclaimer above the results | Settings tab, `insightNote`. |
| Change band names, ranges or wording | Bands tab. Ranges are out of 20. |
| Change the answer options | Settings tab, row `scale`: options lowest first, separated by commas. |
| Stop founders submitting after Part 1 | Settings tab, `allowSubmitAfterPart1` = N. |
| Start a fresh class (for example the final-session rerun) | Settings tab, change `session` (for example LC6). The class page then shows only the new session, and you can compare with LC1 from the drop down. |

Rules of thumb:
- Each area is scored out of 20 whatever the number of statements in it, so areas can have 3, 4 or 5 statements.
- Do not change the column headings or tab names.
- Avoid editing statements during a live class: someone halfway through will keep the old set until they refresh.

## Seeing and exporting results

The Responses tab has one row per submission: time, session, name, statements answered, a score out of 20 per area, and the raw answers. If a founder submits twice, the class view uses their latest one. To clear a class, delete the rows under the heading (keep the heading row).

## If the code itself ever changes

Only the page files are on GitHub. If you edit `apps-script.gs`, paste it into Apps Script again and use Deploy, Manage deployments, Edit, Version: New version, Deploy. That keeps the same URL.
