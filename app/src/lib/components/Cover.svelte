<script lang="ts">
	import type { Snippet } from 'svelte';
	import { SLOT_META, sizedThumb, type Slot, type Song } from '$lib/data';
	import { tip } from '$lib/state.svelte';

	interface Props {
		song: Song | null;
		slot: Slot;
		/** Unique key for this cover on the page. */
		uid: string;
		/** DJ this cover belongs to, highlighted in the tooltip. */
		dj?: string;
		/** Use the 640px image. */
		hires?: boolean;
		/** Show the Q1 / ★ corner badge. */
		badge?: boolean;
		/** Extra overlay content drawn on top of the cover. */
		children?: Snippet;
	}

	let { song, slot, uid, dj, hires = false, badge = true, children }: Props = $props();

	let pointerType = 'mouse';

	const dim = $derived(song !== null && tip.songId !== null && tip.songId !== song.id);
	const match = $derived(song !== null && tip.songId === song.id);
	const src = $derived(song ? sizedThumb(song.thumb, hires ? 640 : 300) : null);

	function target(el: HTMLElement) {
		return { key: uid, songId: song!.id, el, dj, slot };
	}

	function onclick(e: MouseEvent) {
		// Touch has no hover: the first tap opens the info card, the second one follows the link.
		if (pointerType === 'touch' && !(tip.pinned && tip.target?.key === uid)) {
			e.preventDefault();
			tip.pin(target(e.currentTarget as HTMLElement));
		}
	}
</script>

{#if song}
	<a
		class={['cover', { dim, match }]}
		style:--c="var(--{slot})"
		href={song.spotifyUrl}
		target="_blank"
		rel="noopener noreferrer"
		aria-label="{SLOT_META[slot].label}: {song.title} – {song.artist} (Spotify에서 열기)"
		onpointerdown={(e) => (pointerType = e.pointerType)}
		onpointerenter={(e) => {
			if (e.pointerType !== 'touch') tip.show(target(e.currentTarget));
		}}
		onpointerleave={(e) => {
			if (e.pointerType !== 'touch') tip.hide(uid);
		}}
		onfocus={(e) => {
			if (pointerType !== 'touch') tip.show(target(e.currentTarget));
		}}
		onblur={() => tip.hide(uid)}
		{onclick}
	>
		{#if src}
			<img {src} alt="" loading="lazy" decoding="async" draggable="false" />
		{:else}
			<span class="placeholder" lang="ja">{song.title}</span>
		{/if}
		{#if badge}
			<span class={['badge', { star: slot === 'year' }]}>{SLOT_META[slot].short}</span>
		{/if}
		{@render children?.()}
	</a>
{:else}
	<span class="cover empty" style:--c="var(--{slot})" aria-label="{SLOT_META[slot].label}: 선정 없음">
		{#if badge}<span class="badge muted">{SLOT_META[slot].short}</span>{/if}
	</span>
{/if}

<style>
	.cover {
		position: relative;
		display: block;
		width: 100%;
		aspect-ratio: 1;
		border-radius: var(--cover-radius, 6px);
		overflow: hidden;
		background: var(--surface-2);
		text-decoration: none;
		transition:
			opacity 0.18s ease,
			filter 0.18s ease,
			transform 0.18s ease,
			box-shadow 0.18s ease;
		-webkit-tap-highlight-color: transparent;
	}

	.cover img {
		width: 100%;
		height: 100%;
		object-fit: cover;
		user-select: none;
	}

	a.cover:hover {
		transform: translateY(-2px);
	}

	.cover.dim {
		opacity: 0.2;
		filter: grayscale(1);
	}

	.cover.match {
		z-index: 2;
		transform: scale(1.05);
		box-shadow:
			0 0 0 2px var(--bg),
			0 0 0 5px var(--accent),
			var(--shadow-pop);
	}

	.cover.match:hover {
		transform: scale(1.05) translateY(-2px);
	}

	.placeholder {
		position: absolute;
		inset: 0;
		display: flex;
		align-items: flex-end;
		padding: 8%;
		font-size: 11px;
		font-weight: 700;
		line-height: 1.2;
		color: var(--ink-2);
		border-top: 4px solid var(--c);
		overflow: hidden;
	}

	.empty {
		background: transparent;
		border: 1.5px dashed var(--line);
	}

	.badge {
		position: absolute;
		left: 5px;
		bottom: 5px;
		padding: 1px 5px 0;
		border-radius: 4px;
		font-family: var(--font-display);
		font-stretch: 75%;
		font-size: 11px;
		font-weight: 800;
		line-height: 15px;
		color: #fff;
		background: color-mix(in srgb, var(--c) 82%, #000);
		box-shadow: 0 1px 4px rgba(0, 0, 0, 0.3);
		pointer-events: none;
		transition: opacity 0.15s ease;
	}

	.cover.match .badge {
		opacity: 0;
	}

	.badge.star {
		font-size: 11px;
		padding-inline: 5px;
	}

	.badge.muted {
		background: transparent;
		color: var(--ink-3);
		box-shadow: none;
	}

	@media (max-width: 719px) {
		.badge {
			left: 3px;
			bottom: 3px;
			padding: 0 3px;
			font-size: 8px;
			line-height: 12px;
			border-radius: 3px;
		}
		.badge.star {
			font-size: 9px;
		}
	}
</style>
