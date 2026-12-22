// 사이트 전반 설정. 올해 정보가 확정되면 여기만 고치면 됩니다.
// TODO 표시가 붙은 값은 아직 2025년 샘플 값입니다.

export const site = {
	year: 2026,
	title: '2026 아로아로 BEST 애니송',
	/** 배포 주소. 발표 화면 마지막 장의 QR코드가 이 주소로 연결됩니다. */
	url: 'https://imbada.github.io/2026BestAnisong/',
	description: '아로아로 카운트다운 2027에 참여한 DJ/VJ들이 선정한 올해의 애니메이션 노래',
	event: {
		name: '아로아로 카운트다운 2026–2027',
		date: '2026년 12월 31일 (목) 21:40 – 05:00',
		dateShort: '2026.12.31 THU',
		venue: '합정 아로아로홀',
		address: '서울 마포구 월드컵로 41-1 지하1층',
		hashtags: ['아로아로카운트다운', '2026최고의애니송'],
		/** 출연 DJ. 페이지를 열 때마다 섞어서 보여줍니다. */
		lineup: [
			'BS',
			'Red_Villion',
			'Muni',
			'김샤메',
			'Fotone',
			'NEN',
			'Amdil',
			'블루싴',
			'케이온임',
			'Jun',
			'Juho',
			'도레디아',
			'McDowell'
		],
		/** 포스터를 누르면 이동할 링크. null이면 포스터 원본 이미지를 엽니다. */
		posterLink: 'https://x.com/ANISONGSLIDE/status/2129878591533969866' as string | null
	},
	/** static/ 기준 경로. null이면 포스터 자리를 숨깁니다. */
	poster: 'poster.webp' as string | null,
	/** 전체 플레이리스트 Spotify ID (TODO: 2026 플레이리스트) */
	playlistId: '3tPsSZWG5wDViZWG59JVBj' as string | null,
	archives: [
		{ label: '2023', url: 'https://x.com/ANISONGSLIDE/status/1741443731742761217/photo/1' },
		{ label: '2024', url: 'https://imbada.github.io/2024BestAnisong/' },
		{ label: '2025', url: 'https://imbada.github.io/2025BestAnisong/' }
	],
	copyright: '© 2026 BADA and AROARO COUNTDOWN.'
};
