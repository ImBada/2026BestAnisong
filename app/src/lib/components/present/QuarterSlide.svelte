<script lang="ts">
	import { fade, scale } from 'svelte/transition';
	import { cubicOut } from 'svelte/easing';
	import { SLOT_META, sizedThumb, type Slot } from '$lib/data';
	import type { Entry } from '$lib/present';
	import { tip } from '$lib/state.svelte';

	let { slot, entries, motion = 1 }: { slot: Slot; entries: Entry[]; motion?: number } = $props();

	const meta = $derived(SLOT_META[slot]);

	/** Hovering a cover opens the same info card as the site; touch is left to slide changes. */
	function hover(e: PointerEvent, songId: number) {
		if (e.pointerType === 'touch') return;
		tip.show({ key: `${slot}:${songId}`, songId, el: e.currentTarget as HTMLElement, slot });
	}

	// Area for the covers on the 1920 × 1080 stage, and the gap between them.
	const W = 1640;
	const H = 760;
	const GAP = 16;

	/** On a small tile the work gets a second line only when the song title leaves room for it. */
	function fitWork(title: HTMLElement) {
		const ro = new ResizeObserver(() => {
			const lines = Math.round(title.offsetHeight / parseFloat(getComputedStyle(title).lineHeight));
			title.parentElement!.style.setProperty('--work-lines', lines > 1 ? '1' : '2');
		});
		ro.observe(title);
		return () => ro.disconnect();
	}

	/** Songs more than one DJ chose take a 2 × 2 square, like the site's mosaic. */
	const span = (e: Entry) => (e.djs.length > 1 ? 2 : 1);

	/** Rows a first-fit packing (what grid-auto-flow: dense does) needs at `cols`. */
	function rowsFor(cols: number): number {
		const taken: boolean[][] = [];
		const free = (r: number, c: number, k: number) => {
			if (c + k > cols) return false;
			for (let y = r; y < r + k; y++) for (let x = c; x < c + k; x++) if (taken[y]?.[x]) return false;
			return true;
		};
		for (const e of entries) {
			const k = span(e);
			for (let r = 0; ; r++) {
				const c = [...Array(cols).keys()].find((c) => free(r, c, k));
				if (c === undefined) continue;
				for (let y = r; y < r + k; y++) for (let x = c; x < c + k; x++) (taken[y] ??= [])[x] = true;
				break;
			}
		}
		return taken.length;
	}

	/** The column count that gives the biggest cells in W × H. */
	const grid = $derived.by(() => {
		const minCols = Math.max(1, ...entries.map(span));
		let best = { cols: minCols, size: 0 };
		for (let cols = minCols; cols <= Math.max(minCols, entries.length * 2); cols++) {
			const rows = rowsFor(cols);
			const size = Math.min((W - (cols - 1) * GAP) / cols, (H - (rows - 1) * GAP) / rows);
			if (size > best.size) best = { cols, size: Math.floor(size) };
		}
		return best;
	});
</script>

