<script lang="ts">
	import CopyButton from '$lib/components/dashboard/copy-button.svelte';
	import PageHeader from '$lib/components/dashboard/page-header.svelte';
	import PendingForm from '$lib/components/dashboard/pending-form.svelte';
	import * as Alert from '$lib/components/ui/alert';
	import { Button } from '$lib/components/ui/button';
	import { Badge } from '$lib/components/ui/badge';
	import * as Card from '$lib/components/ui/card';
	import { Input } from '$lib/components/ui/input';
	import { Label } from '$lib/components/ui/label';
	import { Separator } from '$lib/components/ui/separator';
	import * as Tabs from '$lib/components/ui/tabs';
	import { Textarea } from '$lib/components/ui/textarea';
	import { formatLocalDateTime } from '$lib/utils/datetime';
	import {
		Bell,
		CheckCircle,
		ClockCounterClockwise,
		Code,
		Gear,
		Globe,
		PaperPlaneTilt,
		Pulse,
		SignOut,
		Tag,
		User,
		WarningCircle
	} from 'phosphor-svelte';

	let { data, form } = $props();
	const conversionRule = $derived(data.rules.find((rule) => rule.type === 'url'));
	const diagnostics = $derived(data.diagnostics);
	const activeKey = $derived(data.project.activeKey);
	const installSnippet = $derived(
		`<script async src="${data.trackerUrl}" data-yybc-key="trk_live_xxxxx"></` + 'script>'
	);
	const gtmConversionSnippet = [
		'<script>',
		"  window.yybc && window.yybc.track('conversion', {",
		"    conversionId: 'thank_you'",
		'  });',
		'</' + 'script>'
	].join('\n');
	const formatDate = formatLocalDateTime;
	const statusTone = (status: string) =>
		status === 'delivered' ||
		status === 'accepted' ||
		status === 'test_sent' ||
		status === 'pipeline_delivered'
			? 'border-green-500/30 bg-green-500/10 text-green-700 dark:text-green-300'
			: status === 'failed' || status.includes('rejected') || status === 'pipeline_failed'
				? 'border-red-500/30 bg-red-500/10 text-red-700 dark:text-red-300'
				: 'border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300';
</script>

