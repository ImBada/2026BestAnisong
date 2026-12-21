<script lang="ts">
	import { tick } from 'svelte';
	import { SLOTS, SLOT_META, picksFor, songs } from '$lib/data';
	import { tip } from '$lib/state.svelte';

	let el: HTMLElement | undefined = $state();
	let x = $state(0);
	let y = $state(0);
	let ready = $state(false);

	const song = $derived(tip.songId !== null ? (songs.get(tip.songId) ?? null) : null);
	const groups = $derived(
		song
			? SLOTS.map((slot) => ({
					slot,
					djs: picksFor(song.id)
						.filter((p) => p.slot === slot)
						.map((p) => p.dj)
				})).filter((g) => g.djs.length > 0)
			: []
	);

	function place() {
		const t = tip.target;
		if (!t || !el) return;
		const r = t.el.getBoundingClientRect();
		const w = el.offsetWidth;
		const h = el.offsetHeight;
		const vw = document.documentElement.clientWidth;
		const vh = window.innerHeight;
		const m = 12;
		const fitsAbove = r.top - h - 12 >= m;
		const fitsBelow = r.bottom + h + 12 <= vh - m;
		if (fitsAbove || !fitsBelow) {
			y = fitsAbove ? r.top - h - 12 : Math.max(m, vh - h - m);
		} else {
			y = r.bottom + 12;
		}
		x = Math.min(Math.max(r.left + r.width / 2 - w / 2, m), vw - w - m);
		ready = true;
	}

	$effect(() => {
		const t = tip.target;
		ready = false;
		if (!t) return;
		tick().then(place);
		window.addEventListener('scroll', place, { passive: true, capture: true });
		window.addEventListener('resize', place);
		return () => {
			window.removeEventListener('scroll', place, { capture: true });
			window.removeEventListener('resize', place);
		};
	});

	// A pinned (tapped) card closes on a tap anywhere else, or on Escape.
	$effect(() => {
		if (!tip.target) return;
		const onDown = (e: PointerEvent) => {
			if (!tip.pinned) return;
			const n = e.target as Node;
			if (el?.contains(n) || tip.target?.el.contains(n)) return;
			tip.clear();
		};
		const onKey = (e: KeyboardEvent) => {
			if (e.key === 'Escape') tip.clear();
		};
		document.addEventListener('pointerdown', onDown, true);
		document.addEventListener('keydown', onKey);
		return () => {
			document.removeEventListener('pointerdown', onDown, true);
			document.removeEventListener('keydown', onKey);
		};
	});
</script>

{#if song && tip.target}
	{const current = $derived(tip.target)}
	<div
		class={['tip', { pinned: tip.pinned, ready }]}
		bind:this={el}
		style:left="{x}px"
		style:top="{y}px"
		aria-hidden={!tip.pinned}
	>
		<div class="tags">
			<span class="slot" style:--c="var(--{current.slot})">
				{current.slot === 'year' ? '★ 올해의 애니송' : SLOT_META[current.slot].label}
			</span>
			{#if song.info}<span class="info">{song.info}</span>{/if}
		</div>

		<p class="title" lang="ja">{song.title}</p>
		<p class="artist">
			<span lang="ja">{song.artist}</span>
			{#if song.artistKo}<span class="sub">{song.artistKo}</span>{/if}
		</p>

		<div class="work">
			<p>{song.work}</p>
			{#if song.workJa && song.workJa !== song.work}<p class="sub" lang="ja">{song.workJa}</p>{/if}
		</div>

		{#if song.credits.length}
			<dl class="credits">
				{#each song.credits as c (c.role)}
					<dt>{c.role}</dt>
					<dd lang="ja">{c.names}</dd>
				{/each}
			</dl>
		{/if}

		<div class="picks">
			{#each groups as g (g.slot)}
				<div class={['pick', { here: g.slot === current.slot }]}>
					<span class="pick-slot" style:--c="var(--{g.slot})">{SLOT_META[g.slot].short}</span>
					<span class="pick-djs">
						{#each g.djs as d, i (d)}<span class={{ me: d === current.dj && g.slot === current.slot }}>{d}</span>{#if i < g.djs.length - 1}<span class="sep">{', '}</span>{/if}{/each}
					</span>
				</div>
			{/each}
		</div>

		{#if tip.pinned}
			<a class="go" href={song.spotifyUrl} target="_blank" rel="noopener noreferrer">Spotify ↗</a>
		{/if}
	</div>
{/if}

<style>
	.tip {
		position: fixed;
		z-index: 50;
		width: min(310px, calc(100vw - 24px));
		padding: 14px 16px 12px;
		border-radius: 12px;
		background: var(--invert-bg);
		color: var(--invert-ink);
		box-shadow: var(--shadow-pop);
		pointer-events: none;
		opacity: 0;
		transform: translateY(4px);
		transition:
			opacity 0.12s ease,
			transform 0.12s ease;
	}

	.tip.ready {
		opacity: 1;
		transform: none;
	}

	.tip.pinned {
		pointer-events: auto;
	}

	.tags {
		display: flex;
		flex-wrap: wrap;
		gap: 6px;
		margin-bottom: 8px;
	}

	.slot,
	.info {
		font-size: 11px;
		font-weight: 700;
		line-height: 18px;
		padding: 0 6px;
		border-radius: 4px;
	}

	.slot {
		background: color-mix(in srgb, var(--c) 80%, #000);
		color: #fff;
	}

	.info {
		border: 1px solid var(--invert-line);
		color: var(--invert-ink-2);
		line-height: 16px;
	}

	.title {
		font-size: 17px;
		font-weight: 800;
		line-height: 1.3;
		letter-spacing: -0.01em;
	}

	.artist {
		margin-top: 2px;
		font-size: 13px;
		font-weight: 600;
	}

	.sub {
		display: block;
		font-size: 12px;
		font-weight: 400;
		color: var(--invert-ink-2);
	}

	.artist .sub {
		display: inline;
		margin-left: 6px;
	}

	.work {
		margin-top: 10px;
		padding-top: 10px;
		border-top: 1px solid var(--invert-line);
		font-size: 13px;
		font-weight: 600;
		line-height: 1.4;
	}

	.credits {
		display: grid;
		grid-template-columns: auto 1fr;
		gap: 2px 10px;
		margin: 10px 0 0;
		font-size: 11.5px;
		line-height: 1.45;
	}

	dt {
		color: var(--invert-ink-2);
		white-space: nowrap;
	}

	dd {
		margin: 0;
	}

	.picks {
		margin-top: 10px;
		padding-top: 10px;
		border-top: 1px solid var(--invert-line);
		display: flex;
		flex-direction: column;
		gap: 4px;
	}

	.pick {
		display: grid;
		grid-template-columns: 34px 1fr;
		gap: 8px;
		align-items: baseline;
		font-size: 12.5px;
		color: var(--invert-ink-2);
	}

	.pick.here {
		color: var(--invert-ink);
	}

	.pick-slot {
		display: inline-flex;
		align-items: center;
		gap: 4px;
		font-size: 11px;
		font-weight: 700;
	}

	.pick-slot::before {
		content: '';
		width: 6px;
		height: 6px;
		border-radius: 2px;
		background: var(--c);
	}

	.me {
		font-weight: 800;
		box-shadow: inset 0 -0.4em 0 color-mix(in srgb, var(--accent) 55%, transparent);
	}

	.go {
		display: block;
		margin-top: 12px;
		padding: 10px 12px;
		border-radius: 8px;
		background: #1ed760;
		color: #0b0b0b;
		font-weight: 800;
		font-size: 14px;
		text-align: center;
		text-decoration: none;
	}
</style>
