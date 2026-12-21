# 2026 아로아로 BEST 애니송

SvelteKit(정적 빌드) 사이트. `main`에 푸시하면 GitHub Pages로 배포됩니다.

## 데이터 바꾸기

- `src/lib/data/songs.csv`: 곡 목록 (작년과 같은 형식: `id,곡명,아티스트,아티스트 한글,작품,작품 일본어,크레딧,정보,Spotify`)
- `src/lib/data/djs.csv`: DJ별 선정 (`name,id_1,id_2,id_3,id_4,all`, 값은 songs.csv의 id)
- `src/lib/site.ts`: 연도, 행사 정보, 포스터, 플레이리스트 ID, 아카이브 링크
- `static/poster.webp`: 크레딧 포스터 이미지 (`site.ts`의 `poster`)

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
