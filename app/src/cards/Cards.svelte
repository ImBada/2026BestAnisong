<script lang="ts">
	import { djs } from '$lib/data';
	import Card from './Card.svelte';
</script>

{#each djs as dj (dj.name)}
	<Card {dj} />
{/each}
