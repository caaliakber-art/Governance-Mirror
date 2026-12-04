# Governance Mirror (founders)

Founders scan the QR code, enter their name, answer the statements on their phone and see their own radar, with what pulled each area down. Nothing is saved or sent anywhere. At the end the page asks them to take a screenshot of their radar to share.

Page address (use this for the QR code): https://caaliakber-art.github.io/Governance-Mirror/

## Changing the questions

All the content is in one file, `questions.json`. No other file needs to change.

1. Open https://github.com/caaliakber-art/Governance-Mirror/blob/main/questions.json and click the pencil icon (Edit).
2. Change the words you want, keeping the quotation marks and commas exactly as they are. Each statement has:
   - `text`: the statement.
   - `area`: letter A to H.
   - `reverse`: true for a trap statement (Never scores highest), false otherwise.
   - `part`: 1 or 2.
   - `why`: the line shown when this statement pulls a score down.

   Area names, meanings and "one step this week" are under `areas`. Band names and ranges (out of 20) are under `bands`. Titles, the answer scale and the disclaimer are under `settings`.
3. Click **Commit changes**. The page updates within a minute or two.

If the page shows "could not be loaded" after an edit, a quote or comma was removed by mistake: open the file's History on GitHub and revert, or ask Claude to fix it.
