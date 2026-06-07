<script lang="ts">
	import './layout.css';
	import favicon from '$lib/assets/favicon.svg';
	import SkipLink from '$lib/components/layout/skip-link.svelte';

	let { children } = $props();
</script>

<svelte:head><link rel="icon" href={favicon} /></svelte:head>
<SkipLink />
<div class="dark min-h-dvh bg-background text-foreground antialiased">
	{@render children()}
</div>
