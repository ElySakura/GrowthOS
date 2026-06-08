<script lang="ts">
	import { Button } from '$lib/components/ui/button';
	import { Check, Copy } from 'phosphor-svelte';

	let {
		value,
		label = 'Copy',
		copiedLabel = 'Copied',
		size = 'sm',
		variant = 'outline',
		class: className
	}: {
		value: string;
		label?: string;
		copiedLabel?: string;
		size?: 'xs' | 'sm' | 'default';
		variant?: 'outline' | 'ghost' | 'secondary';
		class?: string;
	} = $props();

	let copied = $state(false);
	let resetTimer: ReturnType<typeof setTimeout> | null = null;

	async function copyValue() {
		await navigator.clipboard.writeText(value);
		copied = true;
		if (resetTimer) clearTimeout(resetTimer);
		resetTimer = setTimeout(() => {
			copied = false;
			resetTimer = null;
		}, 1600);
	}
</script>

<Button
	{variant}
	{size}
	class={className}
	type="button"
	onclick={copyValue}
	aria-label={copied ? copiedLabel : label}
>
	{#if copied}
		<Check size={14} class="mr-1.5 text-green-500" />
		{copiedLabel}
	{:else}
		<Copy size={14} class="mr-1.5" />
		{label}
	{/if}
</Button>
