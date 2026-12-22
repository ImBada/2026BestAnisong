// Fetches album thumbnails for every Spotify track in songs.csv via Spotify's
// public oEmbed endpoint and caches them in src/lib/data/thumbs.json
// ({ trackId: imageUrl }). If src/lib/data/private/songs.csv exists (the
// gitignored private data), it reads and writes the files there instead. Only missing tracks are fetched, and network
// failures never fail the build: covers without a thumbnail fall back to a
// typographic placeholder in the UI.
import { existsSync } from 'node:fs';
import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const dataDir = new URL('../src/lib/data/', import.meta.url);
const privateDir = new URL('private/', dataDir);
const root = existsSync(fileURLToPath(new URL('songs.csv', privateDir))) ? privateDir : dataDir;
const songsPath = fileURLToPath(new URL('songs.csv', root));
const thumbsPath = fileURLToPath(new URL('thumbs.json', root));

const csv = await readFile(songsPath, 'utf8');
const ids = [...new Set([...csv.matchAll(/open\.spotify\.com\/track\/([A-Za-z0-9]+)/g)].map((m) => m[1]))];

let cache = {};
try {
	cache = JSON.parse(await readFile(thumbsPath, 'utf8'));
} catch {
	// first run
}

const missing = ids.filter((id) => !cache[id]);
if (missing.length === 0) {
	console.log(`[thumbs] all ${ids.length} thumbnails cached`);
	process.exit(0);
}

console.log(`[thumbs] fetching ${missing.length} of ${ids.length} thumbnails…`);
let ok = 0;
for (const id of missing) {
	try {
		const url = `https://open.spotify.com/oembed?url=${encodeURIComponent(`https://open.spotify.com/track/${id}`)}`;
		const res = await fetch(url, { signal: AbortSignal.timeout(10_000) });
		if (!res.ok) throw new Error(`HTTP ${res.status}`);
		const json = await res.json();
		if (json.thumbnail_url) {
			cache[id] = json.thumbnail_url;
			ok++;
		}
	} catch (err) {
		console.warn(`[thumbs] ${id}: ${err.message}`);
	}
	await new Promise((r) => setTimeout(r, 120));
}

const sorted = Object.fromEntries(Object.entries(cache).sort(([a], [b]) => a.localeCompare(b)));
await writeFile(thumbsPath, JSON.stringify(sorted, null, '\t') + '\n');
console.log(`[thumbs] fetched ${ok}/${missing.length}`);
