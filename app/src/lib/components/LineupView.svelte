<script lang="ts">
	import { djs, songs, type Slot } from '$lib/data';
	import { order, tip } from '$lib/state.svelte';
	import Cover from './Cover.svelte';

	/** The small covers around the year pick. */
	const SMALL: Slot[] = ['q1', 'q2', 'q3', 'q4', 'movie'];

	const ordered = $derived([...djs].sort((a, b) => order.dj[a.name] - order.dj[b.name]));
	const song = (id: number | null) => (id === null ? null : (songs.get(id) ?? null));
</script>

<ul class="lineup" aria-label="DJ/VJ별 선정곡">
	{#each ordered as dj (dj.name)}
		{const year = $derived(song(dj.picks.year))}
		{const active = $derived(tip.target?.dj === dj.name)}
		<li class={['card', { active }]}>
			<header>
				<h3>{dj.name}</h3>
			</header>

			<div class="collage">
				<div class="year">
					<Cover song={year} slot="year" uid="{dj.name}:year" dj={dj.name} hires />
				</div>
				{#each SMALL as slot (slot)}
					<Cover song={song(dj.picks[slot])} {slot} uid="{dj.name}:{slot}" dj={dj.name} />
				{/each}
			</div>

			{#if year}
				<p class="caption">
					<span class="star" aria-hidden="true">★</span>
					<span class="title" lang="ja">{year.title}</span>
					<span class="work">{year.work}</span>
				</p>
			{/if}
		</li>
	{/each}
</ul>

<style>
	.lineup {
		list-style: none;
		margin: 0;
		padding: 0;
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
		gap: 12px;
	}

	@media (min-width: 720px) {
		.lineup {
			grid-template-columns: repeat(auto-fill, minmax(268px, 1fr));
			gap: 40px 28px;
		}
	}

	.card {
		position: relative;
		display: flex;
		flex-direction: column;
		gap: 10px;
		min-width: 0;
	}

	.card.active h3 {
		color: var(--accent);
	}

	header {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		gap: 8px;
		min-width: 0;
	}

	h3 {
		font-family: var(--font-display);
		font-stretch: 75%;
		font-weight: 800;
		font-size: clamp(20px, 2.6vw, 28px);
		line-height: 1;
		transition: color 0.15s ease;
		letter-spacing: -0.01em;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}

	/* 3 × 3: the year pick takes the top-left 2×2, the other five wrap round it (Q1 Q2 down the right, Q3 Q4 영화 along the foot). */
	.collage {
		display: grid;
		grid-template-columns: repeat(3, 1fr);
		grid-template-rows: repeat(3, auto);
		gap: 5px;
	}

	.year {
		grid-column: span 2;
		grid-row: span 2;
		--cover-radius: 8px;
	}

	.caption {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		column-gap: 6px;
		min-width: 0;
		font-size: 13px;
		line-height: 1.35;
	}

	.star {
		color: var(--accent);
		font-size: 12px;
	}

	.title {
		flex: 1 1 0;
		min-width: 0;
		font-weight: 700;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}

	.work {
		flex-basis: 100%;
		padding-left: 18px;
		color: var(--ink-3);
		font-size: 12px;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}

	@media (max-width: 719px) {
		.lineup {
			gap: 28px 14px;
		}
		.card {
			gap: 8px;
		}
		.collage {
			gap: 3px;
		}
		.caption {
			font-size: 12px;
		}
		.work {
			font-size: 11px;
			padding-left: 0;
		}
		.star {
			display: none;
		}
	}
</style>
