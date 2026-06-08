<script lang="ts">
	import { page } from '$app/state';
	import { resolve } from '$app/paths';
	import BrandMark from '$lib/components/layout/brand-mark.svelte';
	import PageAmbient from '$lib/components/layout/page-ambient.svelte';
	import { Button } from '$lib/components/ui/button';
	import * as Card from '$lib/components/ui/card';
	import { ArrowLeft, Gauge, WarningCircle } from 'phosphor-svelte';

	const title = $derived(
		page.status === 404 ? 'Page not found' : 'Service temporarily unavailable'
	);
	const description = $derived(
		page.status === 404
			? '指定されたページは存在しないか、移動されています。'
			: 'Cloudflare、Turso、Pipelineなどの接続状態を確認してください。'
	);
</script>

<svelte:head>
	<title>{page.status} - YYBC GrowthOS Lite</title>
</svelte:head>

<main
	id="main-content"
	class="relative min-h-dvh overflow-hidden bg-background px-4 py-8 text-foreground"
>
	<PageAmbient />
	<div
		class="relative z-10 mx-auto flex min-h-[calc(100dvh-4rem)] max-w-xl flex-col justify-center"
	>
		<div class="mb-6">
			<BrandMark />
		</div>
		<Card.Root class="ui-surface">
			<Card.Header>
				<div
					class="mb-3 flex size-10 items-center justify-center border border-amber-500/30 bg-amber-500/10 text-amber-600 dark:text-amber-300"
				>
					<WarningCircle size={20} />
				</div>
				<Card.Title>{title}</Card.Title>
				<Card.Description>{description}</Card.Description>
			</Card.Header>
			<Card.Content class="space-y-4">
				<p class="text-sm text-muted-foreground">Status: {page.status}</p>
				<div class="flex flex-wrap gap-2">
					<Button href={resolve('/dashboard')}>
						<Gauge size={14} class="mr-2" />
						Open dashboard
					</Button>
					<Button variant="outline" href={resolve('/')}>
						<ArrowLeft size={14} class="mr-2" />
						Back to home
					</Button>
				</div>
			</Card.Content>
		</Card.Root>
	</div>
</main>