<div class="mx-auto w-full max-w-7xl space-y-8 px-4 py-8 md:px-8">
	<PageHeader
		eyebrow={data.project.name}
		title="Account Settings & Profile"
		description="プロジェクト設定、トラッキングキー、プロフィール情報を管理します。"
	/>

	<Tabs.Root value={data.activeTab} class="space-y-6">
		<Tabs.List class="grid w-full max-w-3xl grid-cols-4 border border-border/50 bg-card shadow-sm">
			<Tabs.Trigger value="project">
				<Gear size={14} class="mr-2" />
				Project
			</Tabs.Trigger>
			<Tabs.Trigger value="diagnostics">
				<Pulse size={14} class="mr-2" />
				Diagnostics
			</Tabs.Trigger>
			<Tabs.Trigger value="account">
				<User size={14} class="mr-2" />
				Account
			</Tabs.Trigger>
			<Tabs.Trigger value="notifications">
				<Bell size={14} class="mr-2" />
				Notifications
			</Tabs.Trigger>
		</Tabs.List>

		<Tabs.Content value="project">
			<div class="grid gap-6 xl:grid-cols-[1fr_420px]">
				<Card.Root class="ui-surface">
					<Card.Header>
						<Card.Title>Project Configuration</Card.Title>
						<Card.Description>サイト情報とコンバージョン定義を更新します。</Card.Description>
					</Card.Header>
					<Card.Content>
						<PendingForm class="space-y-4" action="?/update">
							{#snippet children(pending)}
								{#if form?.updated}
									<Alert.Root class="border-green-500/30 bg-green-500/10">
										<Alert.Title>Settings updated</Alert.Title>
										<Alert.Description>プロジェクト設定を保存しました。</Alert.Description>
									</Alert.Root>
								{/if}
								<div class="space-y-2">
									<Label for="name">Site name</Label>
									<Input
										id="name"
										name="name"
										value={data.project.name}
										required
										disabled={pending}
									/>
								</div>
								<div class="space-y-2">
									<Label for="siteUrl">Site URL</Label>
									<Input
										id="siteUrl"
										name="siteUrl"
										value={data.project.siteUrl}
										type="url"
										required
										disabled={pending}
									/>
								</div>
								<div class="space-y-2">
									<Label for="allowedDomains">Allowed domains</Label>
									<Textarea
										id="allowedDomains"
										name="allowedDomains"
										class="min-h-28"
										value={data.project.allowedDomains.join('\n')}
										disabled={pending}
									/>
								</div>
								<div class="space-y-2">
									<Label for="conversionPath">Conversion path</Label>
									<Input
										id="conversionPath"
										name="conversionPath"
										value={conversionRule?.value || '/thanks'}
										disabled={pending}
									/>
								</div>
								<Button variant="premium" type="submit" disabled={pending}>
									{pending ? 'Saving...' : 'Save settings'}
								</Button>
							{/snippet}
						</PendingForm>
					</Card.Content>
				</Card.Root>

				<Card.Root class="ui-surface">
					<Card.Header>
						<Card.Title>Tracking Key</Card.Title>
						<Card.Description>DBにはkey hashのみを保存します。</Card.Description>
					</Card.Header>
					<Card.Content>
						<p class="text-sm text-muted-foreground">
							Current prefix: {activeKey?.keyPrefix ?? 'none'}
						</p>
						{#if form?.revoked}
							<Alert.Root class="mt-5 border-green-500/30 bg-green-500/10">
								<Alert.Title>Key revoked</Alert.Title>
								<Alert.Description>選択したTracking Keyを無効化しました。</Alert.Description>
							</Alert.Root>
						{/if}
						<PendingForm class="mt-5" action="?/regenerate">
							{#snippet children(pending)}
								<Button variant="outline" type="submit" disabled={pending}
									>{pending ? 'Regenerating...' : 'Regenerate key'}</Button
								>
							{/snippet}
						</PendingForm>
						{#if activeKey}
							<PendingForm class="mt-3" action="?/revokeKey">
								{#snippet children(pending)}
									<input type="hidden" name="keyId" value={activeKey.id} />
									<Button variant="outline" type="submit" disabled={pending}>
										{pending ? 'Revoking...' : 'Revoke active key'}
									</Button>
								{/snippet}
							</PendingForm>
						{/if}
						{#if form?.regenerated}
							<Alert.Root class="mt-5 border-primary/30 bg-primary/10">
								<Alert.Title>Key regenerated</Alert.Title>
								<Alert.Description
									>新しいタグを設置してください。この値は再表示されません。</Alert.Description
								>
							</Alert.Root>
							<div class="mt-3 space-y-2">
								<div class="flex justify-end">
									<CopyButton value={form.tag} label="Copy new tag" />
								</div>
								<pre
									class="overflow-auto rounded-xl border border-border/50 bg-background/50 p-3 text-xs text-primary">{form.tag}</pre>
							</div>
						{/if}
					</Card.Content>
				</Card.Root>
			</div>
		</Tabs.Content>

		<Tabs.Content value="diagnostics" class="space-y-6">
			{#if form?.testEventSent}
				<Alert.Root
					class={form.pipelineDelivered
						? 'border-green-500/30 bg-green-500/10'
						: 'border-amber-500/30 bg-amber-500/10'}
				>
					<Alert.Title>Test event sent</Alert.Title>
					<Alert.Description>{form.message}</Alert.Description>
				</Alert.Root>
			{/if}

			<div class="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
				<Card.Root class="ui-surface">
					<Card.Header class="flex flex-row items-center justify-between">
						<Card.Title>Tag Status</Card.Title>
						{#if diagnostics.tagInstalled}
							<CheckCircle size={18} class="text-green-500" />
						{:else}
							<WarningCircle size={18} class="text-amber-500" />
						{/if}
					</Card.Header>
					<Card.Content>
						<p class="text-2xl font-semibold">
							{diagnostics.tagInstalled ? 'Installed' : 'Waiting'}
						</p>
						<p class="mt-2 text-sm text-muted-foreground">
							Active key: {diagnostics.activeKeyPrefix ?? 'none'}
						</p>
						<p class="mt-1 text-sm text-muted-foreground">
							Last current-key event: {formatDate(diagnostics.lastEventAt)}
						</p>
						{#if diagnostics.hasStaleKeyActivity}
							<Alert.Root class="mt-4 border-amber-500/30 bg-amber-500/10">
								<Alert.Title>Old key activity detected</Alert.Title>
								<Alert.Description>
									最後に受信したイベントは {diagnostics.lastAcceptedKeyPrefix} 由来です。現在のactive
									keyに置き換えてください。
								</Alert.Description>
							</Alert.Root>
						{/if}
					</Card.Content>
				</Card.Root>

				<Card.Root class="ui-surface">
					<Card.Header>
						<Card.Title>Rejected Events</Card.Title>
					</Card.Header>
					<Card.Content class="grid grid-cols-3 gap-3 text-center">
						<div>
							<p class="text-2xl font-semibold">{diagnostics.invalidKeyCount}</p>
							<p class="text-xs text-muted-foreground">invalid key</p>
						</div>
						<div>
							<p class="text-2xl font-semibold">{diagnostics.originMismatchCount}</p>
							<p class="text-xs text-muted-foreground">domain</p>
						</div>
						<div>
							<p class="text-2xl font-semibold">{diagnostics.rejectedPayloadCount}</p>
							<p class="text-xs text-muted-foreground">payload</p>
						</div>
					</Card.Content>
				</Card.Root>

				<Card.Root class="ui-surface">
					<Card.Header class="flex flex-row items-center justify-between">
						<Card.Title>Pipeline</Card.Title>
						<Badge variant="outline" class={statusTone(diagnostics.pipelineStatus)}
							>{diagnostics.pipelineStatus}</Badge
						>
					</Card.Header>
					<Card.Content>
						<PendingForm action="?/testEvent">
							{#snippet children(pending)}
								<Button type="submit" variant="outline" disabled={pending}>
									<PaperPlaneTilt size={14} class={pending ? 'mr-2 animate-pulse' : 'mr-2'} />
									{pending ? 'Sending...' : 'Send test event'}
								</Button>
							{/snippet}
						</PendingForm>
					</Card.Content>
				</Card.Root>
			</div>

			<Card.Root class="ui-surface">
				<Card.Header>
					<Card.Title>Install guide</Card.Title>
					<Card.Description
						>既存タグは再表示できないため、必要な場合はTracking
						Keyを再発行してから設置してください。</Card.Description
					>
				</Card.Header>
				<Card.Content class="grid gap-4 xl:grid-cols-3">
					<div class="rounded-lg border border-border/70 bg-background/40 p-3">
						<p class="flex items-center gap-2 text-sm font-medium">
							<Code size={15} class="text-primary" />
							直接scriptで設置
						</p>
						<p class="mt-2 text-sm text-muted-foreground">
							発行されたscriptタグを`&lt;/head&gt;`直前、または`&lt;/body&gt;`直前に貼り付けます。
						</p>
						<div class="mt-3 flex justify-end">
							<CopyButton value={installSnippet} label="Copy template" />
						</div>
						<pre
							class="mt-2 overflow-auto border border-border bg-background p-3 text-xs text-foreground">{installSnippet}</pre>
					</div>
					<div class="rounded-lg border border-border/70 bg-background/40 p-3">
						<p class="flex items-center gap-2 text-sm font-medium">
							<Tag size={15} class="text-primary" />
							Google Tag Manager
						</p>
						<ol class="mt-2 list-decimal space-y-1 pl-5 text-sm text-muted-foreground">
							<li>TagsからNewを選びます。</li>
							<li>Custom HTMLに発行タグを貼り付けます。</li>
							<li>TriggeringはAll Pagesを選びます。</li>
							<li>Previewで発火を確認してSubmitします。</li>
						</ol>
						<div class="mt-3 border-t border-border/70 pt-3">
							<p class="text-sm font-medium">CVタグ例</p>
							<div class="mt-2 flex justify-end">
								<CopyButton value={gtmConversionSnippet} label="Copy CV tag" />
							</div>
							<pre
								class="mt-2 overflow-auto border border-border bg-background p-3 text-xs text-foreground">{gtmConversionSnippet}</pre>
						</div>
					</div>
					<div class="rounded-lg border border-border/70 bg-background/40 p-3">
						<p class="flex items-center gap-2 text-sm font-medium">
							<Globe size={15} class="text-primary" />
							WordPress
						</p>
						<p class="mt-2 text-sm text-muted-foreground">
							テーマのheader、またはHeader
							scriptsを管理できるプラグインで全ページ共通headへ貼り付けます。
						</p>
						<p class="mt-3 text-xs text-muted-foreground">
							フォーム入力値、メールアドレス、電話番号、氏名、ページ本文、cookie、localStorage、sessionStorageは渡さないでください。
						</p>
					</div>
				</Card.Content>
			</Card.Root>

			<Card.Root class="ui-surface">
				<Card.Header>
					<Card.Title>Recent Diagnostics</Card.Title>
				</Card.Header>
				<Card.Content class="space-y-3">
					{#if diagnostics.recent.length === 0}
						<p class="text-sm text-muted-foreground">No diagnostics recorded.</p>
					{:else}
						{#each diagnostics.recent as item (item.id)}
							<div
								class="grid gap-3 rounded-lg border border-border/50 bg-background/40 p-3 text-sm md:grid-cols-[180px_1fr_120px]"
							>
								<div class="space-y-1">
									<Badge variant="outline" class={statusTone(item.status)}>{item.status}</Badge>
									<p class="text-xs text-muted-foreground">{formatDate(item.createdAt)}</p>
								</div>
								<div>
									<p class="font-medium">{item.reason}</p>
									<p class="mt-1 text-xs text-muted-foreground">
										{item.pageOrigin ?? 'origin unavailable'}
									</p>
								</div>
								<p class="text-right text-muted-foreground">{item.eventCount} events</p>
							</div>
						{/each}
					{/if}
				</Card.Content>
			</Card.Root>
		</Tabs.Content>

		<Tabs.Content value="account">
			<div class="grid gap-6 xl:grid-cols-[minmax(0,1fr)_420px]">
				<Card.Root class="ui-surface">
					<Card.Header>
						<Card.Title>Profile</Card.Title>
						<Card.Description>メール認証済みアカウントだけがDashboardへ入れます。</Card.Description>
					</Card.Header>
					<Card.Content class="space-y-4">
						{#if form?.sessionRevoked}
							<Alert.Root class="border-green-500/30 bg-green-500/10">
								<Alert.Title>Session revoked</Alert.Title>
								<Alert.Description>選択したセッションを無効化しました。</Alert.Description>
							</Alert.Root>
						{/if}
						<div class="space-y-2">
							<Label>Email</Label>
							<Input value={data.user.email} readonly />
						</div>
						<div class="space-y-2">
							<Label>Email verification</Label>
							<Badge
								variant="outline"
								class={data.user.emailVerified
									? 'border-green-500/30 bg-green-500/10 text-green-700 dark:text-green-300'
									: statusTone('rejected_payload')}
							>
								{data.user.emailVerified ? 'verified' : 'pending'}
							</Badge>
						</div>
						<div class="space-y-2">
							<Label>Organization</Label>
							<Input value={data.organization.name} readonly />
						</div>
						<Separator />
						<div class="flex flex-wrap gap-2">
							<Button variant="outline" href="/auth/forgot-password">Reset password</Button>
							<form method="POST" action="/auth/sign-out">
								<Button variant="outline" type="submit">
									<SignOut size={14} class="mr-2" />
									Sign out
								</Button>
							</form>
						</div>
					</Card.Content>
				</Card.Root>

				<Card.Root class="ui-surface">
					<Card.Header>
						<Card.Title>Active Sessions</Card.Title>
						<Card.Description>不要なセッションを無効化できます。</Card.Description>
					</Card.Header>
					<Card.Content class="space-y-3">
						{#each data.sessions as item (item.id)}
							<div class="space-y-3 rounded-lg border border-border/50 bg-background/40 p-3">
								<div>
									<p class="font-mono text-xs break-all">{item.id}</p>
									<p class="mt-1 text-xs text-muted-foreground">
										Expires: {formatDate(item.expiresAt)}
									</p>
								</div>
								<form method="POST" action="?/revokeSession">
									<input type="hidden" name="sessionId" value={item.id} />
									<Button variant="outline" size="sm" type="submit">Revoke</Button>
								</form>
							</div>
						{:else}
							<p class="text-sm text-muted-foreground">No active sessions found.</p>
						{/each}
					</Card.Content>
				</Card.Root>

				<Card.Root class="ui-surface xl:col-span-2">
					<Card.Header>
						<Card.Title class="flex items-center gap-2">
							<ClockCounterClockwise size={18} class="text-primary" />
							Audit Log
						</Card.Title>
						<Card.Description>運用上重要な変更だけをmetadataで記録します。</Card.Description>
					</Card.Header>
					<Card.Content class="space-y-3">
						<form class="flex flex-wrap items-end gap-2" method="GET">
							<input type="hidden" name="tab" value="account" />
							<div class="space-y-2">
								<Label for="audit_action">Action filter</Label>
								<Input
									id="audit_action"
									name="audit_action"
									value={data.auditAction}
									placeholder="notification / label / tracking"
									autocomplete="off"
								/>
							</div>
							<Button variant="outline" type="submit">Filter</Button>
						</form>
						{#each data.audit as item (item.id)}
							<div
								class="grid gap-3 rounded-lg border border-border/50 bg-background/40 p-3 text-sm md:grid-cols-[220px_1fr_180px]"
							>
								<p class="font-medium">{item.action}</p>
								<p class="text-xs break-all text-muted-foreground">
									{JSON.stringify(item.metadata)}
								</p>
								<p class="text-muted-foreground md:text-right">{formatDate(item.createdAt)}</p>
							</div>
						{:else}
							<p class="text-sm text-muted-foreground">No audit log entries yet.</p>
						{/each}
					</Card.Content>
				</Card.Root>
			</div>
		</Tabs.Content>

		<Tabs.Content value="notifications">
			<Card.Root class="ui-surface">
				<Card.Header>
					<Card.Title>Email notification settings</Card.Title>
					<Card.Description
						>通知は集計済みmetrics、AI report summary、metadata-only diagnosticsだけを使います。</Card.Description
					>
				</Card.Header>
				<Card.Content>
					{#if form?.notificationsUpdated}
						<Alert.Root class="mb-4 border-green-500/30 bg-green-500/10">
							<Alert.Title>Notifications updated</Alert.Title>
							<Alert.Description>通知設定を保存しました。</Alert.Description>
						</Alert.Root>
					{/if}
					<PendingForm class="space-y-6" action="?/notifications">
						{#snippet children(pending)}
							<div class="grid gap-4 md:grid-cols-2">
								<label
									class="flex items-start gap-3 rounded-lg border border-border/60 bg-background/40 p-3 text-sm"
								>
									<input
										class="mt-1"
										type="checkbox"
										name="weeklyReports"
										checked={data.notificationSettings.weeklyReports}
										disabled={pending}
									/>
									<span>
										<span class="block font-medium">Weekly AI report email</span>
										<span class="text-muted-foreground"
											>最新のAI report summaryとnext actionsを送ります。</span
										>
									</span>
								</label>
								<label
									class="flex items-start gap-3 rounded-lg border border-border/60 bg-background/40 p-3 text-sm"
								>
									<input
										class="mt-1"
										type="checkbox"
										name="trackingStopped"
										checked={data.notificationSettings.trackingStopped}
										disabled={pending}
									/>
									<span>
										<span class="block font-medium">Tracking stopped alert</span>
										<span class="text-muted-foreground"
											>一定時間accepted eventがない場合に送ります。</span
										>
									</span>
								</label>
								<label
									class="flex items-start gap-3 rounded-lg border border-border/60 bg-background/40 p-3 text-sm"
								>
									<input
										class="mt-1"
										type="checkbox"
										name="cvrDrop"
										checked={data.notificationSettings.cvrDrop}
										disabled={pending}
									/>
									<span>
										<span class="block font-medium">CVR drop alert</span>
										<span class="text-muted-foreground"
											>7日間CVRが30日間基準を大きく下回った場合に送ります。</span
										>
									</span>
								</label>
								<label
									class="flex items-start gap-3 rounded-lg border border-border/60 bg-background/40 p-3 text-sm"
								>
									<input
										class="mt-1"
										type="checkbox"
										name="formDropoff"
										checked={data.notificationSettings.formDropoff}
										disabled={pending}
									/>
									<span>
										<span class="block font-medium">Form drop-off alert</span>
										<span class="text-muted-foreground"
											>フォーム開始後のsubmit率が低い場合に送ります。</span
										>
									</span>
								</label>
							</div>
							<div class="grid gap-4 md:grid-cols-4">
								<div class="space-y-2">
									<Label for="trackingStoppedHours">Stopped hours</Label>
									<Input
										id="trackingStoppedHours"
										name="trackingStoppedHours"
										type="number"
										min="1"
										max="168"
										value={data.notificationSettings.trackingStoppedHours}
										disabled={pending}
									/>
								</div>
								<div class="space-y-2">
									<Label for="minBaselinePv">Baseline PV</Label>
									<Input
										id="minBaselinePv"
										name="minBaselinePv"
										type="number"
										min="1"
										value={data.notificationSettings.minBaselinePv}
										disabled={pending}
									/>
								</div>
								<div class="space-y-2">
									<Label for="minCurrentPv">Current PV</Label>
									<Input
										id="minCurrentPv"
										name="minCurrentPv"
										type="number"
										min="1"
										value={data.notificationSettings.minCurrentPv}
										disabled={pending}
									/>
								</div>
								<div class="space-y-2">
									<Label for="cvrDropRatio">CVR ratio</Label>
									<Input
										id="cvrDropRatio"
										name="cvrDropRatio"
										type="number"
										min="0.05"
										max="1"
										step="0.05"
										value={data.notificationSettings.cvrDropRatio}
										disabled={pending}
									/>
								</div>
							</div>
							<Button type="submit" disabled={pending}
								>{pending ? 'Saving...' : 'Save notification settings'}</Button
							>
						{/snippet}
					</PendingForm>
				</Card.Content>
			</Card.Root>
		</Tabs.Content>
	</Tabs.Root>
</div>
