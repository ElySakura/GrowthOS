<script lang="ts">
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { dashboardSections } from '$lib/dashboard/navigation';
	import BrandMark from '$lib/components/layout/brand-mark.svelte';
	import * as Sidebar from '$lib/components/ui/sidebar';
	import { cn } from '$lib/utils';
	import { Plus, SignOut, ChartLine, Gear, Lightning, ListMagnifyingGlass, Robot } from 'phosphor-svelte';
	import type { Component } from 'svelte';

	const sectionIcons: Record<string, Component<{ size?: number; class?: string }>> = {
		summary: ChartLine,
		cta: Lightning,
		forms: ListMagnifyingGlass,
		reports: Robot,
		settings: Gear
	};

	/**
	 * ダッシュボード左サイドバー。
	 * プロジェクト単位のナビゲーションと組織情報を表示する。
	 */
	let {
		organizationName,
		projectId,
		projectName,
		projects = []
	}: {
		organizationName: string;
		projectId?: string;
		projectName?: string;
		projects?: Array<{ id: string; name: string; siteUrl: string }>;
	} = $props();

	/** @param {string} href - 判定対象のパス */
	function isActive(href: string): boolean {
		return page.url.pathname === href || page.url.pathname.startsWith(`${href}/`);
	}
</script>

<Sidebar.Root variant="sidebar" class="border-r border-border/50 bg-sidebar">
	<Sidebar.Header class="border-b border-border/40 px-4 py-5">
		<BrandMark href={resolve('/dashboard')} class="text-sidebar-foreground" />
		<p class="mt-3 text-xs text-muted-foreground">CV Analytics Workspace</p>
	</Sidebar.Header>

	<Sidebar.Content class="px-2 py-4">
		<Sidebar.Group>
			<Sidebar.GroupLabel>Organization</Sidebar.GroupLabel>
			<Sidebar.GroupContent>
				<div class="rounded-xl border border-border/50 bg-background/40 px-3 py-3">
					<p class="truncate text-sm font-medium text-sidebar-foreground">{organizationName}</p>
					{#if projectName}
						<p class="mt-1 truncate text-xs text-muted-foreground">Active: {projectName}</p>
					{:else if projects.length > 0}
						<p class="mt-1 text-xs text-muted-foreground">ヘッダーからプロジェクトを選択</p>
					{:else}
						<p class="mt-1 text-xs text-muted-foreground">まずプロジェクトを作成</p>
					{/if}
				</div>
			</Sidebar.GroupContent>
		</Sidebar.Group>

		<Sidebar.Group class="mt-4">
			<Sidebar.GroupLabel>Get started</Sidebar.GroupLabel>
			<Sidebar.GroupContent>
				<Sidebar.Menu>
					<Sidebar.MenuItem>
						<Sidebar.MenuButton isActive={isActive(resolve('/dashboard/projects/new'))}>
							{#snippet child({ props })}
								<a href={resolve('/dashboard/projects/new')} {...props}>
									<Plus size={16} />
									<span>New Project</span>
								</a>
							{/snippet}
						</Sidebar.MenuButton>
					</Sidebar.MenuItem>
				</Sidebar.Menu>
			</Sidebar.GroupContent>
		</Sidebar.Group>

		{#if projectId}
			<Sidebar.Group class="mt-4">
				<Sidebar.GroupLabel>Improve conversion</Sidebar.GroupLabel>
				<Sidebar.GroupContent>
					<Sidebar.Menu>
						{#each dashboardSections as section (section.id)}
							{@const href = resolve(section.route, { projectId })}
							{@const Icon = sectionIcons[section.id]}
							<Sidebar.MenuItem>
								<Sidebar.MenuButton isActive={isActive(href)}>
									{#snippet child({ props })}
										<a href={href} {...props} class={cn('items-start gap-2 py-2.5', String(props.class ?? ''))}>
											<Icon size={16} class="mt-0.5 shrink-0" />
											<span class="flex min-w-0 flex-col gap-0.5">
												<span class="font-medium">{section.label}</span>
												<span class="text-xs font-normal leading-snug text-muted-foreground">{section.hint}</span>
											</span>
										</a>
									{/snippet}
								</Sidebar.MenuButton>
							</Sidebar.MenuItem>
						{/each}
					</Sidebar.Menu>
				</Sidebar.GroupContent>
			</Sidebar.Group>
		{/if}
	</Sidebar.Content>

	<Sidebar.Footer class="border-t border-border/40 p-3">
		<form method="POST" action="/auth/sign-out">
			<Sidebar.Menu>
				<Sidebar.MenuItem>
					<Sidebar.MenuButton>
						{#snippet child({ props })}
							<button type="submit" {...props} class={cn('w-full', String(props.class ?? ''))}>
								<SignOut size={16} />
								<span>Sign out</span>
							</button>
						{/snippet}
					</Sidebar.MenuButton>
				</Sidebar.MenuItem>
			</Sidebar.Menu>
		</form>
	</Sidebar.Footer>
</Sidebar.Root>
