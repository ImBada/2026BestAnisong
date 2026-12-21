<script lang="ts">
	import { site } from '$lib/site';
	import { songs } from '$lib/data';

	// Every cover, in a random order per visit. The wall shows as many as fit;
	// the rest fall into clipped rows.
	const covers = [...songs.values()]
		.filter((s) => s.thumb)
		.map((s) => ({ s, r: Math.random() }))
		.sort((a, b) => a.r - b.r)
		.map(({ s }) => s);

	// The widest wall (16 × 6) has more cells than there may be covers, so the
	// list repeats until it fills them instead of leaving holes.
	const CELLS = 16 * 6;
	const wall = covers.length
		? Array.from({ length: Math.max(CELLS, covers.length) }, (_, i) => covers[i % covers.length])
		: [];
</script>

<header class="hero">
	<div class={['wall', { 'has-playlist': !!site.playlistId }]}>
		<h1 class="title">
			<span class="visually-hidden">{site.year} 아로아로 BEST 애니송</span>
			<span class="yr" aria-hidden="true">{site.year}</span>
			<!-- Lockup after the event poster. Glyphs are subset in app.html (text=). -->
			<span class="lockup" aria-hidden="true">
				<span class="row">
					<span class="word">AROARO</span>
					<span class="rule"></span>
					<span class="date">12/31</span>
				</span>
				<span class="word lg">BEST ANISONG</span>
			</span>
		</h1>

		{#if site.playlistId}
			<div class="playlist">
				<iframe
					src="https://open.spotify.com/embed/playlist/{site.playlistId}?utm_source=generator"
					allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
					loading="lazy"
					title="{site.title} 전체 플레이리스트"
				></iframe>
			</div>
		{/if}

		{#each wall as s, i (i)}
			<a
				class="tile"
				href={s.spotifyUrl}
				target="_blank"
				rel="noopener noreferrer"
				tabindex="-1"
				aria-hidden="true"
			>
				<img src={s.thumb} alt="" decoding="async" draggable="false" />
			</a>
		{/each}
	</div>
</header>

<style>
	.hero {
		container-type: inline-size;
	}

	.wall {
		--cols: 12;
		--rows: 6;
		--cell: calc(100cqw / var(--cols));
		display: grid;
		grid-template-columns: repeat(var(--cols), 1fr);
		grid-template-rows: repeat(var(--rows), var(--cell));
		grid-auto-rows: var(--cell);
		grid-auto-flow: dense;
		height: calc(var(--rows) * var(--cell));
		overflow: hidden;
		background: var(--surface-2);
	}

	.title {
		grid-column: 2 / span 6;
		grid-row: 2 / span 3;
		z-index: 1;
		position: relative;
		overflow: hidden;
		margin: 0;
		background: var(--invert-bg);
		color: var(--invert-ink);
		font-weight: 400;
		line-height: 1;
		/* Type is laid out in a 6u × 3u box, fit and centred in the tile
		   (tiles run from 5:3 to 7:3). */
		container-type: size;
		--u: min(100cqw / 6, 100cqh / 3);
		--ox: calc((100cqw - var(--u) * 6) / 2);
		--oy: calc((100cqh - var(--u) * 3) / 2);
	}

	/* Outlined year, its glyphs inset 0.23u left and right (flush with the
	   lockup) and centred vertically. The offsets are fitted to Anton's "2026"
	   (measured from renders); retune them if the year font changes. */
	.yr {
		position: absolute;
		left: calc(var(--ox) + var(--u) * 0.149);
		top: calc(var(--oy) + var(--u) * 0.345);
		font-family: 'Anton', var(--font-display);
		font-weight: 400;
		font-size: calc(var(--u) * 2.861);
		white-space: nowrap;
		color: transparent;
		-webkit-text-stroke: max(1px, calc(var(--u) * 0.014)) var(--invert-ink);
		user-select: none;
	}

	.lockup {
		position: absolute;
		left: calc(var(--ox) + var(--u) * 0.23);
		right: calc(var(--ox) + var(--u) * 0.23);
		bottom: calc(var(--oy) + var(--u) * 0.2);
		display: flex;
		flex-direction: column;
		gap: calc(var(--u) * 0.07);
		font-family: 'Unbounded', var(--font-display);
		font-weight: 600;
		white-space: nowrap;
		/* Knock the year's outline out around the lettering. */
		--halo: calc(var(--u) * 0.05);
	}

	.row {
		display: flex;
		align-items: center;
		gap: calc(var(--u) * 0.13);
	}

	.word {
		font-size: calc(var(--u) * 0.467);
		-webkit-text-stroke: calc(var(--halo) * 2) var(--invert-bg);
		paint-order: stroke fill;
	}

	.lg {
		font-size: calc(var(--u) * 0.59);
	}

	.rule {
		flex: 1;
		height: calc(var(--u) * 0.05);
		background: var(--accent);
		box-shadow: 0 0 0 var(--halo) var(--invert-bg);
	}

	.date {
		padding: calc(var(--u) * 0.025) calc(var(--u) * 0.05) calc(var(--u) * 0.01);
		border: max(1px, calc(var(--u) * 0.016)) solid var(--accent);
		font-size: calc(var(--u) * 0.167);
		font-weight: 700;
		color: var(--accent);
		background: var(--invert-bg);
		box-shadow: 0 0 0 var(--halo) var(--invert-bg);
	}

	.playlist {
		grid-column: 10 / span 3;
		grid-row: 2 / span 4;
		z-index: 1;
		padding: calc(var(--cell) * 0.08);
		background: var(--invert-bg);
	}

	iframe {
		display: block;
		width: 100%;
		height: 100%;
		border: 0;
		border-radius: 12px;
	}

	.tile {
		display: block;
		overflow: hidden;
		background: var(--surface-2);
	}

	.tile img {
		width: 100%;
		height: 100%;
		object-fit: cover;
		user-select: none;
		transition:
			transform 0.3s ease,
			filter 0.3s ease;
	}

	.tile:hover img {
		transform: scale(1.08);
	}

	@media (min-width: 1600px) {
		.wall {
			--cols: 16;
		}
		.title {
			grid-column: 2 / span 7;
		}
		.playlist {
			grid-column: 13 / span 3;
		}
	}

	@media (max-width: 999px) {
		.wall {
			--cols: 8;
			--rows: 7;
		}
		.title {
			grid-column: 1 / span 5;
		}
		.playlist {
			grid-column: 6 / span 3;
			grid-row: 3 / span 4;
		}
	}

	@media (max-width: 639px) {
		.wall {
			--cols: 4;
			--rows: 5;
		}
		.wall.has-playlist {
			--rows: 9;
		}
		.title {
			grid-column: 1 / span 4;
			grid-row: 2 / span 2;
		}
		.playlist {
			grid-column: 1 / span 4;
			grid-row: 5 / span 4;
		}
	}

	/* Spotify's embed falls back to its 152px compact player whenever the frame
	   is under 352px tall, leaving the rest blank. Four rows make a 3.84-cell
	   frame, which is too short below a ~92px cell (a wall narrower than about
	   1100 / 734 / 367px at 12 / 8 / 4 columns). There the playlist takes a
	   fifth row, and the wall one more so a row of covers still runs under it. */
	@media (min-width: 1000px) and (max-width: 1599px) {
		@container (width < 1110px) {
			.wall {
				--rows: 7;
			}
			.playlist {
				grid-row: 2 / span 5;
			}
		}
	}

	@media (min-width: 640px) and (max-width: 999px) {
		@container (width < 740px) {
			.wall {
				--rows: 8;
			}
			.playlist {
				grid-row: 3 / span 5;
			}
		}
	}

	@media (max-width: 639px) {
		@container (width < 370px) {
			.wall.has-playlist {
				--rows: 10;
			}
			.playlist {
				grid-row: 5 / span 5;
			}
		}
	}
</style>
