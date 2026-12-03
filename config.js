// ─────────────────────────────────────────────────────────────
// 청첩장 설정 파일 — 이 파일만 고치면 페이지에 반영됩니다.
// 고친 뒤 저장하고, Claude에게 "올려줘"라고 하면 공개 페이지에 반영해요.
// ─────────────────────────────────────────────────────────────
window.WEDDING = {
  // 구글 시트 연결 후 받은 "웹 앱 URL"을 넣어 주세요. (apps-script/설정방법.md 참고)
  // 비어 있으면 참석 여부·방명록은 "곧 열려요"로 표시돼요.
  appsScriptUrl: 'https://script.google.com/macros/s/AKfycbyYTIBYU2JQij8aQY0unfLlHsID8if_4_LPET3yZmjLlTl3EbL_5TryDzMPLpPon5t0/exec',

  // 계좌: bank와 number를 둘 다 채운 사람만 페이지에 보여요.
  // 한쪽(신랑측·신부측)이 모두 비어 있으면 그쪽 칸이 숨겨지고, 전부 비어 있으면 섹션이 숨겨져요.
  // kakaopay: 카카오페이 송금 링크 (선택). 예: 'https://qr.kakaopay.com/xxxxxxxx'
  accounts: {
    groom: [
      { role: '신랑', name: '이호영', bank: '우리은행', number: '1002-147-953427', kakaopay: '' },
      { role: '아버지', name: '이석화', bank: '농협', number: '205812-52-015713', kakaopay: '' },
      { role: '어머니', name: '최경화', bank: '우체국', number: '310508-06-007639', kakaopay: '' }
    ],
    bride: [
      { role: '신부', name: '이혜영', bank: '우리은행', number: '1002-154-816094', kakaopay: '' },
      { role: '아버지', name: '이용국', bank: '하나', number: '680-910280-74507', kakaopay: '' },
      { role: '어머니', name: '오성아', bank: '농협', number: '174745-52-022918', kakaopay: '' }
    ]
  },

  // 카카오 개발자 앱의 JavaScript 키. 넣으면 "오시는 길"에 작은 카카오맵이 떠요.
  // (developers.kakao.com → 내 애플리케이션 → 앱 키 → JavaScript 키)
  kakaoJsKey: '76de22117094cfd42f660ad0bf9b3609',

  // 아래는 보통 바꿀 일이 없어요.
  weddingDate: { year: 2027, month: 3, day: 6 },
  shareUrl: 'https://leehy305-alt.github.io/wedding/',
  shareTitle: '이호영 ♥ 이혜영 결혼합니다',
  shareText: '2027년 3월 6일 토요일 오후 6시, JW 메리어트 호텔 서울'
};
