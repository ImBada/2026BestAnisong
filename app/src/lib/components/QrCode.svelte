<script lang="ts">
	import qrcode from 'qrcode-generator';

	/** `value` as an SVG QR code: black modules on white, with the standard 4-module quiet zone. */
	let { value, label }: { value: string; label?: string } = $props();

	const QUIET = 4;

	const code = $derived.by(() => {
		const qr = qrcode(0, 'M');
		qr.addData(value);
		qr.make();
		const n = qr.getModuleCount();
		let d = '';
		for (let r = 0; r < n; r++) {
			for (let c = 0; c < n; c++) {
				if (qr.isDark(r, c)) d += `M${c + QUIET} ${r + QUIET}h1v1h-1z`;
			}
		}
		return { size: n + QUIET * 2, d };
	});
</script>

<svg
	class="qr"
	viewBox="0 0 {code.size} {code.size}"
	role="img"
	aria-label={label ?? value}
	shape-rendering="crispEdges"
>
	<rect width={code.size} height={code.size} fill="#fff" />
	<path d={code.d} fill="#000" />
</svg>

<style>
	.qr {
		display: block;
		width: 100%;
		height: 100%;
	}
</style>
