<script lang="ts">
	import BrandMark from '$lib/components/layout/brand-mark.svelte';
	import LocaleSwitcher from '$lib/components/layout/locale-switcher.svelte';
	import PageAmbient from '$lib/components/layout/page-ambient.svelte';
	import MetricCard from '$lib/components/dashboard/metric-card.svelte';
	import { setupSteps } from '$lib/dashboard/navigation';
	import * as m from '$lib/paraglide/messages';
	import { Badge } from '$lib/components/ui/badge';
	import { Button } from '$lib/components/ui/button';
	import * as Card from '$lib/components/ui/card';
	import { ArrowRight, ChartLine, CursorClick, Robot, Target } from 'phosphor-svelte';
</script>

<svelte:head><title>{m.home_meta_title()}</title></svelte:head>

<main id="main-content" class="relative min-h-dvh overflow-hidden bg-background text-foreground">
	<PageAmbient />

	<section
		class="relative mx-auto grid min-h-dvh max-w-6xl content-center gap-10 px-6 py-12 lg:grid-cols-[1.1fr_0.9fr] lg:items-center"
	>
		<div>
			<div class="mb-6 flex flex-wrap items-center justify-between gap-4">
				<BrandMark />
				<LocaleSwitcher />
			</div>
			<Badge variant="outline" class="border-primary/30 bg-primary/10 text-primary"
				>{m.home_badge()}</Badge
			>
			<h1 class="mt-4 max-w-3xl text-4xl leading-tight font-semibold text-balance md:text-6xl">
				{m.home_hero_title()}
			</h1>
			<p class="mt-6 max-w-2xl text-lg leading-8 text-pretty text-muted-foreground">
				{m.home_hero_description()}
			</p>
			<div class="mt-8 flex flex-wrap gap-3">
				<Button variant="premium" size="lg" class="px-5 py-3" href="/auth/sign-up">
					{m.home_primary_cta()}
					<ArrowRight size={16} class="ml-2" />
				</Button>
				<Button variant="outline" class="px-5 py-3" href="/auth/sign-in">
					{m.home_secondary_cta()}
				</Button>
			</div>
		</div>

		<Card.Root class="ui-surface shadow-md">
			<Card.Header>
				<Card.Title>{m.home_preview_title()}</Card.Title>
				<Card.Description class="text-pretty">{m.home_preview_description()}</Card.Description>
			</Card.Header>
			<Card.Content class="space-y-4">
				<div class="grid grid-cols-1 gap-3 sm:grid-cols-3">
					<MetricCard label="PV" value="12.4k" class="shadow-none hover:shadow-none" />
					<MetricCard label="CTA" value="836" class="shadow-none hover:shadow-none" />
					<MetricCard label="CVR" value="0.75%" class="shadow-none hover:shadow-none" />
				</div>
				<div class="rounded-xl border border-border/50 bg-background/40 p-4">
					<div class="flex items-center gap-2 text-sm text-muted-foreground">
						<Robot size={16} class="text-primary" />
						<span>{m.home_ai_report_label()}</span>
					</div>
					<p class="mt-3 leading-7 text-pretty text-foreground/90">
						{m.home_ai_report_text()}
					</p>
				</div>
				<div class="grid grid-cols-2 gap-3 text-xs text-muted-foreground">
					<div
						class="flex items-center gap-2 rounded-lg border border-border/50 bg-background/30 px-3 py-2"
					>
						<ChartLine size={14} class="text-primary" />
						<span>Analytics</span>
					</div>
					<div
						class="flex items-center gap-2 rounded-lg border border-border/50 bg-background/30 px-3 py-2"
					>
						<CursorClick size={14} class="text-primary" />
						<span>CTA</span>
					</div>
					<div
						class="flex items-center gap-2 rounded-lg border border-border/50 bg-background/30 px-3 py-2"
					>
						<Target size={14} class="text-primary" />
						<span>Forms</span>
					</div>
					<div
						class="flex items-center gap-2 rounded-lg border border-border/50 bg-background/30 px-3 py-2"
					>
						<Robot size={14} class="text-primary" />
						<span>AI Reports</span>
					</div>
				</div>
			</Card.Content>
		</Card.Root>
	</section>

	<section class="relative border-t border-border/50 bg-muted/10 px-6 py-16">
		<div class="mx-auto max-w-6xl">
			<h2 class="text-2xl font-semibold text-balance">{m.home_steps_title()}</h2>
			<p class="mt-3 max-w-2xl text-pretty text-muted-foreground">
				{m.home_steps_description()}
			</p>
			<ol class="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
				{#each setupSteps as step, index (step.id)}
					<li class="ui-surface p-5">
						<span
							class="flex size-8 items-center justify-center rounded-lg border border-primary/30 bg-primary/10 text-sm font-semibold text-primary tabular-nums"
						>
							{index + 1}
						</span>
						<p class="mt-4 font-medium text-foreground">{step.title}</p>
						<p class="mt-2 text-sm text-pretty text-muted-foreground">{step.description}</p>
					</li>
				{/each}
			</ol>
			<div class="mt-8">
				<Button variant="premium" href="/auth/sign-up">
					{m.home_dashboard_cta()}
					<ArrowRight size={16} class="ml-2" />
				</Button>
			</div>
		</div>
	</section>
</main>
