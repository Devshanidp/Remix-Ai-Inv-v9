// RSVP receiver for the Nikah template.
// 1. Create a Google Sheet, then Extensions > Apps Script, paste this file.
// 2. Deploy > New deployment > Web app: Execute as "Me", access "Anyone".
// 3. Copy the web-app URL into SHEETS_URL in src/nikah/config.ts.
function doPost(e) {
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
  if (sheet.getLastRow() === 0) sheet.appendRow(['Timestamp', 'Name', 'Attending', 'Guests']);
  var d = JSON.parse(e.postData.contents || '{}');
  sheet.appendRow([new Date(), String(d.name || '').slice(0, 60), d.attending === 'no' ? 'no' : 'yes', Number(d.guests) || 0]);
  return ContentService.createTextOutput('ok');
}
