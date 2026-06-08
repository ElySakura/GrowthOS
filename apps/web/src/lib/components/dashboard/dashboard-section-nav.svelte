<script lang="ts">
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { dashboardSections, getActiveSectionId } from '$lib/dashboard/navigation';
	import { cn } from '$lib/utils';

	/**
	 * プロジェクト内セクションの横並びナビ。
	 * サイドバーと役割が重複するため、下線スタイルで控えめに表示する。
	 */
	let {
		projectId
	}: {
		projectId: string;
	} = $props();

	const activeSectionId = $derived(getActiveSectionId(page.url.pathname));
</script>

<nav aria-label="Dashboard sections" class="border-b border-border/50 bg-background px-4 md:px-6">
	<div
		class="flex [scrollbar-width:none] gap-1 overflow-x-auto [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
	>
		{#each dashboardSections as section (section.id)}
			{@const href = resolve(section.route, { projectId })}
			{@const isActive = activeSectionId === section.id}
			<a
				{href}
				aria-current={isActive ? 'page' : undefined}
				class={cn(
					'inline-flex shrink-0 items-center border-b-2 px-3 py-2.5 text-sm font-medium transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none',
					isActive
						? 'border-primary text-foreground'
						: 'border-transparent text-muted-foreground hover:border-border hover:text-foreground'
				)}
			>
				{section.label}
				<span class="ml-1.5 hidden text-muted-foreground md:inline">· {section.titleJa}</span>
			</a>
		{/each}
	</div>
</nav>
