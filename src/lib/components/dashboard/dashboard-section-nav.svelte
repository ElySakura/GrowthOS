<script lang="ts">
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { dashboardSections, getActiveSectionId } from '$lib/dashboard/navigation';
	import { cn } from '$lib/utils';

	/**
	 * プロジェクト内セクションの横並びナビ。
	 * 現在位置を明示し、主要画面への導線を短くする。
	 */
	let {
		projectId
	}: {
		projectId: string;
	} = $props();

	const activeSectionId = $derived(getActiveSectionId(page.url.pathname));
</script>

<nav aria-label="Dashboard sections" class="border-b border-border/50 bg-card px-4 py-2 md:px-6">
	<div class="flex gap-2 overflow-x-auto pb-0.5 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
		{#each dashboardSections as section (section.id)}
			{@const href = resolve(section.route, { projectId })}
			{@const isActive = activeSectionId === section.id}
			<a
				{href}
				aria-current={isActive ? 'page' : undefined}
				class={cn(
					'ui-nav-link min-w-fit justify-start px-4',
					isActive
						? 'border border-primary/30 bg-primary/10 text-primary'
						: 'text-muted-foreground hover:bg-muted/30 hover:text-foreground'
				)}
			>
				<span class="font-medium">{section.label}</span>
				<span class="ml-2 hidden text-muted-foreground md:inline">· {section.titleJa}</span>
			</a>
		{/each}
	</div>
</nav>
