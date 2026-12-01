# Connect the form to Google Sheets

1. Create a new Google Sheet (e.g. "BJP Erode North Members").
2. Open **Extensions → Apps Script**, delete the default code, paste the contents of `Code.gs`.
3. Change `TOKEN` to a long random string. Use the same string for `SHEET_TOKEN` in `index.html`.
4. Click **Deploy → New deployment → type: Web app**
   - Execute as: **Me**
   - Who has access: **Anyone**
   - Click Deploy and authorize when asked.
5. Copy the **Web app URL** and paste it into `SHEET_URL` in `index.html`.
6. Open `index.html`, submit a test entry, and check the **Members** tab in your Sheet.

Notes
- The browser can't read the Apps Script reply (no-cors), so "Saved to Sheet" means the request was sent. Always check the first test row.
- Entries are also kept in the browser as a backup; use "Download CSV" if a Sheet upload ever fails.
- Aadhar numbers are personal data. Keep the Sheet private (share only with authorised office-bearers) and keep the token secret.
