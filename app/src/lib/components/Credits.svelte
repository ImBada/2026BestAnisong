<script lang="ts">
	import { base } from '$app/paths';
	import { site } from '$lib/site';
	import { order } from '$lib/state.svelte';

	const names = [...site.event.lineup].sort((a, b) => order.lineup[a] - order.lineup[b]);
	const posterHref = site.event.posterLink ?? `${base}/${site.poster}`;
</script>

<footer class="credits">
	<div class="wrap inner">
		<div class="event">
			{#if site.poster}
				<a class="poster" href={posterHref} target="_blank" rel="noopener noreferrer">
					<img src="{base}/{site.poster}" alt="{site.event.name} 포스터" loading="lazy" />
				</a>
			{/if}

			<div class="text">
				<h2>{site.event.name} ✧</h2>
				<p class="when">{site.event.date}</p>
				<p class="where">{site.event.venue}<span class="addr">{site.event.address}</span></p>
				<p class="names">
					<!-- Each bullet sticks to the name before it, so lines only break after one. -->
					{#each names as n, i (n)}<span class="name">{n}{#if i < names.length - 1}<span class="sep" aria-hidden="true">{' •'}</span>{/if}</span>{' '}{/each}
				</p>
				<p class="hashtags">
					{#each site.event.hashtags as tag (tag)}
						<a href="https://x.com/hashtag/{encodeURIComponent(tag)}" target="_blank" rel="noopener noreferrer">#{tag}</a>
					{/each}
				</p>
			</div>
		</div>

		<nav class="archive" aria-label="지난 아카이브">
			{#each site.archives as a (a.label)}
				<a href={a.url} target="_blank" rel="noopener noreferrer">{a.label} 아카이브</a>
			{/each}
		</nav>

		<p class="copyright">{site.copyright}</p>
	</div>
</footer>

<style>
	.credits {
		margin-top: clamp(56px, 8vw, 96px);
		background: var(--invert-bg);
		color: var(--invert-ink);
	}

	.inner {
		padding-top: clamp(40px, 6vw, 64px);
		padding-bottom: 32px;
	}

	.event {
		display: flex;
		gap: clamp(20px, 4vw, 40px);
		align-items: flex-start;
	}

	.poster {
		flex: 0 0 auto;
		width: clamp(120px, 16vw, 180px);
		border-radius: 10px;
		overflow: hidden;
		transition: transform 0.2s ease;
	}

	.poster:hover {
		transform: rotate(-2deg) scale(1.02);
	}

	h2 {
		margin-top: 0;
		font-size: clamp(22px, 3vw, 32px);
		font-weight: 800;
		letter-spacing: -0.03em;
		line-height: 1.2;
	}

	.when,
	.where {
		margin-top: 6px;
		font-size: 15px;
		color: var(--invert-ink-2);
	}

	.where {
		margin-top: 2px;
	}

	.addr {
		margin-left: 0.6em;
		font-size: 13px;
	}

	.names {
		margin-top: 20px;
		max-width: 46em;
		font-size: 15px;
		font-weight: 600;
		line-height: 1.8;
	}

	.name {
		white-space: nowrap;
	}

	.sep {
		color: var(--accent);
	}

	.hashtags {
		display: flex;
		flex-wrap: wrap;
		gap: 2px 12px;
		margin-top: 14px;
		font-size: 14px;
	}

	.hashtags a {
		color: var(--invert-ink-2);
		text-decoration: none;
	}

	.hashtags a:hover {
		color: var(--accent);
	}

	.archive {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 10px;
		margin-top: 40px;
		padding-top: 20px;
		border-top: 1px solid var(--invert-line);
	}

	.archive a {
		padding: 6px 14px;
		border: 1px solid var(--invert-line);
		border-radius: 999px;
		font-size: 14px;
		font-weight: 600;
		text-decoration: none;
		transition:
			background 0.15s ease,
			color 0.15s ease;
	}

	.archive a:hover {
		background: var(--invert-ink);
		color: var(--invert-bg);
	}

	.copyright {
		margin-top: 28px;
		font-size: 12px;
		color: var(--invert-ink-2);
	}

	@media (max-width: 560px) {
		.event {
			flex-direction: column;
		}
	}
</style>
