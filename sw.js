/* =========================================================
   MONTHLY PLANNER — offline service worker
   Cache-first with stale-while-revalidate, same-origin only:
   Google Identity / Calendar / Drive / Docs requests always go
   straight to the network.
   Bump CACHE when the shell changes so old copies are dropped.
   ========================================================= */
const CACHE = 'mp27-v41';
/* mp27-v41: 쌓인 코드를 한 번 훑어 정리합니다 — 화면도 저장 형식도 그대로이고, 겹쳐 있던 것만
   한 곳으로 모았습니다. 네 탭(check · memo · remember · d-day)이 각자 적어 두던 검색줄, 두 편집기의
   제목줄, 달력 색·하이라이트 색 팔레트의 자리 잡기, 시간 휠·종료일 휠의 자리 잡기, 연도 휠과 세 칸 휠의
   선택 줄 표시는 이제 하나씩만 있습니다. 쓰지 않던 함수(`coversOn` · `dowLabel`)와 쓰지 않던 CSS
   (`.sheet` · `.efield .elab` · 좁은 화면의 `.sync`)를 지웠고, remember·d-day 팝업에서 똑같이 두 번
   적혀 있던 규칙은 한 줄로 합쳤습니다. 저장된 값이 목록이 아닌 모양으로 깨져 있어도(직접 고쳤거나 쓰다
   끊긴 경우) 달력이 빈 화면이 되지 않고 그 목록만 비운 채로 열립니다. 6,790줄 → 6,756줄. */
/* mp27-v40: 세이지올리브 종이의 여덟 하이라이트 색을 밝고 차분한 파스텔로 다시 맞춥니다 —
   올리브 색이 너무 진해 다른 종이들과 느낌이 다르다는 말씀에 따라, 명도를 올리고 채도를 낮춰
   버터 · 코랄블러시 · 라벤더 · 스카이 · 민트 · 피치 · 로즈 · 린넨으로 바꿉니다. 줄은 종이보다 밝게
   뜨고(명도 76~88, 종이 68.8), 여덟 색은 서로 갈리며, 줄 위 글씨는 4.5:1 이상입니다. */
/* mp27-v39: 종료일을 글자로 치던 칸을 시간 선택기와 같은 종이 톤 `년 · 월 · 일` 삼열 휠로 바꿉니다 —
   `~ 종료일` 버튼을 누르면 그 일정이 이미 끝나는 날(없으면 시작일)에서 열리고, 그 달에 있는 날까지만
   일 휠에 서고, 시작일보다 앞선 날은 확인할 수 없습니다(`종료일이 시작일보다 앞서요`). `지우기`는 종료일을
   지워 1일 일정으로 돌립니다. 올리브 종이의 여덟 하이라이트 색을 올리브 위에서 한눈에 갈리는 선명한 색으로
   바꿉니다 — 버터옐로우 · 코랄 · 라벤더 · 스카이 · 민트 · 피치 · 로즈 · 크림, 글씨는 4.4:1 이상. */
/* mp27-v38: 기간 일정이 지나는 날에는 연필 동그라미를 치지 않습니다 — 그 날의 표시는 이미
   하이라이트 줄이 하고, 그 날 안에 따로 적힌 1일 일정·remember·d-day가 있을 때만 동그라미가 그려집니다.
   하이라이트 색을 고르면 저장을 누르지 않아도 색 점 · 일 모달의 그 줄 · 달력의 하이라이트 줄이 그 자리에서
   바로 바뀝니다(모달에 치던 제목은 그대로 남습니다). 네 종이의 여덟 색을 각자의 배경에 맞게 다시 짰습니다 —
   퓨어화이트는 맑은 파스텔, 웜크림은 따뜻한 빈티지 수채, 세이지올리브는 종이에서 떠 보이는 어스·보태니컬,
   슬레이트네이비는 어두운 종이 위에서 또렷한 초크 파스텔이며, 네이비의 줄 위 글씨는 밝은 초크가 아니라
   종이의 깊은 남색 잉크로 적혀 작은 글씨도 읽힙니다. */
/* mp27-v37: 긴 일정(`date` … `endDate`)이 달력에서 하이라이트 한 줄로 이어집니다 — 그 주 안에서
   날짜가 겹치는 긴 일정은 서로 다른 줄(lane)로 한 칸씩 내려가고, 같은 주에서는 한 줄 높이를 끝까지
   유지하며 주 경계에서 잘려 다음 주로 이어집니다. 일정에는 `endDate`(마지막 날)와 `colorIdx`(종이별
   하이라이트 셋의 자리)가 붙고, 일 모달의 `~ 종료일` 칸과 색 점에서 고릅니다. 종이(테마)마다 그 배경과
   잉크에 맞춘 여덟 색이 따로 있어, 팔레트는 지금 종이의 셋을 보여주고 테마를 바꾸면 같은 자리의 새 색으로
   따라갑니다(직접 hex는 대비를 계산해 글씨를 밝히거나 어둡게). 일 모달에서는 기간의 어느 날에서든 보이고
   고칠 수 있고, Search·Google Calendar(종일 종료일 exclusive)·Docs 백업(`[~YYYY-MM-DD] [hl n|#hex]`)이
   함께 오갑니다. */
