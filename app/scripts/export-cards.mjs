// DJ별 선정곡 카드를 이미지로 뽑아 app/cards/ 에 저장 (트위터에 각자 올리는 용도).
// src/cards/ 는 어느 라우트에서도 부르지 않으므로 사이트 빌드에는 들어가지 않음.
// 설치된 Chrome을 헤드리스로 씀.
//
//   npm run cards                       전원
//   npm run cards -- BS Muni            이름을 준 DJ만
import { mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { svelte, vitePreprocess } from '@sveltejs/vite-plugin-svelte';
import { chromium } from 'playwright-core';
import { createServer } from 'vite';

const path = (p) => fileURLToPath(new URL(p, import.meta.url));
const args = process.argv.slice(2);
const outDir = args.find((a) => a.startsWith('--out='))?.slice(6) ?? path('../cards');
const names = args.filter((a) => !a.startsWith('--'));

const server = await createServer({
	configFile: false,
	root: path('../src/cards'),
	cacheDir: path('../node_modules/.vite-cards'),
	plugins: [svelte({ configFile: false, preprocess: vitePreprocess() })],
	resolve: { alias: { $lib: path('../src/lib') } },
	server: { host: '127.0.0.1', port: 0, fs: { allow: [path('..')] } },
	logLevel: 'warn'
});
let browser;
try {
	await server.listen();
	browser = await chromium.launch({ channel: 'chrome' });
	const page = await browser.newPage({ viewport: { width: 2640, height: 1485 } });
	page.on('pageerror', (e) => console.error(`[cards] ${e.message}`));
	await page.goto(server.resolvedUrls.local[0]);
	const cards = page.locator('.card');
	await cards.first().waitFor();

	await mkdir(outDir, { recursive: true });
	const found = [];
	for (const card of await cards.all()) {
		const name = await card.getAttribute('data-name');
		if (names.length && !names.includes(name)) continue;
		found.push(name);
		await card.scrollIntoViewIfNeeded();
		// 커버와 글꼴이 다 뜬 뒤에 찍고, 하나라도 못 받으면 빈 카드를 만드는 대신 멈춤.
		await card.evaluate(async (el) => {
			await Promise.all(
				[...el.querySelectorAll('img')].map((img) => {
					img.loading = 'eager';
					return img.decode();
				})
			);
			await document.fonts.ready;
		});
		const file = `${outDir}/${name.replace(/[\\/:*?"<>|]/g, '_')}.png`;
		await card.screenshot({ path: file });
		console.log(`[cards] ${file}`);
	}
	const unknown = names.filter((n) => !found.includes(n));
	if (unknown.length) throw new Error(`djs.csv에 없는 이름: ${unknown.join(', ')}`);
} finally {
	await browser?.close();
	await server.close();
}
