// Google Apps Script — paste into the Apps Script editor of your Google Sheet.
// Must match SHEET_TOKEN in index.html.
var TOKEN = "CHANGE-ME-to-a-long-random-string";
var SHEET_NAME = "Members";
var HEADERS = ["Saved At", "Name", "Age", "Gender", "Address", "Aadhar Number", "Mobile Number", "Email ID", "Party Position"];

function doPost(e) {
  try {
    var d = JSON.parse(e.postData.contents);
    if (d.token !== TOKEN) return out({ ok: false, error: "unauthorized" });

    var ss = SpreadsheetApp.openById("YOUR_GOOGLE_SHEET_ID");
    var sh = ss.getSheetByName(SHEET_NAME) || ss.insertSheet(SHEET_NAME);
    if (sh.getLastRow() === 0) {
      sh.appendRow(HEADERS);
      sh.setFrozenRows(1);
      sh.getRange("F:G").setNumberFormat("@"); // keep Aadhar/mobile as text
    }
    sh.appendRow([d.savedAt, d.name, d.age, d.gender, d.address,
                  String(d.aadhar).replace(/\s/g, ""), d.mobile, d.email, d.position]);
    return out({ ok: true });
  } catch (err) {
    return out({ ok: false, error: String(err) });
  }
}

function out(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
