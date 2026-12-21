<script lang="ts">
	import { SLOTS, SLOT_META, entriesForSlot, type Slot } from '$lib/data';
	import { order } from '$lib/state.svelte';
	import Cover from './Cover.svelte';

	const bands = $derived(
		SLOTS.map((slot) => {
			const entries = entriesForSlot(slot).sort(
				(a, b) => order.song[a.song.id] - order.song[b.song.id]
			);
			return { slot, entries };
		})
	);

	/** Tiles grow with the number of DJs who chose the same song. */
	const tier = (n: number) => (n >= 3 ? 3 : n);
	const meta = (slot: Slot) => SLOT_META[slot];
</script>

<div class="bands">
	{#each bands as { slot, entries } (slot)}
		<section class={['band', { year: slot === 'year' }]} style:--c="var(--{slot})" aria-labelledby="band-{slot}">
			<header class="head">
				<span class="kanji" lang="ja" aria-hidden="true">{meta(slot).kanji}</span>
				<h3 id="band-{slot}">{meta(slot).label}</h3>
			</header>

			<ul class="tiles">
				{#each entries as { song, djs } (song.id)}
					<li class="tile" data-tier={tier(djs.length)}>
						<Cover {song} {slot} uid="{slot}:{song.id}" hires={djs.length > 1} badge={false}>
							<span class="who">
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

	.band.year {
		margin-top: 12px;
		padding: 28px;
		border-top: 0;
		background: var(--invert-bg);
		color: var(--invert-ink);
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
		gap: 8px;
		--unit: 86px;
	}

	.tile {
		min-width: 0;
		aspect-ratio: 1;
	}

	.tile[data-tier='2'] {
		grid-column: span 2;
		grid-row: span 2;
		--cover-radius: 8px;
	}

	.tile[data-tier='3'] {
		grid-column: span 3;
		grid-row: span 3;
		--cover-radius: 10px;
	}

	/* Work on top, who picked it underneath, over a fade at the foot of the cover. */
	.who {
		position: absolute;
		inset: auto 0 0 0;
		display: flex;
		flex-direction: column;
		gap: 1px;
		padding: 26px 6px 5px;
		/* A fixed-length fade, so long text that makes the box taller stays on the dark part. */
		background: linear-gradient(transparent, rgba(0, 0, 0, 0.86) 40px);
		color: #fff;
		font-size: 10.5px;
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
		padding: 44px 10px 9px;
		background: linear-gradient(transparent, rgba(0, 0, 0, 0.86) 66px);
		font-size: 13.5px;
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
		padding: 0 4px;
		border-radius: 3px;
		background: rgba(255, 255, 255, 0.2);
		color: #fff;
		font-family: var(--font-display);
		font-stretch: 75%;
		font-size: 10px;
		font-weight: 800;
		letter-spacing: 0.04em;
		line-height: 14px;
	}

	.tile[data-tier='2'] .tag,
	.tile[data-tier='3'] .tag {
		padding: 0 6px;
		border-radius: 4px;
		font-size: 12.5px;
		line-height: 18px;
	}

	@media (max-width: 860px) {
		/* The head's own 8px padding makes up the rest of the band spacing. */
		.band {
			grid-template-columns: 1fr;
			gap: 8px;
			padding: 14px 0 22px;
		}

		.band.year {
			padding: 10px 18px 18px;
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

		.year .head {
			margin-inline: -18px;
			padding-inline: 18px;
			background: var(--invert-bg);
		}

		.kanji {
			font-size: 48px;
			margin: 0;
		}

		h3 {
			font-size: 22px;
		}

		.tiles {
			--unit: 64px;
			gap: 6px;
		}

		.tag {
			padding: 0 3px;
			font-size: 9px;
			line-height: 12px;
		}
	}
</style>
