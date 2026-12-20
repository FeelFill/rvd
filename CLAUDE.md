# R=VD 저금통 수정 규칙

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
