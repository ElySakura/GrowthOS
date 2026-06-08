<script lang="ts">
	import BrandMark from '$lib/components/layout/brand-mark.svelte';
	import PageAmbient from '$lib/components/layout/page-ambient.svelte';
	import * as Card from '$lib/components/ui/card';
	import { cn } from '$lib/utils';
	import type { Snippet } from 'svelte';

	/**
	 * 認証画面共通シェル。
	 * カードレイアウトとブランド表示を提供する。
	 */
	let {
		title,
		description,
		children,
		footer,
		class: className
	}: {
		title: string;
		description?: string;
		children: Snippet;
		footer?: Snippet;
		class?: string;
	} = $props();
</script>

<main
	id="main-content"
	class={cn(
		'relative min-h-dvh overflow-hidden bg-background px-6 py-10 text-foreground',
		className
	)}
>
	<PageAmbient />

	<section
		class="relative mx-auto flex min-h-[calc(100dvh-5rem)] w-full max-w-md flex-col justify-center"
	>
		<BrandMark class="mb-8" />

		<Card.Root class="ui-surface shadow-md">
			<Card.Header>
				<Card.Title class="text-2xl font-semibold text-balance">{title}</Card.Title>
				{#if description}
					<Card.Description>{description}</Card.Description>
				{/if}
			</Card.Header>
			<Card.Content>
				{@render children()}
			</Card.Content>
			{#if footer}
				<Card.Footer class="border-t border-border/40 pt-4">
					{@render footer()}
				</Card.Footer>
			{/if}
		</Card.Root>
	</section>
</main>
