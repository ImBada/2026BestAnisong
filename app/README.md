# 2026 아로아로 BEST 애니송

SvelteKit(정적 빌드) 사이트. `main`에 푸시하면 GitHub Pages로 배포됩니다.

## 데이터 바꾸기

> **선정 목록은 비공개입니다.** 실제 곡·DJ 목록은 `src/lib/data/private/`(`songs.csv`, `djs.csv`, `thumbs.json`)에 쓰고,
> 이 폴더는 gitignore + 로컬 pre-commit 훅으로 커밋이 막혀 있습니다. 폴더가 있으면 사이트가 그걸 읽고,
> 없으면(CI 포함) 아래 커밋된 빈 템플릿을 읽으므로 푸시해도 비공개 목록은 배포되지 않습니다.

- `src/lib/data/songs.csv`: 곡 목록 (작년과 같은 형식: `id,곡명,아티스트,아티스트 한글,작품,작품 일본어,크레딧,정보,Spotify`)
  - `정보` 칸의 오프닝/엔딩/삽입곡/주제곡이 커버 우측 하단 태그(OP/ED/IN/THEME)가 됨. `2쿨 오프닝`, `1부 엔딩`처럼 숫자가 있으면 OP2, ED1로 표시
- `src/lib/data/djs.csv`: DJ별 선정 (`name,id_1,id_2,id_3,id_4,movie,all` = 1~4분기, 영화, 올해의 애니송. 값은 songs.csv의 id, 열 순서는 상관없고 이름으로 찾음. `twitter` 열은 선택이며 공유 카드에 `@계정`으로 표시)
- `src/lib/site.ts`: 연도, 배포 주소(`url`, 발표 화면 마지막 장 QR코드), 행사 정보, 포스터, 플레이리스트 ID, 아카이브 링크
- `static/poster.webp`: 크레딧 포스터 이미지 (`site.ts`의 `poster`)

## 발표회 화면 (`/present`)

한 장씩 넘기는 발표용 페이지. 메인 페이지에는 링크가 없으니 주소로 직접 엽니다.
타이틀 → 1분기 → 2분기 → 3분기 → 4분기 → 영화 → 올해의 애니송 → 마무리 순서이고, 분기마다 그 분기 곡을 한 장에 모아 보여줍니다.

- 다음: `→` `↓` `Space` `Enter` `PageDown`(프레젠터 리모컨), 화면 클릭
- 이전: `←` `↑` `Backspace` `PageUp`, 화면 왼쪽 1/3 클릭
- 처음/끝: `Home` / `End`, 전체 화면: `F`
- 커버에 마우스를 올리면 사이트와 같은 곡 정보 카드가 크게 뜹니다.
- 마지막 장에는 `site.ts`의 `url`(배포 주소)로 가는 QR코드가 나옵니다.
- 주소 끝의 `#3`이 현재 장 번호라서 새로고침해도 그 자리에서 이어집니다.
- 1920×1080 기준으로 화면에 맞춰 커지고 작아집니다.

## DJ별 공유 카드 이미지

`npm run cards`를 실행하면 DJ마다 트위터에 올릴 카드(2640×1485 PNG)를 `cards/<이름>.png`로 저장합니다.
일부만 뽑으려면 `npm run cards -- BS Muni`처럼 이름을 붙입니다. Google Chrome이 설치되어 있어야 합니다.

카드 디자인은 `src/cards/`에 있고 사이트 빌드에는 들어가지 않습니다. `cards/`는 선정곡이 담기므로 gitignore되어 있습니다.

## 앨범 썸네일

`npm run thumbs`가 songs.csv의 Spotify 링크마다 Spotify oEmbed에서 앨범 커버 URL을 받아
`src/lib/data/thumbs.json`에 캐시합니다. 이미 받은 곡은 건너뛰고, `npm run build` 전에도 자동으로 실행됩니다
(네트워크가 안 되면 커버 대신 제목 플레이스홀더가 나옵니다).

## 개발

```sh
npm install
npm run dev
npm run check
npm run build
```