<div class="quarter" style:--c="var(--{slot})">
	<header in:fade|global={{ duration: 400 * motion }}>
		<span class="kanji" lang="ja" aria-hidden="true">{meta.kanji}</span>
		<h2>{meta.label}</h2>
	</header>

	<ul class="tiles" style:--cols={grid.cols} style:--size="{grid.size}px">
		{#each entries as { song, djs }, i (song.id)}
			<li
				class={[
					'tile',
					{
						big: span({ song, djs }) > 1,
						match: tip.songId === song.id,
						dim: tip.songId !== null && tip.songId !== song.id
					}
				]}
				style:grid-area="span {span({ song, djs })} / span {span({ song, djs })}"
				onpointerenter={(e) => hover(e, song.id)}
				onpointerleave={() => tip.hide(`${slot}:${song.id}`)}
				in:scale|global={{ start: 0.85, duration: 450 * motion, delay: (120 + i * 45) * motion, easing: cubicOut }}
			>
				{#if song.thumb}
					<img src={sizedThumb(song.thumb, 640)} alt="" />
				{/if}
				<span class="who">
					<span class="title" lang="ja" {@attach fitWork}>{song.title}</span>
					<span class="artist" lang="ja">{song.artist}</span>
					{#if song.work}<span class="work">{song.work}</span>{/if}
					<span class="djs">
						<span class="names">{djs.join(' · ')}</span>
						{#if song.tag}<span class="tag">{song.tag}</span>{/if}
					</span>
				</span>
			</li>
		{/each}
	</ul>
</div>

<style>
	.quarter {
		position: absolute;
		inset: 0;
		display: flex;
		flex-direction: column;
		padding: 60px 140px 70px;
	}

	header {
		display: flex;
		align-items: center;
		gap: 28px;
		flex: 0 0 auto;
		height: 140px;
	}

	.kanji {
		font-family: 'Hiragino Mincho ProN', 'Yu Mincho', 'Noto Serif JP', serif;
		font-size: 128px;
		font-weight: 600;
		line-height: 1;
		color: var(--c);
	}

	h2 {
		margin: 0;
		font-size: 60px;
		font-weight: 800;
		letter-spacing: -0.03em;
	}

	.tiles {
		flex: 1;
		list-style: none;
		margin: 0;
		padding: 0;
		display: grid;
		grid-template-columns: repeat(var(--cols), var(--size));
		grid-auto-rows: var(--size);
		grid-auto-flow: dense;
		gap: 16px;
		justify-content: center;
		align-content: center;
	}

	.tile {
		position: relative;
		overflow: hidden;
		border-radius: 12px;
		background: var(--surface-2);
		transition:
			opacity 0.18s ease,
			filter 0.18s ease;
	}

	/* The hovered song stands out, like the site; the others fade back. */
	.tile.dim {
		opacity: 0.25;
		filter: grayscale(1);
	}

	.tile.match {
		box-shadow: 0 0 0 4px var(--accent);
	}

	.tile img {
		display: block;
		width: 100%;
		height: 100%;
		object-fit: cover;
	}

	/* Song, artist, work, then who picked it in the slot's colour, over a fade at the foot of the cover. */
	.who {
		position: absolute;
		inset: auto 0 0 0;
		display: flex;
		flex-direction: column;
		gap: 1px;
		padding: 56px 11px 9px;
		/* A fixed-length fade, so long text that makes the box taller stays on the dark part. */
		background: linear-gradient(transparent, rgba(0, 0, 0, 0.8) 56px, rgba(0, 0, 0, 0.92));
		color: #fff;
		font-size: 16px;
		line-height: 1.25;
		transition: opacity 0.15s ease;
	}

	/* While its info card is open the cover shows bare. */
	.match .who {
		opacity: 0;
	}

	/* The song and the artist always show in full, however many lines they take. */
	.title,
	.artist {
		overflow-wrap: anywhere;
		word-break: auto-phrase;
	}

	.title {
		font-size: 1.2em;
		font-weight: 800;
		line-height: 1.2;
	}

	.artist {
		font-weight: 600;
	}

	.work {
		display: -webkit-box;
		-webkit-box-orient: vertical;
		overflow: hidden;
		-webkit-line-clamp: var(--work-lines, 1);
		line-clamp: var(--work-lines, 1);
		font-weight: 500;
		color: rgba(255, 255, 255, 0.75);
		word-break: keep-all;
		overflow-wrap: anywhere;
	}

	/* The names keep to one line on the small tiles. */
	.djs {
		display: flex;
		align-items: flex-end;
		gap: 8px;
		min-width: 0;
		margin-top: 2px;
		font-weight: 700;
		color: var(--c);
	}

	.names {
		min-width: 0;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}

	.big .who {
		gap: 3px;
		padding: 90px 18px 16px;
		background: linear-gradient(transparent, rgba(0, 0, 0, 0.8) 90px, rgba(0, 0, 0, 0.92));
		font-size: 24px;
	}

	.big .title {
		font-size: 1.4em;
	}

	.big .names {
		white-space: normal;
	}

	/* OP / ED at the end of the names line: the cover's bottom-right corner. */
	.tag {
		flex: 0 0 auto;
		align-self: flex-end;
		margin-left: auto;
		padding: 0 6px;
		border-radius: 5px;
		background: rgba(255, 255, 255, 0.2);
		color: #fff;
		font-family: var(--font-display);
		font-stretch: 75%;
		font-size: 14px;
		font-weight: 800;
		letter-spacing: 0.04em;
		line-height: 20px;
	}

	.big .tag {
		padding: 0 9px;
		border-radius: 6px;
		font-size: 20px;
		line-height: 28px;
	}
</style>
