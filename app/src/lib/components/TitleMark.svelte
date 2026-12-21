<script lang="ts">
	import { site } from '$lib/site';
</script>

<!--
	The 2026 title graphic: outlined year behind a lockup after the event poster.
	Fills its positioned parent and lays itself out in a 6u × 3u box, fit and
	centred, so it works in any roughly 2:1 area. Colours come from the
	--invert-* tokens (it sits on an inverted surface).
	Glyphs are subset in app.html (text=); update it if this text changes.
-->
<span class="mark" aria-hidden="true">
	<span class="yr">{site.year}</span>
	<span class="lockup">
		<span class="row">
			<span class="word">AROARO</span>
			<span class="rule"></span>
			<span class="date">12/31</span>
		</span>
		<span class="word lg">BEST ANISONG</span>
	</span>
</span>

<style>
	.mark {
		position: absolute;
		inset: 0;
		display: block;
		font-weight: 400;
		line-height: 1;
		color: var(--invert-ink);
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
</style>
