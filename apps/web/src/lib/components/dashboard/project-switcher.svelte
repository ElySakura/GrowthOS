<script lang="ts">
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { Badge } from '$lib/components/ui/badge';
	import { Button } from '$lib/components/ui/button';
	import * as DropdownMenu from '$lib/components/ui/dropdown-menu';
	import { CaretDown, Check, Globe, Plus } from 'phosphor-svelte';

	type ProjectOption = {
		id: string;
		name: string;
		siteUrl: string;
	};

	let {
		projects,
		activeProjectId
	}: {
		projects: ProjectOption[];
		activeProjectId?: string;
	} = $props();

	const activeProject = $derived(projects.find((project) => project.id === activeProjectId));
	const currentSection = $derived.by(() => {
		const match = page.url.pathname.match(/^\/dashboard\/[^/]+\/([^/]+)/);
		const section = match?.[1] ?? 'summary';
		return ['summary', 'cta', 'forms', 'reports', 'settings'].includes(section)
			? section
			: 'summary';
	});
</script>

<DropdownMenu.Root>
	<DropdownMenu.Trigger>
		{#snippet child({ props })}
			<Button
				variant="outline"
				class="h-10 min-w-0 justify-between gap-2 border-border/50 bg-card/50 px-3"
				{...props}
			>
				<span class="min-w-0 text-left">
					<span class="block truncate text-xs font-medium"
						>{activeProject?.name ?? 'Select project'}</span
					>
					<span class="block truncate text-xs text-muted-foreground"
						>{activeProject?.siteUrl ?? `${projects.length} projects`}</span
					>
				</span>
				<CaretDown size={14} class="shrink-0 text-muted-foreground" />
			</Button>
		{/snippet}
	</DropdownMenu.Trigger>
	<DropdownMenu.Content align="start" class="w-80 border-border/60 bg-popover shadow-sm">
		<DropdownMenu.Label>Projects</DropdownMenu.Label>
		<DropdownMenu.Separator />
		{#each projects as project (project.id)}
			<DropdownMenu.Item>
				{#snippet child({ props })}
					{#if currentSection === 'cta'}
						<a
							href={resolve('/dashboard/[projectId]/cta', { projectId: project.id })}
							{...props}
							class="grid min-w-0 grid-cols-[18px_1fr_auto] items-center gap-2"
						>
							{@render projectRow(project)}
						</a>
					{:else if currentSection === 'forms'}
						<a
							href={resolve('/dashboard/[projectId]/forms', { projectId: project.id })}
							{...props}
							class="grid min-w-0 grid-cols-[18px_1fr_auto] items-center gap-2"
						>
							{@render projectRow(project)}
						</a>
					{:else if currentSection === 'reports'}
						<a
							href={resolve('/dashboard/[projectId]/reports', { projectId: project.id })}
							{...props}
							class="grid min-w-0 grid-cols-[18px_1fr_auto] items-center gap-2"
						>
							{@render projectRow(project)}
						</a>
					{:else if currentSection === 'settings'}
						<a
							href={resolve('/dashboard/[projectId]/settings', { projectId: project.id })}
							{...props}
							class="grid min-w-0 grid-cols-[18px_1fr_auto] items-center gap-2"
						>
							{@render projectRow(project)}
						</a>
					{:else}
						<a
							href={resolve('/dashboard/[projectId]/summary', { projectId: project.id })}
							{...props}
							class="grid min-w-0 grid-cols-[18px_1fr_auto] items-center gap-2"
						>
							{@render projectRow(project)}
						</a>
					{/if}
				{/snippet}
			</DropdownMenu.Item>
		{/each}
		<DropdownMenu.Separator />
		<DropdownMenu.Item>
			{#snippet child({ props })}
				<a href={resolve('/dashboard/projects/new')} {...props}>
					<Plus size={14} />
					New Project
				</a>
			{/snippet}
		</DropdownMenu.Item>
	</DropdownMenu.Content>
</DropdownMenu.Root>

{#snippet projectRow(project: ProjectOption)}
	{#if project.id === activeProjectId}
		<Check size={14} class="text-primary" />
	{:else}
		<Globe size={14} class="text-muted-foreground" />
	{/if}
	<span class="min-w-0">
		<span class="block truncate text-xs font-medium">{project.name}</span>
		<span class="block truncate text-xs text-muted-foreground">{project.siteUrl}</span>
	</span>
	{#if project.id === activeProjectId}
		<Badge variant="outline" class="border-primary/30 bg-primary/10 text-xs text-primary"
			>Current</Badge
		>
	{/if}
{/snippet}
