import publicSongsCsv from './data/songs.csv?raw';
import publicDjsCsv from './data/djs.csv?raw';
import publicThumbsJson from './data/thumbs.json?raw';
import { parseCSV } from './csv';

/**
 * 비공개 데이터(data/private/, gitignore됨)가 있으면 그걸 쓰고, 없으면 커밋된 data/ 파일을 씀.
 * CI에는 private/가 없으므로 실수로 푸시해도 비공개 목록은 빌드에 들어가지 않음.
 */
const privateFiles = import.meta.glob<string>('./data/private/*', {
	query: '?raw',
	import: 'default',
	eager: true
});
const dataFile = (name: string, fallback: string) =>
	privateFiles[`./data/private/${name}`] ?? fallback;

const songsCsv = dataFile('songs.csv', publicSongsCsv);
const djsCsv = dataFile('djs.csv', publicDjsCsv);
const thumbs = JSON.parse(dataFile('thumbs.json', publicThumbsJson) || '{}');

export const SLOTS = ['q1', 'q2', 'q3', 'q4', 'movie', 'year'] as const;
export type Slot = (typeof SLOTS)[number];

export interface SlotMeta {
	key: Slot;
	/** 1분기 / 영화 / 올해의 애니송 */
	label: string;
	/** Q1 / FILM / ★ */
	short: string;
	/** 冬 春 夏 秋 映 年 */
	kanji: string;
	/** 1–3월 · 겨울 */
	caption: string;
}

export const SLOT_META: Record<Slot, SlotMeta> = {
	q1: { key: 'q1', label: '1분기', short: 'Q1', kanji: '冬', caption: '1–3월 · 겨울' },
	q2: { key: 'q2', label: '2분기', short: 'Q2', kanji: '春', caption: '4–6월 · 봄' },
	q3: { key: 'q3', label: '3분기', short: 'Q3', kanji: '夏', caption: '7–9월 · 여름' },
	q4: { key: 'q4', label: '4분기', short: 'Q4', kanji: '秋', caption: '10–12월 · 가을' },
	movie: { key: 'movie', label: '영화', short: 'FILM', kanji: '映', caption: '극장판 · 영화' },
	year: { key: 'year', label: '올해의 애니송', short: '★', kanji: '年', caption: '올해를 대표하는 단 한 곡' }
};

export interface Credit {
	role: string;
	names: string;
}

export interface Song {
	id: number;
	title: string;
	artist: string;
	artistKo: string;
	work: string;
	workJa: string;
	credit: string;
	credits: Credit[];
	info: string;
	/** OP / ED / IN / THEME, read from `info`; null when it names none of them. */
	tag: string | null;
	spotifyUrl: string;
	thumb: string | null;
}

export interface DJ {
	name: string;
	/** Twitter (X) handle without the @, shown on the share cards; null when not given. */
	twitter: string | null;
	picks: Record<Slot, number | null>;
}

export interface Pick {
	dj: string;
	slot: Slot;
	songId: number;
}

const CREDIT_LABEL = /(?:작사|작곡|편곡)(?:·(?:작사|작곡|편곡))*\s*:/g;

function parseCredits(raw: string): Credit[] {
	const labels = [...raw.matchAll(CREDIT_LABEL)];
	if (labels.length === 0) return raw.trim() ? [{ role: '크레딧', names: raw.trim() }] : [];
	return labels.map((m, i) => {
		const start = m.index! + m[0].length;
		const end = i + 1 < labels.length ? labels[i + 1].index! : raw.length;
		return { role: m[0].replace(/\s*:$/, ''), names: raw.slice(start, end).trim() };
	});
}

/**
 * Short tag for the 정보 column: 오프닝 → OP, 엔딩 → ED, 삽입곡 → IN, 주제곡 → THEME.
 * A cour or part number carries over (2쿨 오프닝 → OP2); "Ver.2" does not.
 */
export function songTag(info: string): string | null {
	const kind = /오프닝|\bOP\b/i.test(info)
		? 'OP'
		: /엔딩|\bED\b/i.test(info)
			? 'ED'
			: /삽입/.test(info)
				? 'IN'
				: /주제/.test(info)
					? 'THEME'
					: null;
	if (kind !== 'OP' && kind !== 'ED') return kind;
	const n = info.match(/(\d+)\s*(?:쿨|부)/)?.[1];
	return n ? kind + n : kind;
}

