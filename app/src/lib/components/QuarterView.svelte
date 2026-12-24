<script lang="ts">
	import { SLOTS, SLOT_META, entriesForSlot, type Slot } from '$lib/data';
	import { order } from '$lib/state.svelte';
	import Cover from './Cover.svelte';

	/** Tiles grow with the number of DJs who chose the same song. */
	const tier = (n: number) => (n >= 3 ? 3 : n);

	/**
	 * Biggest tiles first so the small ones pack in around them instead of leaving holes
	 * beside a big tile that lands last; ties keep the per-load shuffle. Each band then
	 * starts its big tiles from the left or the right at random.
	 */
	const bands = SLOTS.map((slot) => {
		const entries = entriesForSlot(slot).sort(
			(a, b) =>
				tier(b.djs.length) - tier(a.djs.length) || order.song[a.song.id] - order.song[b.song.id]
		);
		return { slot, entries, flip: Math.random() < 0.5 };
	});
	const meta = (slot: Slot) => SLOT_META[slot];
</script>

<div class="bands">
	{#each bands as { slot, entries, flip } (slot)}
		<section class={['band', { year: slot === 'year' }]} style:--c="var(--{slot})" aria-labelledby="band-{slot}">
			<header class="head">
				<span class="kanji" lang="ja" aria-hidden="true">{meta(slot).kanji}</span>
				<h3 id="band-{slot}">{meta(slot).label}</h3>
			</header>

			<ul class={['tiles', { flip }]}>
				{#each entries as { song, djs } (song.id)}
					<li class="tile" data-tier={tier(djs.length)}>
						<Cover {song} {slot} uid="{slot}:{song.id}" hires={djs.length > 1} badge={false}>
							<span class="who">
								{#if tier(djs.length) > 1}
									<span class="title" lang="ja">{song.title}</span>
									<span class="artist" lang="ja">{song.artist}</span>
								{/if}
								{#if song.work}<span class="work">{song.work}</span>{/if}
								<span class="djs">
									<span class="names">{djs.join(' · ')}</span>
									{#if song.tag}<span class="tag">{song.tag}</span>{/if}
								</span>
							</span>
						</Cover>
					</li>
				{/each}
			</ul>
		</section>
	{/each}
</div>

<style>
	.bands {
		display: flex;
		flex-direction: column;
	}

	.band {
		display: grid;
		grid-template-columns: 180px 1fr;
		gap: 24px;
		padding: 28px 0;
		border-top: 1px solid var(--line-strong);
	}

	.band:first-child {
		border-top: 0;
		padding-top: 0;
	}

	/* The last band: no panel, just a heavier rule in the year colour. */
	.band.year {
		border-top: 2px solid var(--year);
	}

	.head {
		align-self: start;
		position: sticky;
		top: 24px;
	}

	.kanji {
		display: block;
		font-family: 'Hiragino Mincho ProN', 'Yu Mincho', 'Noto Serif JP', serif;
		font-size: 88px;
		font-weight: 600;
		line-height: 0.9;
		color: var(--c);
		margin-bottom: 10px;
	}

	h3 {
		font-size: 24px;
		font-weight: 800;
		letter-spacing: -0.03em;
		line-height: 1.2;
	}

	/* Packed mosaic: songs chosen by more DJs take a bigger square. */
	.tiles {
		list-style: none;
		margin: 0;
		padding: 0;
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(var(--unit), 1fr));
		grid-auto-flow: dense;
		gap: 10px;
		--unit: 156px;
	}

	/* Mirrors only the placement: columns fill from the right, the text inside stays LTR. */
	.tiles.flip {
		direction: rtl;
	}

	.tile {
		min-width: 0;
		aspect-ratio: 1;
		direction: ltr;
	}

	/* Two sizes only: a 3× tile drowned out the rest, and a square grid has nothing in between. */
	.tile[data-tier='2'],
	.tile[data-tier='3'] {
		grid-column: span 2;
		grid-row: span 2;
		--cover-radius: 8px;
	}

	/* The work, then who picked it, over a fade at the foot of the cover; big tiles name the song first. */
	.who {
		position: absolute;
		inset: auto 0 0 0;
		display: flex;
		flex-direction: column;
		gap: 2px;
		padding: 40px 9px 8px;
		/* A fixed-length fade, so long text that makes the box taller stays on the dark part. */
		background: linear-gradient(transparent, rgba(0, 0, 0, 0.86) 60px);
		color: #fff;
		font-size: 13px;
		font-weight: 700;
		line-height: 1.25;
		pointer-events: none;
		transition: opacity 0.15s ease;
	}

	/* While its info card is open the cover shows bare: the card already says all this. */
	:global(.cover.match) .who {
		opacity: 0;
	}

	/* Up to two lines of the work; the names keep to one line on the small tiles. */
	.work {
		display: -webkit-box;
		-webkit-box-orient: vertical;
		-webkit-line-clamp: 2;
		line-clamp: 2;
		overflow: hidden;
		font-weight: 800;
		word-break: keep-all;
		overflow-wrap: anywhere;
	}

	/* Only on the big tiles, where the work steps back behind the song. */
	.title,
	.artist {
		display: -webkit-box;
		-webkit-box-orient: vertical;
		-webkit-line-clamp: 2;
		line-clamp: 2;
		overflow: hidden;
		word-break: auto-phrase;
	}

	.title {
		font-size: 1.35em;
		font-weight: 800;
		line-height: 1.2;
	}

	.artist {
		font-weight: 600;
	}

	.title ~ .work {
		font-weight: 500;
		color: rgba(255, 255, 255, 0.78);
	}

	.djs {
		display: flex;
		align-items: flex-end;
		gap: 5px;
		min-width: 0;
		font-size: 0.88em;
		font-weight: 600;
		color: rgba(255, 255, 255, 0.78);
	}

	.names {
		min-width: 0;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}

	.tile[data-tier='2'] .who,
	.tile[data-tier='3'] .who {
		gap: 3px;
		padding: 60px 14px 12px;
		background: linear-gradient(transparent, rgba(0, 0, 0, 0.8) 64px, rgba(0, 0, 0, 0.9));
		font-size: 16px;
	}

	.tile[data-tier='2'] .names,
	.tile[data-tier='3'] .names {
		white-space: normal;
	}

	/* OP / ED at the end of the names line: the cover's bottom-right corner. */
	.tag {
		flex: 0 0 auto;
		align-self: flex-end;
		margin-left: auto;
		padding: 0 5px;
		border-radius: 4px;
		background: rgba(255, 255, 255, 0.2);
		color: #fff;
		font-family: var(--font-display);
		font-stretch: 75%;
		font-size: 12px;
		font-weight: 800;
		letter-spacing: 0.04em;
		line-height: 17px;
	}

	.tile[data-tier='2'] .tag,
	.tile[data-tier='3'] .tag {
		padding: 0 7px;
		border-radius: 5px;
		font-size: 15px;
		line-height: 22px;
	}

	@media (max-width: 860px) {
		/* The head's own 8px padding makes up the rest of the band spacing. */
		.band {
			grid-template-columns: 1fr;
			gap: 8px;
			padding: 14px 0 22px;
		}

		/* A bar pinned to the top of the screen while its band scrolls by. */
		.head {
			top: 0;
			z-index: 5;
			display: flex;
			align-items: center;
			gap: 14px;
			padding-block: 8px;
			background: var(--bg);
		}

		.kanji {
			font-size: 48px;
			margin: 0;
		}

		h3 {
			font-size: 22px;
		}

		.tiles {
			--unit: 104px;
			gap: 6px;
		}

		.who {
			padding: 30px 7px 6px;
			background: linear-gradient(transparent, rgba(0, 0, 0, 0.86) 46px);
			font-size: 11px;
		}

		.tile[data-tier='2'] .who,
		.tile[data-tier='3'] .who {
			padding: 48px 10px 9px;
			background: linear-gradient(transparent, rgba(0, 0, 0, 0.8) 50px, rgba(0, 0, 0, 0.9));
			font-size: 12.5px;
		}

		.tag {
			padding: 0 4px;
			font-size: 10px;
			line-height: 14px;
		}

		.tile[data-tier='2'] .tag,
		.tile[data-tier='3'] .tag {
			padding: 0 6px;
			font-size: 12.5px;
			line-height: 18px;
		}
	}
</style>
