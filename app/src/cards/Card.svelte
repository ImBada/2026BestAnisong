<script lang="ts">
	import { SLOT_META, songs, type DJ, type Slot } from '$lib/data';
	import Cover from '$lib/components/Cover.svelte';
	import TitleMark from '$lib/components/TitleMark.svelte';

	let { dj }: { dj: DJ } = $props();

	/** Same order as the site's DJ view: the year pick first, the rest wrapped round it. */
	const ORDER: Slot[] = ['year', 'q1', 'q2', 'q3', 'q4', 'movie'];

	const picks = $derived(
		ORDER.map((slot) => {
			const id = dj.picks[slot];
			return { slot, song: id === null ? null : (songs.get(id) ?? null) };
		})
	);

	/** Shrinks a long name until it fits beside the logo. */
	function fit(el: HTMLElement) {
		document.fonts.ready.then(() => {
			const size = parseFloat(getComputedStyle(el).fontSize);
			if (el.scrollWidth > el.clientWidth) {
				el.style.fontSize = `${Math.floor((size * el.clientWidth) / el.scrollWidth)}px`;
			}
		});
	}
</script>

<article class="card" data-name={dj.name}>
	<div class="collage">
		{#each picks as { slot, song } (slot)}
			<div class={['cell', slot]}>
				<Cover {song} {slot} uid="{dj.name}:{slot}" hires />
			</div>
		{/each}
	</div>

	<div class="side">
		<header>
			<div class="who">
				<h1 {@attach fit}>{dj.name}</h1>
				{#if dj.twitter}
					<p class="handle">
						<svg viewBox="0 0 24 24" aria-hidden="true">
							<path
								d="M23.953 4.57a10 10 0 01-2.825.775 4.958 4.958 0 002.163-2.723c-.951.555-2.005.959-3.127 1.184a4.92 4.92 0 00-8.384 4.482C7.69 8.095 4.067 6.13 1.64 3.162a4.822 4.822 0 00-.666 2.475c0 1.71.87 3.213 2.188 4.096a4.904 4.904 0 01-2.228-.616v.06a4.923 4.923 0 003.946 4.827 4.996 4.996 0 01-2.212.085 4.936 4.936 0 004.604 3.417 9.867 9.867 0 01-6.102 2.105c-.39 0-.779-.023-1.17-.067a13.995 13.995 0 007.557 2.209c9.053 0 13.998-7.496 13.998-13.985 0-.21 0-.42-.015-.63A9.935 9.935 0 0024 4.59z"
							/>
						</svg>
						@{dj.twitter}
					</p>
				{/if}
			</div>
			<div class="mark"><TitleMark /></div>
		</header>

		<ol>
			{#each picks as { slot, song } (slot)}
				<li class={slot} style:--c="var(--{slot})">
					<span class="slot">{SLOT_META[slot].short}</span>
					{#if song}
						<span class="text">
							<span class="title" lang="ja">{song.title}{#if song.tag}<span class="tag">{song.tag}</span>{/if}</span>
							<span class="artist" lang="ja">{song.artist}</span>
							<span class="work">{song.work}</span>
						</span>
					{:else}
						<span class="none">선정 없음</span>
					{/if}
				</li>
			{/each}
		</ol>
	</div>
</article>

<style>
	/*
	 * Drawn at the site's own sizes and zoomed to 2640 × 1485. Zoom rather than a high pixel ratio:
	 * text snaps to whole CSS pixels, which would knock the small tags and the logo's date off centre.
	 */
	.card {
		zoom: 2.5;
		--invert-bg: var(--bg);
		width: 1056px;
		height: 594px;
		padding: 30px;
		display: flex;
		gap: 32px;
		overflow: hidden;
		background: var(--bg);
	}

	/* The site's 3 × 3 collage: the year pick takes the top-left 2 × 2. */
	.collage {
		flex: 0 0 534px;
		height: 534px;
		display: grid;
		grid-template-columns: repeat(3, 1fr);
		gap: 6px;
		--cover-radius: 7px;
	}

	.year.cell {
		grid-column: span 2;
		grid-row: span 2;
		--cover-radius: 10px;
	}

	.side {
		flex: 1;
		min-width: 0;
		display: flex;
		flex-direction: column;
		gap: 24px;
	}

	header {
		display: flex;
		align-items: flex-start;
		justify-content: space-between;
		gap: 16px;
		height: 84px;
	}

	.who {
		flex: 1;
		min-width: 0;
		height: 100%;
		display: flex;
		flex-direction: column;
		justify-content: center;
		gap: 3px;
	}

	h1 {
		font-family: var(--font-display);
		font-stretch: 75%;
		font-weight: 800;
		font-size: 50px;
		line-height: 1.1;
		letter-spacing: -0.01em;
		white-space: nowrap;
	}

	.handle {
		display: flex;
		align-items: center;
		gap: 6px;
		font-family: var(--font-display);
		font-size: 17px;
		font-weight: 600;
		line-height: 1.3;
		color: var(--ink-2);
		white-space: nowrap;
	}

	.handle svg {
		flex: none;
		width: 18px;
		height: 18px;
		fill: #1da1f2;
	}

	.mark {
		position: relative;
		flex: 0 0 168px;
		height: 84px;
	}

	ol {
		flex: 1;
		list-style: none;
		margin: 0;
		padding: 0;
		display: flex;
		flex-direction: column;
		justify-content: space-between;
	}

	li {
		display: flex;
		align-items: baseline;
		gap: 12px;
		font-size: 17px;
		line-height: 1.25;
	}

	li.year {
		font-size: 25px;
	}

	.slot {
		flex: 0 0 34px;
		font-family: var(--font-display);
		font-stretch: 75%;
		font-size: 15px;
		font-weight: 800;
		color: var(--c);
	}

	.year .slot {
		font-size: 23px;
	}

	.text {
		display: flex;
		flex-direction: column;
		min-width: 0;
	}

	/* Two lines at most, so nearly every title shows in full. Artists keep to one: voice-actor credits run on. */
	.title,
	.work {
		display: -webkit-box;
		-webkit-box-orient: vertical;
		-webkit-line-clamp: 2;
		line-clamp: 2;
		overflow: hidden;
	}

	.title {
		font-weight: 700;
	}

	.artist {
		font-size: 13.5px;
		font-weight: 500;
		color: var(--ink-2);
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}

	.work {
		margin-top: 1px;
		font-size: 13px;
		color: var(--ink-3);
	}

	.year .artist {
		font-size: 16px;
	}

	.year .work {
		font-size: 15px;
	}

	/* OP / ED right after the title, centred on its letters. */
	.tag {
		display: inline-flex;
		align-items: center;
		position: relative;
		top: -0.26em;
		height: 1.4em;
		margin-left: 0.75em;
		padding: 0 0.45em;
		border-radius: 3px;
		background: rgba(255, 255, 255, 0.16);
		color: var(--ink);
		font-family: var(--font-display);
		font-stretch: 75%;
		font-size: 10.5px;
		font-weight: 800;
		letter-spacing: 0.04em;
		line-height: 1;
	}

	.year .tag {
		top: -0.44em;
		font-size: 13px;
	}

	.none {
		font-size: 13.5px;
		color: var(--ink-3);
	}
</style>
