<script lang="ts">
	import { fade, scale } from 'svelte/transition';
	import { cubicOut } from 'svelte/easing';
	import { SLOT_META, sizedThumb, type Slot } from '$lib/data';
	import type { Entry } from '$lib/present';

	let { slot, entries, motion = 1 }: { slot: Slot; entries: Entry[]; motion?: number } = $props();

	const meta = $derived(SLOT_META[slot]);

	// Area for the covers on the 1920 × 1080 stage, and the gap between them.
	const W = 1640;
	const H = 760;
	const GAP = 16;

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
				class={['tile', { big: span({ song, djs }) > 1 }]}
				style:grid-area="span {span({ song, djs })} / span {span({ song, djs })}"
				in:scale|global={{ start: 0.85, duration: 450 * motion, delay: (120 + i * 45) * motion, easing: cubicOut }}
			>
				{#if song.thumb}
					<img src={sizedThumb(song.thumb, 640)} alt="" />
				{/if}
				<span class="who">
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
	}

	.tile img {
		display: block;
		width: 100%;
		height: 100%;
		object-fit: cover;
	}

	/* Work on top, who picked it underneath, over a fade at the foot of the cover. */
	.who {
		position: absolute;
		inset: auto 0 0 0;
		display: flex;
		flex-direction: column;
		gap: 4px;
		padding: 60px 14px 12px;
		background: linear-gradient(transparent, rgba(0, 0, 0, 0.88) 70%);
		color: #fff;
		font-size: 21px;
		font-weight: 700;
		line-height: 1.25;
	}

	.work {
		overflow: hidden;
		white-space: nowrap;
		text-overflow: ellipsis;
		font-weight: 800;
	}

	.djs {
		display: flex;
		align-items: center;
		gap: 8px;
		min-width: 0;
		font-size: 0.86em;
		font-weight: 600;
		color: rgba(255, 255, 255, 0.8);
	}

	.names {
		min-width: 0;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}

	.big .who {
		gap: 8px;
		padding: 90px 20px 18px;
		font-size: 30px;
	}

	/* Bigger tiles have room for a second line of the work. */
	.big .work {
		display: -webkit-box;
		-webkit-box-orient: vertical;
		-webkit-line-clamp: 2;
		line-clamp: 2;
		white-space: normal;
	}

	.big .names {
		white-space: normal;
	}

	/* OP / ED at the end of the names line: the cover's bottom-right corner. */
	.tag {
		flex: 0 0 auto;
		align-self: flex-end;
		margin-left: auto;
		padding: 0 8px;
		border-radius: 5px;
		background: rgba(255, 255, 255, 0.2);
		color: #fff;
		font-family: var(--font-display);
		font-stretch: 75%;
		font-size: 17px;
		font-weight: 800;
		letter-spacing: 0.04em;
		line-height: 26px;
	}

	.big .tag {
		padding: 0 10px;
		border-radius: 6px;
		font-size: 24px;
		line-height: 34px;
	}
</style>