/* mp27-v36: `option` 탭 `언어` 줄 아래에 `국가` 드롭다운이 붙습니다 — 한국어를 고르면 대한민국,
   English를 고르면 미국으로 함께 옮겨가고, 나라를 고르면 달력 · 일 모달 · Search가 그 나라의
   공휴일과 `기념일 · 데이`로 바로 다시 그려집니다(새로 고침해도 그대로). 여섯 나라 — 대한민국 ·
   미국 · 영국 · 캐나다 · 호주 · 일본 — 의 공휴일을 규칙에서 계산해(몇째 월요일 · 부활절 ·
   일본의 춘분·추분·대체휴일) 붉게 칠하고, 미국처럼 주말이면 대체일도 함께 표시합니다.
   음력·절기를 쓰지 않는 나라에서는 option의 `음력 · 절기` 줄이 사라지고, 구글 캘린더를
   연결해 두었다면 나라를 바꿀 때 공휴일 캐시를 비우고 그 나라의 공휴일 달력을 새로 읽습니다. */
/* mp27-v35: `option` 탭 맨 아래 `언어` 줄에서 `한국어 · English`를 고르면 앱 전체(option·달력·일 모달·
   Search·check·memo·remember·d-day·전화/메일/주소 시트·토스트·시간 휠)가 영어로 다시 쓰입니다.
   고른 언어는 localStorage(S.prefs.lang)에 남아 앱을 다시 열어도 그대로이고 기본은 한국어입니다.
   공휴일·24절기·기념일 이름도 영어 이름으로 바뀌고, Docs 백업은 고른 언어로 적히되 예전 한국어
   문서도 그대로 복원됩니다. */
/* mp27-v31: remember 탭이 check · memo와 같은 세 칸(돋보기 검색 · ＋ new · 목록)이 되고, 적기·고치기는
   Search와 같은 종이 Remember 팝업에서 합니다. 일 모달의 반복에 `N일마다`(repeat:'days' · repeatDays:N)가
   붙어 RRULE:FREQ=DAILY;INTERVAL=N · Docs `(3일마다)`로 오갑니다. 폰에서 초점이 간 모든 입력 칸은
   글씨 크기 `작게`에서도 16px 이상이라 iOS Safari가 화면을 확대하지 않습니다(액션 시트 이름 칸 포함).
   (sw.js changes on purpose: a client that already took v30 re-installs and refills the
   same cache name.) */
/* mp27-v32: 양력으로 매년 돌아오는 `기념일 · 데이`(밸런타인데이 · 국군의 날 · 고양이의 날 ·
   식목일 · 어버이날 · 빼빼로데이 … 스물다섯 날 + 5월 셋째 월요일 성년의 날)를 달력 날짜 옆에
   절기와 같은 옅은 잉크로, 일 모달 머리에, 검색(이름·날짜)에 함께 넣었습니다. option 탭
   `음력 · 절기` 바로 아래 `기념일 · 데이` 스위치(prefs.observances)로 끄고 켜며, 끄면
   달력·일 모달·검색에서 모두 사라지고 법정 공휴일은 그대로 남습니다.
   (sw.js changes on purpose: a client that already took v31 re-installs and refills the
   same cache name.) */
/* mp27-v34: `d-day` 탭이 check · memo · remember와 같은 세 칸(돋보기 검색 · ＋ new ·
   목록)으로 들어오고, 적기·고치기는 Search와 같은 종이 D-day 팝업에서 합니다 —
   날짜는 2026.12.20 · 2026-12-20 · 20261220 · 26.12.20으로 받고, `0일부터 (D-day)`와
   `1일부터 (D+1)` 두 가지로 세며, `상단 큰 숫자 옆에 표시`를 켠 하루만 큰 달 숫자
   옆에 `D-24 · 제주 여행`처럼 앉습니다. 오늘 달이 아닐 때만 하단 `< 2026 >` 옆에
   작은 `today`가 나타나 그 달로 돌아오고, d-day는 달력 칸 · 일 모달 · 검색 ·
   Docs 백업(`5. d-day`)에도 함께 실립니다.
   (sw.js changes on purpose: a client that already took v33 re-installs and refills the
   same cache name.) */
/* mp27-v33: 구글 `대한민국의 휴일` 캘린더가 같이 보내는 기념일(섣달 그믐날 · 식목일 ·
   크리스마스 이브 · 어버이날 …)을 붉은 공휴일로 칠하지 않습니다 — description이
   `공휴일`(Public holiday)인 일정만 받고 `기념일`(Observance)은 버립니다. 이미 저장된
   캐시에 남은 기념일 이름은 첫 화면에서 한 번 씻어 내고, 날짜가 겹치면 직접 계산한
   공휴일 표(HOLIDAYS)가 구글 이름보다 먼저 섭니다(설날 연휴가 섣달 그믐으로 바뀌지 않음).
   (sw.js changes on purpose: a client that already took v32 re-installs and refills the
   same cache name.) */

/* the whole app is these six files (the fonts live inside index.html) */
const SHELL = [
  './',
  './index.html',
  './manifest.webmanifest',
  './icons/apple-touch-icon.png',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-512-maskable.png'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE)
      .then(cache => cache.addAll(SHELL))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

/* stale-while-revalidate: answer from cache at once, refresh in the background */
async function handle(request) {
  const cache = await caches.open(CACHE);
  const cached = await cache.match(request, { ignoreSearch: true });

  const refresh = fetch(request)
    .then(response => {
      if (response && response.ok) {
        return cache.put(request, response.clone()).then(() => response);
      }
      return response;
    })
    .catch(() => null);

  if (cached) return cached;

  const fresh = await refresh;
  if (fresh) return fresh;

  /* offline and never cached: a navigation still opens the planner shell */
  if (request.mode === 'navigate') {
    const shell = await cache.match('./index.html');
    if (shell) return shell;
  }
  return new Response('오프라인 상태입니다.', {
    status: 503,
    headers: { 'Content-Type': 'text/plain; charset=utf-8' }
  });
}

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;   // Google Fonts etc. go straight to the network
  if (url.pathname.endsWith('/sw.js')) return;       // never serve the worker from its own cache

  event.respondWith(handle(request));
});
