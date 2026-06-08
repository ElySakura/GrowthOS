<script lang="ts">
	import { resolve } from '$app/paths';
	import DashboardBreadcrumb from '$lib/components/dashboard/dashboard-breadcrumb.svelte';
	import ProjectSwitcher from '$lib/components/dashboard/project-switcher.svelte';
	import * as Avatar from '$lib/components/ui/avatar';
	import { Button } from '$lib/components/ui/button';
	import * as DropdownMenu from '$lib/components/ui/dropdown-menu';
	import { Separator } from '$lib/components/ui/separator';
	import * as Sidebar from '$lib/components/ui/sidebar';
	import { Gear, Plus, SignOut } from 'phosphor-svelte';

	/**
	 * ダッシュボード上部ヘッダー。
	 * プロジェクト切替・パンくず・ユーザー操作を表示する。
	 */
	let {
		userEmail,
		projectId,
		projectName,
		projects = [],
		activeProjectId
	}: {
		userEmail: string;
		projectId?: string;
		projectName?: string;
		projects?: Array<{ id: string; name: string; siteUrl: string }>;
		activeProjectId?: string;
	} = $props();

	const userInitial = $derived(userEmail.slice(0, 1).toUpperCase());
</script>

<header class="sticky top-0 z-20 border-b border-border/50 bg-background">
	<div class="flex h-16 shrink-0 items-center gap-3 px-4 md:px-6">
		<Sidebar.Trigger class="border border-border/50 bg-card" aria-label="Toggle sidebar" />

		<Separator orientation="vertical" class="hidden h-6 md:block" />

		<div class="min-w-0 flex-1">
			{#if projects.length > 0}
				<p class="mb-1 text-xs text-muted-foreground">プロジェクト</p>
				<ProjectSwitcher {projects} {activeProjectId} />
			{:else}
				<p class="text-xs text-muted-foreground">Workspace</p>
				<p class="truncate text-sm font-medium text-foreground">
					最初のプロジェクトを作成してください
				</p>
			{/if}
		</div>

		<div class="flex items-center gap-2">
			{#if projects.length === 0}
				<Button variant="premium" size="sm" href={resolve('/dashboard/projects/new')}>
					<Plus size={14} class="mr-1.5" />
					新規作成
				</Button>
			{/if}

			<DropdownMenu.Root>
				<DropdownMenu.Trigger>
					{#snippet child({ props })}
						<Button
							variant="ghost"
							class="h-11 gap-2 border border-border/40 bg-card px-2"
							{...props}
						>
							<Avatar.Root class="size-7 border border-border/50">
								<Avatar.Fallback class="bg-primary/15 text-xs text-primary"
									>{userInitial}</Avatar.Fallback
								>
							</Avatar.Root>
							<span class="hidden max-w-[160px] truncate text-xs text-muted-foreground md:inline"
								>{userEmail}</span
							>
						</Button>
					{/snippet}
				</DropdownMenu.Trigger>
				<DropdownMenu.Content align="end" class="w-56 border-border/60 bg-popover">
					<DropdownMenu.Label>Account</DropdownMenu.Label>
					<DropdownMenu.Separator />
					{#if projectId}
						<DropdownMenu.Item>
							{#snippet child({ props })}
								<a href={resolve('/dashboard/[projectId]/settings', { projectId })} {...props}>
									<Gear size={14} />
									Settings
								</a>
							{/snippet}
						</DropdownMenu.Item>
					{/if}
					<DropdownMenu.Item>
						{#snippet child({ props })}
							<a href={resolve('/dashboard/projects/new')} {...props}>
								<Plus size={14} />
								New Project
							</a>
						{/snippet}
					</DropdownMenu.Item>
					<DropdownMenu.Separator />
					<DropdownMenu.Item variant="destructive">
						{#snippet child({ props })}
							<form method="POST" action="/auth/sign-out" class="w-full">
								<button type="submit" {...props} class="flex w-full items-center gap-2">
									<SignOut size={14} />
									Sign out
								</button>
							</form>
						{/snippet}
					</DropdownMenu.Item>
				</DropdownMenu.Content>
			</DropdownMenu.Root>
		</div>
	</div>

	<div class="border-t border-border/40 bg-muted/10 px-4 py-2 md:px-6">
		<DashboardBreadcrumb {projectId} {projectName} />
	</div>
</header>