function trackId(url: string): string | null {
	return url.match(/track\/([A-Za-z0-9]+)/)?.[1] ?? null;
}

const thumbMap = thumbs as Record<string, string>;

function parseSongs(text: string): Map<number, Song> {
	const map = new Map<number, Song>();
	for (const f of parseCSV(text).slice(1)) {
		const id = parseInt(f[0]);
		if (Number.isNaN(id)) continue;
		const spotifyUrl = (f[8] ?? '').trim();
		const tid = trackId(spotifyUrl);
		map.set(id, {
			id,
			title: (f[1] ?? '').trim(),
			artist: (f[2] ?? '').trim(),
			artistKo: (f[3] ?? '').trim(),
			work: (f[4] ?? '').trim(),
			workJa: (f[5] ?? '').trim(),
			credit: (f[6] ?? '').trim(),
			credits: parseCredits(f[6] ?? ''),
			info: (f[7] ?? '').trim(),
			tag: songTag(f[7] ?? ''),
			spotifyUrl,
			thumb: tid ? (thumbMap[tid] ?? null) : null
		});
	}
	return map;
}

/** djs.csv header for each slot. Columns are found by name, so their order does not matter. */
const DJ_COLUMNS: Record<Slot, string> = {
	q1: 'id_1',
	q2: 'id_2',
	q3: 'id_3',
	q4: 'id_4',
	movie: 'movie',
	year: 'all'
};

function parseDJs(text: string, songs: Map<number, Song>): DJ[] {
	const num = (v: string | undefined) => {
		const n = parseInt(v ?? '');
		if (Number.isNaN(n)) return null;
		if (!songs.has(n)) {
			console.warn(`[data] songs.csv에 없는 곡 id: ${n}`);
			return null;
		}
		return n;
	};
	const [header = [], ...rows] = parseCSV(text);
	const column = Object.fromEntries(
		SLOTS.map((slot) => {
			const i = header.findIndex((h) => h.trim() === DJ_COLUMNS[slot]);
			if (i < 0) console.warn(`[data] djs.csv에 ${DJ_COLUMNS[slot]} 열이 없음`);
			return [slot, i];
		})
	) as Record<Slot, number>;
	const twitter = header.findIndex((h) => h.trim() === 'twitter');
	return rows
		.filter((f) => f[0]?.trim())
		.map((f) => ({
			name: f[0].trim(),
			twitter: f[twitter]?.trim().replace(/^@/, '') || null,
			picks: Object.fromEntries(
				SLOTS.map((slot) => [slot, column[slot] < 0 ? null : num(f[column[slot]])])
			) as Record<Slot, number | null>
		}));
}

export const songs = parseSongs(songsCsv);
export const djs = parseDJs(djsCsv, songs);

export const picks: Pick[] = djs.flatMap((dj) =>
	SLOTS.flatMap((slot) => {
		const songId = dj.picks[slot];
		return songId === null ? [] : [{ dj: dj.name, slot, songId }];
	})
);

const picksBySong = new Map<number, Pick[]>();
for (const p of picks) {
	if (!picksBySong.has(p.songId)) picksBySong.set(p.songId, []);
	picksBySong.get(p.songId)!.push(p);
}

/** Every (DJ, slot) that picked this song. */
export function picksFor(songId: number): Pick[] {
	return picksBySong.get(songId) ?? [];
}

/** Unique songs picked in a slot, each with the DJs who picked it. */
export function entriesForSlot(slot: Slot): { song: Song; djs: string[] }[] {
	const grouped = new Map<number, string[]>();
	for (const p of picks) {
		if (p.slot !== slot) continue;
		if (!grouped.has(p.songId)) grouped.set(p.songId, []);
		grouped.get(p.songId)!.push(p.dj);
	}
	return [...grouped].map(([id, names]) => ({ song: songs.get(id)!, djs: names }));
}

export const stats = {
	songs: picksBySong.size,
	djs: djs.length,
	picks: picks.length
};

/** Spotify serves the same cover at 64/300/640px; swap the size prefix. */
export function sizedThumb(url: string | null, size: 300 | 640): string | null {
	if (!url) return null;
	return size === 640 ? url.replace('ab67616d00001e02', 'ab67616d0000b273') : url;
}
