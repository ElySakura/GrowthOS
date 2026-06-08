<script lang="ts">
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { getActiveSectionId, getSectionById } from '$lib/dashboard/navigation';
	import { cn } from '$lib/utils';
	import { CaretRight, House } from 'phosphor-svelte';

	/**
	 * ダッシュボード用パンくず。
	 * Workspace → プロジェクト → 現在セクション を表示する。
	 */
	let {
		projectId,
		projectName,
		class: className
	}: {
		projectId?: string;
		projectName?: string;
		class?: string;
	} = $props();

	const sectionId = $derived(getActiveSectionId(page.url.pathname));
	const section = $derived(sectionId ? getSectionById(sectionId) : undefined);
</script>

<nav
	aria-label="Breadcrumb"
	class={cn('flex flex-wrap items-center gap-1.5 text-sm text-muted-foreground', className)}
>
	<a
		href={resolve('/dashboard')}
		class="inline-flex items-center gap-1 transition-colors hover:text-primary"
	>
		<House size={14} />
		<span>Workspace</span>
	</a>

	{#if projectId && projectName}
		<CaretRight size={12} class="shrink-0 opacity-50" />
		<a
			href={resolve('/dashboard/[projectId]/summary', { projectId })}
			class="max-w-[140px] truncate transition-colors hover:text-primary"
		>
			{projectName}
		</a>
	{/if}

	{#if section}
		<CaretRight size={12} class="shrink-0 opacity-50" />
		<span class="truncate font-medium text-foreground">{section.titleJa}</span>
	{/if}
</nav>
