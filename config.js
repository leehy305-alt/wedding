// ─────────────────────────────────────────────────────────────
// 청첩장 설정 파일 — 이 파일만 고치면 페이지에 반영됩니다.
// 고친 뒤 저장하고, Claude에게 "올려줘"라고 하면 공개 페이지에 반영해요.
// ─────────────────────────────────────────────────────────────
window.WEDDING = {
  // 구글 시트 연결 후 받은 "웹 앱 URL"을 넣어 주세요. (apps-script/설정방법.md 참고)
  // 비어 있으면 참석 여부·방명록은 "곧 열려요"로 표시돼요.
  appsScriptUrl: 'https://script.google.com/macros/s/AKfycbyYTIBYU2JQij8aQY0unfLlHsID8if_4_LPET3yZmjLlTl3EbL_5TryDzMPLpPon5t0/exec',

  // 계좌: bank와 number를 둘 다 채우면 번호와 복사 버튼이 보여요.
  // 비어 있으면 이름 옆에 "계좌번호 준비 중"으로 보여요. 넣지 않을 사람은 줄을 지우세요.
  // kakaopay: 카카오페이 송금 링크 (선택). 예: 'https://qr.kakaopay.com/xxxxxxxx'
  accounts: {
    groom: [
      { role: '신랑', name: '이호영', bank: '우리은행', number: '1002-147-953427', kakaopay: '' },
      { role: '아버지', name: '이석화', bank: '', number: '', kakaopay: '' },
      { role: '어머니', name: '최경화', bank: '', number: '', kakaopay: '' }
    ],
    bride: [
      { role: '신부', name: '이혜영', bank: '우리은행', number: '1002-154-816094', kakaopay: '' },
      { role: '아버지', name: '이용국', bank: '', number: '', kakaopay: '' },
      { role: '어머니', name: '오성아', bank: '', number: '', kakaopay: '' }
    ]
  },

  // 호텔 웨딩 담당자에게 확인한 뒤 채워 주세요. 비워 두면 기본 문구만 보여요.
  directions: {
    subwayExit: '',   // 예: '8-1번 출구'
    bus: '',          // 예: '고속터미널 정류장 하차 (간선 000, 지선 0000)' — 비우면 버스 줄이 숨겨져요
    parkingFree: ''   // 예: '하객 2시간 무료'
  },

  // 아래는 보통 바꿀 일이 없어요.
  weddingDate: { year: 2027, month: 3, day: 6 },
  shareUrl: 'https://leehy305-alt.github.io/wedding/',
  shareTitle: '이호영 ♥ 이혜영 결혼합니다',
  shareText: '2027년 3월 6일 토요일 오후 6시, JW 메리어트 호텔 서울'
};
