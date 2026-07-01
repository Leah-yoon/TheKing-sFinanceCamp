/**
 * Google Sheets 연동용 Apps Script입니다.
 *
 * 지금 앱은 localStorage로 먼저 동작합니다. 공유 저장소로 전환할 때:
 * 1. 새 Google Sheet를 만들고 Apps Script에 이 파일을 붙여넣습니다.
 * 2. 웹앱으로 배포합니다.
 * 3. 배포 URL을 js/storage.js의 SHEET_API_URL에 넣습니다.
 *
 * 데이터는 앱 전체 상태를 JSON 한 덩어리로 저장합니다.
 */

const SHEET_NAME = 'camp_docs';
const KEY_CELL = 'A1';
const DATA_CELL = 'B1';
const UPDATED_AT_CELL = 'C1';

function doGet(e) {
  const sheet = getSheet_();
  const callback = e && e.parameter && e.parameter.callback;
  const payload = {
    ok: true,
    data: sheet.getRange(DATA_CELL).getValue() || '',
    updatedAt: sheet.getRange(UPDATED_AT_CELL).getValue() || '',
  };
  const json = JSON.stringify(payload);
  if (callback) {
    return ContentService
      .createTextOutput(`${callback}(${json})`)
      .setMimeType(ContentService.MimeType.JAVASCRIPT);
  }
  return ContentService
    .createTextOutput(json)
    .setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const sheet = getSheet_();
    const body = e && e.postData ? e.postData.contents : '';
    sheet.getRange(KEY_CELL).setValue('camp_docs_json');
    sheet.getRange(DATA_CELL).setValue(body);
    sheet.getRange(UPDATED_AT_CELL).setValue(new Date().toISOString());
    return ContentService
      .createTextOutput(JSON.stringify({ ok: true }))
      .setMimeType(ContentService.MimeType.JSON);
  } finally {
    lock.releaseLock();
  }
}

function getSheet_() {
  const book = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = book.getSheetByName(SHEET_NAME);
  if (!sheet) {
    sheet = book.insertSheet(SHEET_NAME);
    sheet.getRange(KEY_CELL).setValue('camp_docs_json');
    sheet.getRange(UPDATED_AT_CELL).setValue('');
  }
  return sheet;
}
