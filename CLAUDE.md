# R=VD 저금통 수정 규칙

> **사용자에게 하는 답변은 항상 한국어(한글)로만 써요. 영어로 답하지 마세요.**

GitHub Pages(main 브랜치 루트)로 배포하는 PWA예요.

## 구조
- 앱은 `index.html` 하나에 CSS·JS가 모두 들어 있어요. 빌드 과정은 없어요.
- 소원은 localStorage, 바꾼 사진은 IndexedDB(`rvd-store` / `kv` / `wish_custom_photo`)에 저장돼요. 서버는 없어요.
- 같은 주소(feelfill.github.io)에 할망수첩(`/halmang-note/`)·필노트(`/feelfillnote/`)가 있어요. localStorage와 Cache Storage를 함께 써요.

## 지킬 것
1. **저장 키는 바꾸지 마세요.** `wish_YYYY-MM-DD`, `wish_custom_photo`(IndexedDB), `wishboard_filter`(sessionStorage), `rvd_intro_seen`, `rvd_install_seen`
2. **사진은 localStorage에 넣지 마세요.** 다른 앱과 함께 쓰는 5MB를 차지해요(IndexedDB를 못 쓸 때만 예외).
3. **이미지·아이콘 등 파일을 바꾸면 `sw.js`의 `VERSION` 숫자를 하나 올려요.**
4. **서비스 워커는 `rvd-`로 시작하는 캐시만 지워요.**
5. 기본 이미지에는 실존 인물 사진을 넣지 마세요(각자 '사진 바꾸기'로 넣음).
6. 새로 추가하는 화면 문구는 한국어 해요체. 원래 명세 문구는 명세 그대로.
7. 네이티브 `alert()`·`confirm()`·`prompt()`는 쓰지 않아요.

## 링크 미리보기(카카오톡 등)
- 미리보기 사진을 바꿀 때는 `og:image` 주소 끝의 버전 표시(`og-image.jpg?v=…`)도 새 값으로 바꿔요. 카카오톡은 사진 주소로 예전 사진을 기억해서, 파일만 바꾸면 예전 사진이 계속 떠요.
- 지금 값: 버전 표시 없음(`og-image.jpg`, 햄스터 포스터). 다음에 사진을 바꾸면 `?v=2`처럼 붙여요.
- 확인할 때는 아직 보낸 적 없는 주소(예: `https://feelfill.github.io/rvd/?v=새숫자`)로 보내요.
- 카카오톡은 설명(`og:description`) 안의 줄바꿈을 지워요. 두 줄로 보이려면 굵은 제목(`og:title`)과 설명으로 나눠요.
- 제목이 길면 카카오톡에서 끝이 잘려요. `앱 이름 · 짧은 문구` 형태로, 한글 기준 13칸 안팎에 맞춰요.

## 앱인토스(토스 미니앱) 빌드 — `toss/` (apps-in-toss 브랜치)
- 웹 버전(`index.html`)은 그대로 두고, `toss/`에서 토스용 번들 `rvd-savings.ait`를 만들어요(`cd toss && npm install && npm run build`). appName은 `rvd-savings`(등록 후 변경 불가).
- `toss/prepare.mjs`가 `../index.html`을 토스용으로 바꿔 `toss/src/`에 만들어요. 그래서 `index.html`의 다음 표시는 바꾸면 안 돼요: `<html lang="ko" data-wide>`, `<head>`, viewport meta, 본문 스크립트 시작 `<script>\n(function () {\n  'use strict';`, 마지막 `</script>`.
- `index.html` 안의 토스 분기는 `IS_AIT`(= `window.__AIT__`)로 해요. 저장은 꼭 `lsGet/lsSet/lsRemove`를 거쳐야 토스 `Storage`로 가요. 사진은 토스에서 `__aitStore.setBig`(따로 한 칸)으로 저장돼요.
- 안드로이드 뒤로가기는 `window.__appBack()`이 처리해요. 새 팝업·시트·편집 상태를 만들면 여기에도 닫는 순서를 추가해요.
- 토스 버전에서는 진입 직후 자동 팝업·홈 화면 추가 안내·서비스 워커·외부 글꼴을 쓰지 않아요.
