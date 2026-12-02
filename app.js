(function () {
  'use strict';

  var cfg = window.WEDDING || {};
  var GALLERY_COUNT = 26;
  // 사진 순서·파일을 바꾸면 올림: 휴대폰이 예전 사진을 기억해 섞이는 것을 막음
  var PHOTO_V = '?v=20261203e';
  var GB_PAGE = 5;
  var VENUE_QUERY = 'JW메리어트호텔서울';

  function $(id) { return document.getElementById(id); }

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  }

  // ── 알림 · 복사 ───────────────────────────────────────────
  var toastTimer;
  function toast(message) {
    var t = $('toast');
    t.textContent = message;
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove('show'); }, 2200);
  }

  function copyText(text, done) {
    var message = done || '복사했어요';
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(function () { toast(message); }, fallback);
    } else {
      fallback();
    }
    function fallback() {
      var area = document.createElement('textarea');
      area.value = text;
      area.setAttribute('readonly', '');
      area.style.position = 'absolute';
      area.style.left = '-9999px';
      document.body.appendChild(area);
      area.select();
      try { document.execCommand('copy'); toast(message); } catch (e) { toast('복사하지 못했어요. 길게 눌러 복사해 주세요'); }
      document.body.removeChild(area);
    }
  }

  document.querySelectorAll('[data-copy]').forEach(function (btn) {
    btn.addEventListener('click', function () { copyText(btn.getAttribute('data-copy'), '주소를 복사했어요'); });
  });

  // ── 달력 · D-day ──────────────────────────────────────────
  var wd = cfg.weddingDate || { year: 2027, month: 3, day: 6 };

  function renderCalendar() {
    var cal = $('calendar');
    ['일', '월', '화', '수', '목', '금', '토'].forEach(function (label, i) {
      cal.appendChild(el('div', 'cal-head' + (i === 0 ? ' cal-red' : ''), label));
    });
    var first = new Date(wd.year, wd.month - 1, 1).getDay();
    var last = new Date(wd.year, wd.month, 0).getDate();
    var cells = Math.ceil((first + last) / 7) * 7;
    for (var i = 0; i < cells; i++) {
      var day = i - first + 1;
      var cell = el('div', 'cal-day');
      var span = el('span', null, day >= 1 && day <= last ? String(day) : '');
      // 일요일과 3·1절은 빨간색
      if (i % 7 === 0 || (wd.month === 3 && day === 1)) span.classList.add('cal-red');
      if (day === wd.day) span.className = 'is-day';
      cell.appendChild(span);
      cal.appendChild(cell);
    }
  }

  function renderDday() {
    // 한국 시간 기준 날짜 차이
    var kst = new Date(Date.now() + 9 * 3600 * 1000);
    var today = Date.UTC(kst.getUTCFullYear(), kst.getUTCMonth(), kst.getUTCDate());
    var target = Date.UTC(wd.year, wd.month - 1, wd.day);
    var diff = Math.round((target - today) / 86400000);
    var p = $('dday');
    p.textContent = '';
    p.appendChild(document.createTextNode('호영 '));
    p.appendChild(el('span', 'heart', '♥'));
    if (diff > 0) {
      p.appendChild(document.createTextNode(' 혜영의 결혼식이 '));
      p.appendChild(el('strong', null, diff + '일'));
      p.appendChild(document.createTextNode(' 남았습니다'));
    } else if (diff === 0) {
      p.appendChild(document.createTextNode(' 혜영의 결혼식, 바로 오늘입니다'));
    } else {
      p.appendChild(document.createTextNode(' 혜영이 부부가 된 지 '));
      p.appendChild(el('strong', null, (-diff + 1) + '일째'));
      p.appendChild(document.createTextNode('입니다'));
    }
  }

  // ── 갤러리 · 크게 보기 ────────────────────────────────────
  function pad(n) { return n < 10 ? '0' + n : String(n); }

  // 큰 사진을 한 장씩 옆으로 넘기고, 아래 작은 사진 줄로 바로 이동
  var galleryIndex = 0;

  function galleryGoTo(i, instant) {
    var track = $('gallery');
    i = Math.max(0, Math.min(GALLERY_COUNT - 1, i));
    track.scrollTo({ left: i * track.clientWidth, behavior: instant ? 'auto' : 'smooth' });
  }

  function renderGallery() {
    var track = $('gallery');
    var thumbs = $('g-thumbs');
    for (var i = 1; i <= GALLERY_COUNT; i++) {
      var btn = el('button');
      btn.type = 'button';
      btn.setAttribute('aria-label', '사진 ' + i + ' 크게 보기');
      var img = el('img');
      img.src = 'images/gallery/' + pad(i) + '.jpg' + PHOTO_V;
      img.alt = '';
      if (i > 2) img.loading = 'lazy';
      btn.appendChild(img);
      btn.addEventListener('click', openLightbox.bind(null, i - 1));
      track.appendChild(btn);

      var tb = el('button');
      tb.type = 'button';
      tb.setAttribute('aria-label', i + '번째 사진으로');
      var timg = el('img');
      timg.src = 'images/gallery/thumb/' + pad(i) + '.jpg' + PHOTO_V;
      timg.alt = '';
      timg.loading = 'lazy';
      tb.appendChild(timg);
      tb.addEventListener('click', galleryGoTo.bind(null, i - 1, false));
      thumbs.appendChild(tb);
    }

    function update() {
      var i = Math.round(track.scrollLeft / track.clientWidth);
      if (i === galleryIndex && $('g-count').textContent) return;
      galleryIndex = i;
      $('g-count').textContent = (i + 1) + ' / ' + GALLERY_COUNT;
      $('g-prev').hidden = i === 0;
      $('g-next').hidden = i === GALLERY_COUNT - 1;
      Array.prototype.forEach.call(thumbs.children, function (t, k) {
        t.setAttribute('aria-current', String(k === i));
      });
      // 작은 사진 줄에서 현재 사진이 가운데 오도록 (페이지는 움직이지 않게 가로로만)
      var cur = thumbs.children[i];
      thumbs.scrollTo({ left: cur.offsetLeft - (thumbs.clientWidth - cur.offsetWidth) / 2, behavior: 'smooth' });
    }

    track.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', function () { galleryGoTo(galleryIndex, true); });
    $('g-prev').addEventListener('click', function () { galleryGoTo(galleryIndex - 1); });
    $('g-next').addEventListener('click', function () { galleryGoTo(galleryIndex + 1); });
    track.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { e.preventDefault(); galleryGoTo(galleryIndex + 1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); galleryGoTo(galleryIndex - 1); }
    });
    update();
  }

  var lbIndex = 0;
  var lbReturnFocus = null;

  function showPhoto(i) {
    lbIndex = (i + GALLERY_COUNT) % GALLERY_COUNT;
    $('lb-img').src = 'images/gallery/' + pad(lbIndex + 1) + '.jpg' + PHOTO_V;
    $('lb-img').alt = '사진 ' + (lbIndex + 1);
    $('lb-count').textContent = (lbIndex + 1) + ' / ' + GALLERY_COUNT;
  }

  function onLightboxKey(e) {
    if (e.key === 'Escape') closeLightbox();
    else if (e.key === 'ArrowLeft') showPhoto(lbIndex - 1);
    else if (e.key === 'ArrowRight') showPhoto(lbIndex + 1);
  }

  function openLightbox(i) {
    lbReturnFocus = document.activeElement;
    showPhoto(i);
    $('lightbox').hidden = false;
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', onLightboxKey);
    $('lb-close').focus();
  }

  function closeLightbox() {
    $('lightbox').hidden = true;
    document.body.style.overflow = '';
    document.removeEventListener('keydown', onLightboxKey);
    // 크게 보기에서 넘긴 사진을 갤러리에도 맞춰 둠
    galleryGoTo(lbIndex, true);
    var back = $('gallery').children[lbIndex] || lbReturnFocus;
    if (back) back.focus({ preventScroll: true });
  }

  function setupLightbox() {
    $('lb-close').addEventListener('click', closeLightbox);
    $('lb-prev').addEventListener('click', function () { showPhoto(lbIndex - 1); });
    $('lb-next').addEventListener('click', function () { showPhoto(lbIndex + 1); });
    var box = $('lightbox');
    box.addEventListener('click', function (e) { if (e.target === box) closeLightbox(); });
    var startX = null;
    box.addEventListener('touchstart', function (e) { startX = e.touches[0].clientX; }, { passive: true });
    box.addEventListener('touchend', function (e) {
      if (startX === null) return;
      var dx = e.changedTouches[0].clientX - startX;
      if (Math.abs(dx) > 50) showPhoto(lbIndex + (dx < 0 ? 1 : -1));
      startX = null;
    });
  }

  // ── 오시는 길 ─────────────────────────────────────────────
  function setupDirections() {
    var q = encodeURIComponent(VENUE_QUERY);
    $('map-naver').href = 'https://map.naver.com/p/search/' + q;
    $('map-kakao').href = 'https://map.kakao.com/link/search/' + q;
    var tmap = $('map-tmap');
    tmap.href = 'tmap://search?name=' + q;
    tmap.addEventListener('click', function () {
      // 앱이 없으면 아무 일도 일어나지 않으므로 잠시 뒤 안내
      setTimeout(function () {
        if (document.visibilityState === 'visible') toast('티맵 앱이 설치되어 있어야 열려요');
      }, 1500);
    });

  }

  // ── 카카오맵 (config.js에 JavaScript 키가 있을 때만) ───────
  function setupKakaoMap() {
    if (!cfg.kakaoJsKey) return;
    var box = $('kakao-map');
    var script = document.createElement('script');
    script.src = 'https://dapi.kakao.com/v2/maps/sdk.js?autoload=false&libraries=services&appkey=' + encodeURIComponent(cfg.kakaoJsKey);
    script.onload = function () {
      window.kakao.maps.load(function () {
        var maps = window.kakao.maps;
        // 좌표를 직접 넣지 않고 주소 검색으로 위치를 찾음
        new maps.services.Geocoder().addressSearch('서울 서초구 신반포로 176', function (result, status) {
          if (status !== maps.services.Status.OK || !result.length) return;
          var pos = new maps.LatLng(result[0].y, result[0].x);
          box.hidden = false;
          var map = new maps.Map(box, { center: pos, level: 3 });
          map.setZoomable(false);
          new maps.Marker({ map: map, position: pos });
          new maps.CustomOverlay({
            map: map,
            position: pos,
            yAnchor: 2.6,
            content: '<div class="map-label">JW 메리어트 호텔 서울</div>'
          });
        });
      });
    };
    document.head.appendChild(script);
  }

  // ── 계좌 ──────────────────────────────────────────────────
  function renderAccounts() {
    var acc = cfg.accounts || {};
    var sides = [
      { key: 'groom', title: '신랑측 계좌번호' },
      { key: 'bride', title: '신부측 계좌번호' }
    ];
    var wrap = $('accounts');
    var any = false;

    sides.forEach(function (side, si) {
      // config.js에 은행과 번호를 둘 다 채운 사람만 표시
      var people = (acc[side.key] || []).filter(function (p) { return p.bank && p.number; });
      if (!people.length) return;
      any = true;

      var card = el('div', 'card');
      var toggle = el('button', 'acc-toggle', side.title);
      toggle.type = 'button';
      toggle.setAttribute('aria-expanded', 'false');
      toggle.setAttribute('aria-controls', 'acc-' + side.key);
      toggle.insertAdjacentHTML('beforeend', '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>');
      var body = el('div');
      body.id = 'acc-' + side.key;
      body.hidden = true;

      people.forEach(function (p) {
        var row = el('div', 'acc-row');
        var info = el('div', 'acc-info');
        info.appendChild(el('span', 'who', p.role + ' ' + p.name));
        info.appendChild(el('span', 'num', p.bank + ' ' + p.number));
        var actions = el('div', 'acc-actions');
        var copy = el('button', 'btn-small', '복사');
        copy.type = 'button';
        copy.setAttribute('aria-label', p.role + ' ' + p.name + ' 계좌번호 복사');
        copy.addEventListener('click', function () { copyText(p.bank + ' ' + p.number, '계좌번호를 복사했어요'); });
        actions.appendChild(copy);
        if (p.kakaopay) {
          var pay = el('a', 'btn-small', '카카오페이');
          pay.href = p.kakaopay;
          pay.target = '_blank';
          pay.rel = 'noopener';
          actions.appendChild(pay);
        }
        row.appendChild(info);
        row.appendChild(actions);
        body.appendChild(row);
      });

      toggle.addEventListener('click', function () {
        var open = toggle.getAttribute('aria-expanded') === 'true';
        toggle.setAttribute('aria-expanded', String(!open));
        body.hidden = open;
      });

      card.appendChild(toggle);
      card.appendChild(body);
      wrap.appendChild(card);
    });

    $('account-section').hidden = !any;
  }

  // ── 구글 시트 연결 ────────────────────────────────────────
  function post(payload) {
    return fetch(cfg.appsScriptUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(payload)
    }).then(function (r) { return r.json(); }).then(function (res) {
      if (!res || !res.ok) throw new Error((res && res.error) || 'failed');
      return res;
    });
  }

  function setupRsvp() {
    var form = $('rsvp-form');
    var msg = $('rsvp-msg');
    var detail = $('rsvp-detail');

    form.addEventListener('change', function () {
      detail.hidden = form.attend.value === '불참';
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (form.website.value) return;
      var name = form.name.value.trim();
      if (!name) { msg.textContent = '성함을 입력해 주세요.'; form.name.focus(); return; }
      if (!cfg.appsScriptUrl) { msg.textContent = '참석 여부 접수는 곧 열려요. 잠시 후 다시 시도해 주세요.'; return; }

      var attend = form.attend.value;
      var btn = form.querySelector('button[type="submit"]');
      btn.disabled = true;
      msg.textContent = '전달하는 중이에요…';
      post({
        type: 'rsvp',
        side: form.side.value,
        attend: attend,
        name: name,
        count: attend === '참석' ? Number(form.count.value) || 1 : 0,
        meal: attend === '참석' ? form.meal.value : '-',
        website: form.website.value
      }).then(function () {
        msg.textContent = '전달되었습니다. 감사합니다.';
        form.name.value = '';
      }).catch(function () {
        msg.textContent = '전달하지 못했어요. 잠시 후 다시 시도해 주세요.';
      }).then(function () { btn.disabled = false; });
    });
  }

  var gbItems = [];
  var gbShown = 0;

  function renderGuestbook() {
    var list = $('gb-list');
    list.textContent = '';
    if (!gbItems.length) {
      list.appendChild(el('li', 'gb-empty', '첫 번째 축하 메시지를 남겨 주세요.'));
    }
    gbItems.slice(0, gbShown).forEach(function (item) {
      var li = el('li', 'gb-item');
      var head = el('div', 'gb-head');
      head.appendChild(el('strong', null, item.name));
      head.appendChild(el('span', null, item.date || ''));
      li.appendChild(head);
      li.appendChild(el('p', null, item.message));
      list.appendChild(li);
    });
    $('gb-more').hidden = gbShown >= gbItems.length;
  }

  function setupGuestbook() {
    var form = $('gb-form');
    var msg = $('gb-msg');

    $('gb-more').addEventListener('click', function () {
      gbShown += GB_PAGE;
      renderGuestbook();
    });

    if (!cfg.appsScriptUrl) {
      $('gb-list').appendChild(el('li', 'gb-empty', '방명록은 곧 열려요.'));
    } else {
      fetch(cfg.appsScriptUrl + '?type=guestbook')
        .then(function (r) { return r.json(); })
        .then(function (res) {
          gbItems = (res && res.items) || [];
          gbShown = GB_PAGE;
          renderGuestbook();
        })
        .catch(function () {
          $('gb-list').appendChild(el('li', 'gb-empty', '방명록을 불러오지 못했어요.'));
        });
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (form.website.value) return;
      var name = form.name.value.trim();
      var message = form.message.value.trim();
      if (!name || !message) { msg.textContent = '성함과 메시지를 모두 입력해 주세요.'; return; }
      if (!cfg.appsScriptUrl) { msg.textContent = '방명록은 곧 열려요. 잠시 후 다시 시도해 주세요.'; return; }

      var btn = form.querySelector('button[type="submit"]');
      btn.disabled = true;
      msg.textContent = '남기는 중이에요…';
      post({ type: 'guestbook', name: name, message: message, website: form.website.value })
        .then(function (res) {
          gbItems.unshift(res.item || { name: name, message: message, date: '' });
          gbShown = Math.max(gbShown, GB_PAGE);
          renderGuestbook();
          form.reset();
          msg.textContent = '축하 메시지를 남겼어요. 감사합니다.';
        })
        .catch(function () { msg.textContent = '남기지 못했어요. 잠시 후 다시 시도해 주세요.'; })
        .then(function () { btn.disabled = false; });
    });
  }

  // ── 배경음악 ──────────────────────────────────────────────
  function setupBgm() {
    var btn = $('bgm-btn');
    var audio = $('bgm');
    function setState(on) {
      btn.setAttribute('aria-pressed', String(on));
      btn.setAttribute('aria-label', on ? '배경음악 끄기' : '배경음악 켜기');
    }
    btn.addEventListener('click', function () {
      if (audio.paused) {
        audio.volume = 0.6;
        var p = audio.play();
        if (p && p.then) p.then(function () { setState(true); }, function () { toast('음악을 재생하지 못했어요'); });
        else setState(true);
      } else {
        audio.pause();
        setState(false);
      }
    });
  }

  // ── 공유 ──────────────────────────────────────────────────
  function setupShare() {
    var url = cfg.shareUrl || location.href;
    $('share-btn').addEventListener('click', function () {
      if (navigator.share) {
        navigator.share({ title: cfg.shareTitle, text: cfg.shareText, url: url }).catch(function () {});
      } else {
        copyText(url, '링크를 복사했어요. 카카오톡에 붙여 넣어 주세요');
      }
    });
    $('copy-link').addEventListener('click', function () { copyText(url, '링크를 복사했어요'); });
  }

  renderCalendar();
  renderDday();
  renderGallery();
  setupLightbox();
  setupDirections();
  setupKakaoMap();
  renderAccounts();
  setupRsvp();
  setupGuestbook();
  setupShare();
  setupBgm();
})();
