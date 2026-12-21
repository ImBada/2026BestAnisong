<script lang="ts">
	import { onMount } from 'svelte';
	import { fade, fly } from 'svelte/transition';
	import { cubicOut } from 'svelte/easing';
	import { replaceState } from '$app/navigation';
	import { site } from '$lib/site';
	import { sizedThumb } from '$lib/data';
	import { buildSlides, slideImages } from '$lib/present';
	import { tip } from '$lib/state.svelte';
	import TitleMark from '$lib/components/TitleMark.svelte';
	import QrCode from '$lib/components/QrCode.svelte';
	import SongTip from '$lib/components/SongTip.svelte';
	import QuarterSlide from '$lib/components/present/QuarterSlide.svelte';

	const slides = buildSlides();
	const last = slides.length - 1;
	const clamp = (i: number) => Math.min(Math.max(i, 0), last);

	/** #12 in the URL is slide 12 (1-based), so a reload keeps the place. */
	const fromHash = () => {
		const n = parseInt(location.hash.slice(1));
		return Number.isNaN(n) ? 0 : clamp(n - 1);
	};

	let index = $state(fromHash());
	const slide = $derived(slides[index]);
	const motion = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 1;

	function go(i: number) {
		const next = clamp(i);
		if (next === index) return;
		tip.clear();
		index = next;
		replaceState(`#${next + 1}`, {});
	}

	function onKey(e: KeyboardEvent) {
		if (e.metaKey || e.ctrlKey || e.altKey) return;
		switch (e.key) {
			case 'ArrowRight':
			case 'ArrowDown':
			case 'PageDown':
			case ' ':
			case 'Enter':
				go(index + 1);
				break;
			case 'ArrowLeft':
			case 'ArrowUp':
			case 'PageUp':
			case 'Backspace':
				go(index - 1);
				break;
			case 'Home':
				go(0);
				break;
			case 'End':
				go(last);
				break;
			case 'f':
			case 'F':
				if (document.fullscreenElement) document.exitFullscreen();
				else document.documentElement.requestFullscreen?.();
				break;
			default:
				return;
		}
		e.preventDefault();
	}

	/** Click or tap: the left third goes back, anywhere else goes forward. */
	function onClick(e: MouseEvent) {
		if (e.button !== 0) return;
		go(e.clientX < innerWidth / 3 ? index - 1 : index + 1);
	}

	// The stage is designed at 1920 × 1080 and scaled to fit the screen.
	let scale = $state(1);
	const fit = () => (scale = Math.min(innerWidth / 1920, innerHeight / 1080));

	// Hide the cursor while it rests.
	let idle = $state(false);
	let idleTimer: ReturnType<typeof setTimeout>;
	function wake() {
		idle = false;
		clearTimeout(idleTimer);
		idleTimer = setTimeout(() => (idle = true), 2000);
	}

	onMount(() => {
		fit();
		wake();
		return () => clearTimeout(idleTimer);
	});

	// Warm the cache for the next two slides' covers.
	$effect(() => {
		for (const s of slides.slice(index + 1, index + 3)) {
			for (const url of slideImages(s)) new Image().src = sizedThumb(url, 640)!;
		}
	});

	const rise = (delay = 0) => ({ y: 30, duration: 650 * motion, delay: delay * motion, easing: cubicOut });
</script>

<svelte:head>
	<title>발표 · {site.title}</title>
	<meta name="robots" content="noindex" />
</svelte:head>

<svelte:window
	onkeydown={onKey}
	onclick={onClick}
	onresize={fit}
	onpointermove={wake}
	onhashchange={() => {
		tip.clear();
		index = fromHash();
	}}
/>

<div class={['deck', { idle }]}>
	<div class="stage" style:transform="translate(-50%, -50%) scale({scale})">
		{#key index}
			<div class="slide" in:fade|global={{ duration: 260 * motion }}>
				{#if slide.kind === 'title' || slide.kind === 'end'}
					<div class={['mark', slide.kind]} in:fade|global={{ duration: 800 * motion }}>
						<TitleMark />
					</div>
					{#if slide.kind === 'end'}
						<div class="qr" in:fly|global={rise(300)}>
							<QrCode value={site.url} label="{site.title}: {site.url}" />
						</div>
					{/if}
				{:else if slide.kind === 'quarter'}
					<QuarterSlide slot={slide.slot} entries={slide.entries} {motion} />
				{/if}
			</div>
		{/key}
	</div>

	<!-- Outside the scaled stage, so it places itself in screen pixels; sized to the stage instead. -->
	<div class="tips">
		<SongTip scale={scale * 1.6} />
	</div>
</div>

<style>
	/* Always dark, whatever the system scheme: it is meant for a projector. */
	.deck {
		--bg: #111112;
		--surface-2: #242427;
		--ink: #f1eee6;
		--ink-2: rgba(241, 238, 230, 0.64);
		--line: rgba(241, 238, 230, 0.18);
		--accent: #ff5b3d;
		--invert-bg: #111112;
		--invert-ink: #f1eee6;
		--q1: #79a2ff;
		--q2: #ff7fbd;
		--q3: #45d197;
		--q4: #ffa64d;
		--movie: #b693ff;
		--year: var(--accent);

		position: fixed;
		inset: 0;
		overflow: hidden;
		background: #000;
		color: var(--ink);
		user-select: none;
		color-scheme: dark;
	}

	.deck.idle {
		cursor: none;
	}

	.stage {
		position: absolute;
		left: 50%;
		top: 50%;
		width: 1920px;
		height: 1080px;
		overflow: hidden;
		background: var(--bg);
		transform-origin: center;
	}

	.slide {
		position: absolute;
		inset: 0;
	}

	/* The site's black card; the stage's own --invert-bg matches the slide for the title mark. */
	.tips {
		display: contents;
		--invert-bg: #000000;
	}

	.mark {
		position: absolute;
		left: 50%;
		top: 50%;
		width: 1560px;
		height: 780px;
		transform: translate(-50%, -50%);
	}

	/* Last slide: the title mark on the left, a QR code to the site on the right (1040 + 120 + 440 = 1600 wide). */
	.mark.end {
		left: 160px;
		width: 1040px;
		height: 520px;
		transform: translateY(-50%);
	}

	.qr {
		position: absolute;
		right: 160px;
		top: calc(50% - 220px);
		width: 440px;
		height: 440px;
		border-radius: 20px;
		overflow: hidden;
	}
</style>
