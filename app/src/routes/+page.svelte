<script lang="ts">
	import { onMount } from 'svelte';
	import { replaceState } from '$app/navigation';
	import Hero from '$lib/components/Hero.svelte';
	import LineupView from '$lib/components/LineupView.svelte';
	import QuarterView from '$lib/components/QuarterView.svelte';
	import SongTip from '$lib/components/SongTip.svelte';
	import Credits from '$lib/components/Credits.svelte';
	import { tip } from '$lib/state.svelte';

	type View = 'dj' | 'quarter';
	const VIEWS: { key: View; label: string }[] = [
		{ key: 'quarter', label: '분기' },
		{ key: 'dj', label: 'DJ' }
	];

	let view = $state<View>('quarter');
	let section: HTMLElement;

	onMount(() => {
		if (location.hash === '#dj') view = 'dj';
	});

	function setView(v: View) {
		if (v === view) return;
		view = v;
		tip.clear();
		replaceState(v === 'dj' ? '#dj' : location.pathname, {});
		const top = section.getBoundingClientRect().top;
		if (top < 0) section.scrollIntoView({ block: 'start' });
	}
</script>

<Hero />

<section class="picks" bind:this={section} aria-label="선정곡">
	<div class="toolbar">
		<div class="wrap bar">
			<div class="seg" role="group" aria-label="보기 방식">
				{#each VIEWS as v (v.key)}
					<button type="button" aria-pressed={view === v.key} onclick={() => setView(v.key)}>{v.label}</button>
				{/each}
			</div>
		</div>
	</div>

	<div class="wrap body">
		{#if view === 'dj'}
			<LineupView />
		{:else}
			<QuarterView />
		{/if}
	</div>
</section>

<Credits />
<SongTip />

<style>
	.toolbar {
		border-bottom: 1px solid var(--line);
	}

	.bar {
		display: flex;
		align-items: center;
		justify-content: flex-end;
		gap: 16px;
		padding-top: 10px;
		padding-bottom: 10px;
	}

	.seg {
		display: inline-flex;
		padding: 3px;
		border-radius: 999px;
		background: var(--surface-2);
	}

	.seg button {
		border: 0;
		background: transparent;
		padding: 7px 16px;
		border-radius: 999px;
		font-size: 14px;
		font-weight: 700;
		color: var(--ink-2);
		cursor: pointer;
		transition:
			background 0.15s ease,
			color 0.15s ease;
	}

	.seg button[aria-pressed='true'] {
		background: var(--ink);
		color: var(--bg);
	}

	.body {
		padding-top: 28px;
	}
</style>
