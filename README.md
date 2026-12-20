# R=VD 저금통

> 생생하게 그린 소원은 반드시 이루어지니까

하루에 소원을 딱 하나 적어 저금통에 넣는 감성 저금통 PWA입니다. 모은 소원은 유리병에 금화로 쌓이고, 이룬 소원은 "이뤘어요"로 표시합니다. 앱 설치 없이 링크로 열고, 휴대폰 홈 화면에 추가하면 앱처럼 쓸 수 있습니다.

## 데이터는 어디에 저장되나요?

- 소원은 **각자의 휴대폰 브라우저에만** 저장됩니다(localStorage `wish_YYYY-MM-DD`). 서버도, 로그인도 없습니다.
- 바꾼 사진은 IndexedDB(`rvd-store`)에 저장합니다. 같은 주소(feelfill.github.io)의 할망수첩·필노트와 함께 쓰는 localStorage(약 5MB)를 아끼기 위해서입니다.

## 파일 구성

| 파일 | 역할 |
|---|---|
| `index.html` | 앱 전체(CSS·JS 포함 단일 파일) |
| `bg-meme.jpg` | 부적·포스터 기본 이미지(640×853) |
| `bg-soft.jpg` | 흐린 전체 배경(720×960) |
| `og-image.jpg` | 링크 미리보기(카카오톡 등) 이미지 1200×630 |
| `manifest.webmanifest` | 홈 화면 아이콘·이름·전체 화면 설정 |
| `sw.js` | 오프라인에서도 열리도록 앱 파일을 저장하는 서비스 워커 |
| `icons/` | 홈 화면·파비콘 아이콘 |

## 수정해서 다시 배포할 때

- 파일을 고쳐 `main`에 올리면 GitHub Pages가 자동으로 다시 배포합니다.
- **이미지·아이콘 등 파일을 바꾸면 `sw.js`의 `VERSION` 값을 올려 주세요**(예: `rvd-v1` → `rvd-v2`).

## 사용한 글꼴

- 본문: [Pretendard](https://github.com/orioncactus/pretendard) — SIL OFL 1.1, jsDelivr CDN.
- 제목·버튼: [Jua](https://fonts.google.com/specimen/Jua) — SIL OFL 1.1, Google Fonts.
- 영문 마크: [Bodoni Moda](https://fonts.google.com/specimen/Bodoni+Moda) — SIL OFL 1.1, Google Fonts.
