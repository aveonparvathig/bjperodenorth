# Setup: entry form + admin page (Google Sheets backend)

Files
- `index.html`: public entry form (members fill this)
- `admin.html`: admin page (login, view, filter, date-wise, duplicates)
- `Code.gs`: Google Apps Script backend (runs inside your Sheet)

## 1. Backend (Google Sheet + Apps Script)
1. Create a Google Sheet. Its ID is the long text in its URL: `docs.google.com/spreadsheets/d/<THIS_PART>/edit`.
2. Open **Extensions → Apps Script**, delete the default code, paste all of `Code.gs`.
3. Edit the four settings at the top:
   - `TOKEN`: long random string (same value goes in `index.html` as `SHEET_TOKEN`)
   - `ADMIN_USER` and `ADMIN_PASS`: the admin login (choose a strong password)
   - `SHEET_ID`: your Sheet ID
4. **Deploy → New deployment → Web app**: Execute as **Me**, Who has access **Anyone**. Authorize when asked.
5. Copy the **Web app URL** (`https://script.google.com/macros/s/.../exec`).

> After any later change to `Code.gs`: **Deploy → Manage deployments → pencil icon → Version: New version → Deploy**. The URL stays the same.

## 2. Connect the pages
- `index.html`: set `SHEET_URL` (Web app URL) and `SHEET_TOKEN`.
- `admin.html`: set `SHEET_URL` (same Web app URL).

## 3. Admin page features
- Login (5 wrong attempts lock login for 10 minutes; session lasts 6 hours).
- Summary: total, registered today, unique people, duplicate entries.
- Search by name, mobile, Aadhar, address; filter by date range, gender, party position.
- **Date-wise** tab: registrations per day; tap a day to see its records.
- **Duplicates**: entries sharing an Aadhar or mobile number are flagged. The earliest entry is "Original", later ones are "Repeat". Filter: show all / duplicates only / hide duplicates.
- Download the filtered list as CSV.

## Security notes
- The entry form token is visible in the page source; it only deters casual spam.
- Admin data is only returned after a successful login; the password lives in your private Apps Script, not in the web pages.
- Aadhar numbers are personal data: keep the Sheet private and the admin password strong. Don't commit your real `ADMIN_PASS`, `TOKEN` or Sheet ID to a public repository.
