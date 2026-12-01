// Google Apps Script backend: paste into Extensions > Apps Script of your Google Sheet.
// After ANY change: Deploy > Manage deployments > (pencil) > Version: New version > Deploy.

var TOKEN       = "CHANGE-ME-to-a-long-random-string"; // must match SHEET_TOKEN in index.html
var ADMIN_USER  = "admin";                              // admin login name
var ADMIN_PASS  = "CHANGE-ME-admin-password";           // admin password (change it!)
var SHEET_ID    = "YOUR_GOOGLE_SHEET_ID";               // the ID in your Sheet's URL
var SHEET_NAME  = "Members";
var HEADERS = ["Saved At", "Name", "Age", "Gender", "Address", "Aadhar Number", "Mobile Number", "Email ID", "Party Position"];
var CHUNK = 30000; // CacheService values are limited to 100KB, so rows are cached in pieces

// Wakes the script (used by the admin page while the password is being typed).
function doGet() { return out_({ ok: true }); }

function doPost(e) {
  try {
    var d = JSON.parse(e.postData.contents);
    if (d.action === "login") return login_(d);
    if (d.action === "list")  return list_(d);
    return add_(d);
  } catch (err) {
    return out_({ ok: false, error: String(err) });
  }
}

// ---- Public form submission ----
function add_(d) {
  if (d.token !== TOKEN) return out_({ ok: false, error: "unauthorized" });
  var sh = sheet_();
  sh.appendRow([d.savedAt, d.name, d.age, d.gender, d.address,
                String(d.aadhar).replace(/\s/g, ""), d.mobile, d.email, d.position]);
  CacheService.getScriptCache().remove("rows_n"); // new data: drop the cached copy
  return out_({ ok: true });
}

// ---- Admin login (5 wrong tries = 10 minute lock). Can return the rows too: one request instead of two. ----
function login_(d) {
  var cache = CacheService.getScriptCache();
  var fails = Number(cache.get("fails") || 0);
  if (fails >= 5) return out_({ ok: false, error: "locked" });
  if (d.user === ADMIN_USER && d.pass === ADMIN_PASS) {
    var session = Utilities.getUuid();
    cache.put("s_" + session, "1", 21600); // valid 6 hours
    cache.remove("fails");
    var res = { ok: true, session: session };
    if (d.rows) res.rows = rows_();
    return out_(res);
  }
  cache.put("fails", String(fails + 1), 600);
  return out_({ ok: false, error: "invalid" });
}

// ---- Admin: read all records ----
function list_(d) {
  if (!d.session || !CacheService.getScriptCache().get("s_" + d.session)) {
    return out_({ ok: false, error: "session" });
  }
  return out_({ ok: true, rows: rows_() });
}

// Rows come from the cache when possible (fast), otherwise from the Sheet.
function rows_() {
  var cache = CacheService.getScriptCache();
  var n = Number(cache.get("rows_n") || 0), i;
  if (n > 0) {
    var keys = [];
    for (i = 0; i < n; i++) keys.push("rows_" + i);
    var got = cache.getAll(keys), s = "", ok = true;
    for (i = 0; i < n; i++) { if (got["rows_" + i] == null) { ok = false; break; } s += got["rows_" + i]; }
    if (ok) { try { return JSON.parse(s); } catch (e) {} }
  }
  var values = sheet_().getDataRange().getValues();
  var rows = [];
  for (i = 1; i < values.length; i++) {
    var v = values[i];
    rows.push({
      savedAt: v[0] instanceof Date ? v[0].toISOString() : String(v[0]),
      name: String(v[1]), age: String(v[2]), gender: String(v[3]), address: String(v[4]),
      aadhar: String(v[5]), mobile: String(v[6]), email: String(v[7]), position: String(v[8])
    });
  }
  try {
    var json = JSON.stringify(rows), put = {}, parts = Math.ceil(json.length / CHUNK);
    for (i = 0; i < parts; i++) put["rows_" + i] = json.substr(i * CHUNK, CHUNK);
    put["rows_n"] = String(parts);
    cache.putAll(put, 21600);
  } catch (e) {}
  return rows;
}

function sheet_() {
  var ss = SpreadsheetApp.openById(SHEET_ID);
  var sh = ss.getSheetByName(SHEET_NAME) || ss.insertSheet(SHEET_NAME);
  if (sh.getLastRow() === 0) {
    sh.appendRow(HEADERS);
    sh.setFrozenRows(1);
    sh.getRange("F:G").setNumberFormat("@"); // keep Aadhar/mobile as text
  }
  return sh;
}

function out_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
