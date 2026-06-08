<script lang="ts">
	import DashboardHeader from '$lib/components/dashboard/dashboard-header.svelte';
	import DashboardSectionNav from '$lib/components/dashboard/dashboard-section-nav.svelte';
	import DashboardSidebar from '$lib/components/dashboard/dashboard-sidebar.svelte';
	import * as Sidebar from '$lib/components/ui/sidebar';

	let { data, children } = $props();
	const activeProject = $derived(
		data.projects.find((project) => project.id === data.activeProjectId)
	);
</script>

<svelte:head><title>Dashboard - YYBC GrowthOS Lite</title></svelte:head>

<Sidebar.Provider>
	<DashboardSidebar
		organizationName={data.organization.name}
		projectId={activeProject?.id}
		projectName={activeProject?.name}
		projects={data.projects}
	/>
	<Sidebar.Inset class="bg-background">
		<DashboardHeader
			userEmail={data.user.email}
			projectId={activeProject?.id}
			projectName={activeProject?.name}
			projects={data.projects}
			activeProjectId={data.activeProjectId}
		/>
		{#if activeProject}
			<DashboardSectionNav projectId={activeProject.id} />
		{/if}
		<div class="min-w-0 flex-1">
			<main id="main-content" class="min-w-0">
				{@render children()}
			</main>
		</div>
	</Sidebar.Inset>
</Sidebar.Provider>
