<script lang="ts">
	import { Button } from '$lib/components/ui/button';
	import * as Card from '$lib/components/ui/card';
	import { resolve } from '$app/paths';
	import { Globe, PaperPlaneTilt, WarningCircle } from 'phosphor-svelte';

	type Diagnostics = {
		tagInstalled: boolean;
		lastEventAt: string | null;
		originMismatchCount: number;
		invalidKeyCount: number;
		rejectedPayloadCount: number;
		pipelineStatus: string;
	};

	let {
		projectId,
		diagnostics,
		range,
		totalEvents
	}: {
		projectId: string;
		diagnostics?: Diagnostics;
		range: string;
		totalEvents: number;
	} = $props();

	const reason = $derived.by(() => {
		if (!diagnostics) return null;
		if (!diagnostics.tagInstalled)
			return 'タグがまだ受信されていません。scriptまたはGTMの設置状況を確認してください。';
		if (totalEvents > 0 && diagnostics.pipelineStatus === 'delivered') return null;
		if (diagnostics.originMismatchCount > 0)
			return 'allowed domain不一致の拒否があります。Project Settingsで許可ドメインを確認してください。';
		if (diagnostics.invalidKeyCount > 0)
			return 'invalid keyの拒否があります。現在のTracking Keyで設置されているか確認してください。';
		if (diagnostics.rejectedPayloadCount > 0)
			return 'payload拒否があります。GTMのカスタムイベントで個人情報や入力値を渡していないか確認してください。';
		if (diagnostics.pipelineStatus === 'failed')
			return 'Pipeline送信に失敗したイベントがあります。Diagnosticsで直近の状態を確認してください。';
		if (totalEvents === 0)
			return `${range}の期間内データがありません。期間を広げるか、test eventを送信してください。`;
		return null;
	});
</script>

{#if reason}
	<Card.Root class="border-amber-500/30 bg-amber-500/10">
		<Card.Content class="flex flex-col gap-4 p-4 md:flex-row md:items-center md:justify-between">
			<div class="flex gap-3">
				<WarningCircle size={20} class="mt-0.5 shrink-0 text-amber-600 dark:text-amber-300" />
				<div>
					<p class="font-medium">データ反映を確認してください</p>
					<p class="mt-1 text-sm text-muted-foreground">{reason}</p>
				</div>
			</div>
			<div class="flex shrink-0 flex-wrap gap-2">
				<Button
					variant="outline"
					href={resolve('/dashboard/[projectId]/settings', { projectId }) + '?tab=diagnostics'}
				>
					<PaperPlaneTilt size={14} class="mr-2" />
					Diagnostics
				</Button>
				<Button variant="outline" href={resolve('/dashboard/[projectId]/settings', { projectId })}>
					<Globe size={14} class="mr-2" />
					Allowed domains
				</Button>
			</div>
		</Card.Content>
	</Card.Root>
{/if}
