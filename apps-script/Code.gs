/**
 * 청첩장 ↔ 구글 시트 연결 스크립트
 * - 참석 여부 → "참석" 탭
 * - 방명록   → "방명록" 탭 ("표시" 칸을 N으로 바꾸거나 줄을 지우면 페이지에서 사라져요)
 * 설정 방법은 같은 폴더의 설정방법.md를 보세요.
 */

var RSVP_SHEET = '참석';
var GB_SHEET = '방명록';
var RSVP_HEADER = ['제출 시각', '하객측', '참석 여부', '성함', '인원', '식사'];
var GB_HEADER = ['작성 시각', '성함', '메시지', '표시'];
var TZ = 'Asia/Seoul';

function doGet(e) {
  if (e && e.parameter && e.parameter.type === 'guestbook') {
    return json({ ok: true, items: listGuestbook() });
  }
  return json({ ok: true });
}

function doPost(e) {
  var data;
  try {
    data = JSON.parse(e.postData.contents);
  } catch (err) {
    return json({ ok: false, error: 'bad request' });
  }
  // 자동 등록 스팸: 숨겨진 칸이 채워져 있으면 저장하지 않고 성공처럼 응답
  if (data.website) return json({ ok: true });

  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    if (data.type === 'rsvp') return saveRsvp(data);
    if (data.type === 'guestbook') return saveGuestbook(data);
    return json({ ok: false, error: 'unknown type' });
  } finally {
    lock.releaseLock();
  }
}

function saveRsvp(d) {
  var name = clean(d.name, 20);
  if (!name) return json({ ok: false, error: 'name required' });
  var side = d.side === '신부측' ? '신부측' : '신랑측';
  var attend = d.attend === '불참' ? '불참' : '참석';
  var count = attend === '참석' ? Math.min(Math.max(parseInt(d.count, 10) || 1, 1), 10) : 0;
  var meal = attend === '참석' ? clean(d.meal, 10) : '-';
  sheet(RSVP_SHEET, RSVP_HEADER).appendRow([new Date(), side, attend, name, count, meal]);
  return json({ ok: true });
}

function saveGuestbook(d) {
  var name = clean(d.name, 20);
  var message = clean(d.message, 300);
  if (!name || !message) return json({ ok: false, error: 'name and message required' });
  var now = new Date();
  sheet(GB_SHEET, GB_HEADER).appendRow([now, name, message, 'Y']);
  return json({ ok: true, item: { name: name, message: message, date: fmt(now) } });
}

function listGuestbook() {
  var rows = sheet(GB_SHEET, GB_HEADER).getDataRange().getValues().slice(1);
  return rows
    .filter(function (r) { return r[1] && r[2] && String(r[3]).toUpperCase() !== 'N'; })
    .reverse()
    .map(function (r) {
      // 시트에서 읽은 날짜는 instanceof Date 검사가 실패할 수 있어 다시 Date로 변환
      var when = r[0] ? new Date(r[0]) : null;
      return { name: String(r[1]), message: String(r[2]), date: when && !isNaN(when) ? fmt(when) : '' };
    });
}

function sheet(name, header) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheetByName(name);
  if (!sh) {
    sh = ss.insertSheet(name);
    sh.appendRow(header);
    sh.setFrozenRows(1);
  }
  return sh;
}

// 길이 제한, 그리고 =, +, -, @ 로 시작하는 값이 수식으로 실행되지 않게 막기
function clean(value, max) {
  var s = String(value == null ? '' : value).trim().slice(0, max);
  if (/^[=+\-@]/.test(s)) s = "'" + s;
  return s;
}

function fmt(date) {
  return Utilities.formatDate(date, TZ, 'yyyy.MM.dd');
}

function json(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
