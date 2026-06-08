<script lang="ts">
	import { resolve } from '$app/paths';
	import CopyButton from '$lib/components/dashboard/copy-button.svelte';
	import OnboardingSteps from '$lib/components/dashboard/onboarding-steps.svelte';
	import PageHeader from '$lib/components/dashboard/page-header.svelte';
	import PendingForm from '$lib/components/dashboard/pending-form.svelte';
	import * as Alert from '$lib/components/ui/alert';
	import { Button } from '$lib/components/ui/button';
	import * as Card from '$lib/components/ui/card';
	import { Input } from '$lib/components/ui/input';
	import { Label } from '$lib/components/ui/label';
	import { Textarea } from '$lib/components/ui/textarea';
	import {
		ArrowRight,
		CheckCircle,
		Code,
		Gear,
		Globe,
		ListChecks,
		PaperPlaneTilt,
		Rocket,
		ShieldCheck,
		Tag
	} from 'phosphor-svelte';

	let { form } = $props();

	const gtmConversionSnippet = [
		'<script>',
		"  window.yybc && window.yybc.track('conversion', {",
		"    conversionId: 'thank_you'",
		'  });',
		'</' + 'script>'
	].join('\n');
</script>

<div class="mx-auto max-w-6xl space-y-7 px-4 py-8 md:px-8">
	<PageHeader
		eyebrow="Project"
		title="Create project"
		description="計測対象のサイト、許可ドメイン、CV条件を登録して、設置用タグを発行します。"
	/>

	<OnboardingSteps hasProject={false} />

	<div class="grid gap-5 lg:grid-cols-[minmax(0,1fr)_360px]">
		<Card.Root class="border-border/70 bg-card">
			<Card.Header class="border-b border-border/70 pb-4">
				<Card.Title class="flex items-center gap-2 text-base">
					<Globe size={18} class="text-primary" />
					Project details
				</Card.Title>
				<Card.Description class="text-pretty"
					>ここで登録したドメインだけがIngestで受理されます。</Card.Description
				>
			</Card.Header>
			<Card.Content>
				<PendingForm class="space-y-5">
					{#snippet children(pending)}
						{#if form?.message}
							<Alert.Root variant="destructive">
								<Alert.Title>Setup failed</Alert.Title>
								<Alert.Description>{form.message}</Alert.Description>
							</Alert.Root>
						{/if}
						<div class="space-y-2">
							<Label for="name">Project name</Label>
							<Input
								id="name"
								name="name"
								required
								placeholder="YYBC corporate site"
								autocomplete="off"
								disabled={pending}
							/>
							<p class="text-xs text-muted-foreground">管理画面内で識別する名前です。</p>
						</div>
						<div class="space-y-2">
							<Label for="siteUrl">Site URL</Label>
							<Input
								id="siteUrl"
								name="siteUrl"
								type="url"
								required
								placeholder="https://example.com"
								autocomplete="url"
								disabled={pending}
							/>
							<p class="text-xs text-muted-foreground">ここから許可ドメインの初期値を作ります。</p>
						</div>
						<div class="space-y-2">
							<Label for="allowedDomains">Allowed domains</Label>
							<Textarea
								id="allowedDomains"
								name="allowedDomains"
								class="min-h-24"
								placeholder="example.com&#10;www.example.com"
								disabled={pending}
							/>
							<p class="text-xs text-muted-foreground">
								複数指定する場合は改行またはカンマで区切ります。
							</p>
						</div>
						<div class="space-y-2">
							<Label for="conversionPath">Conversion path</Label>
							<Input
								id="conversionPath"
								name="conversionPath"
								value="/thanks"
								autocomplete="off"
								disabled={pending}
							/>
							<p class="text-xs text-muted-foreground">
								問い合わせ完了ページなど、CVとして扱うパスを指定します。
							</p>
						</div>
						<div class="flex flex-wrap items-center gap-3 border-t border-border/70 pt-5">
							<Button variant="premium" type="submit" disabled={pending}>
								<Rocket size={16} class={pending ? 'mr-2 animate-pulse' : 'mr-2'} />
								{pending ? 'Creating...' : 'Create and issue tag'}
							</Button>
							<p class="max-w-md text-xs text-muted-foreground">
								発行されたTracking Keyは一度だけ表示され、DBにはhashだけが保存されます。
							</p>
						</div>
					{/snippet}
				</PendingForm>
			</Card.Content>
		</Card.Root>

		<div class="space-y-5">
			<Card.Root class="border-border/70 bg-card">
				<Card.Header class="border-b border-border/70 pb-4">
					<Card.Title class="flex items-center gap-2 text-base">
						<ListChecks size={18} class="text-primary" />
						Setup flow
					</Card.Title>
				</Card.Header>
				<Card.Content class="space-y-4">
					<div class="grid grid-cols-[28px_1fr] gap-3">
						<div
							class="flex size-7 items-center justify-center border border-border text-xs font-semibold tabular-nums"
						>
							{#if form?.created}<CheckCircle size={15} class="text-green-500" />{:else}1{/if}
						</div>
						<div>
							<p class="font-medium">Register site</p>
							<p class="text-pretty text-muted-foreground">対象URLと許可ドメインを登録します。</p>
						</div>
					</div>
					<div class="grid grid-cols-[28px_1fr] gap-3">
						<div
							class="flex size-7 items-center justify-center border border-border text-xs font-semibold tabular-nums"
						>
							2
						</div>
						<div>
							<p class="font-medium">Install tag</p>
							<p class="text-pretty text-muted-foreground">
								発行されたscriptタグをHTML、GTM、WordPressへ設置します。
							</p>
						</div>
					</div>
					<div class="grid grid-cols-[28px_1fr] gap-3">
						<div
							class="flex size-7 items-center justify-center border border-border text-xs font-semibold tabular-nums"
						>
							3
						</div>
						<div>
							<p class="font-medium">Verify install</p>
							<p class="text-pretty text-muted-foreground">
								Project Settingsでtest eventを送信し、受信状態を確認します。
							</p>
						</div>
					</div>
					<div class="grid grid-cols-[28px_1fr] gap-3">
						<div
							class="flex size-7 items-center justify-center border border-border text-xs font-semibold tabular-nums"
						>
							4
						</div>
						<div>
							<p class="font-medium">Review dashboard</p>
							<p class="text-pretty text-muted-foreground">
								SummaryでPV/CTA/Form/CVの実集計を確認します。
							</p>
						</div>
					</div>
				</Card.Content>
			</Card.Root>

			<Card.Root class="border-border/70 bg-card">
				<Card.Header class="border-b border-border/70 pb-4">
					<Card.Title class="flex items-center gap-2 text-base">
						<Code size={18} class="text-primary" />
						Issued JS tag
					</Card.Title>
					<Card.Description
						>直接scriptとして設置するか、GTMのCustom HTML Tagで配信します。</Card.Description
					>
				</Card.Header>
				<Card.Content>
					{#if form?.created}
						<Alert.Root>
							<ShieldCheck size={16} />
							<Alert.Title>Tag issued</Alert.Title>
							<Alert.Description
								>この値は再表示されません。必要な場合はProject Settingsで再発行してください。</Alert.Description
							>
						</Alert.Root>
						<div class="mt-4 space-y-2">
							<div class="flex justify-end">
								<CopyButton value={form.tag} label="Copy tag" />
							</div>
							<pre
								class="max-h-36 overflow-auto border border-border bg-background p-3 text-xs text-foreground">{form.tag}</pre>
						</div>
						<div class="mt-4 grid gap-3">
							<div class="rounded-lg border border-border/70 bg-background/40 p-3">
								<p class="flex items-center gap-2 text-sm font-medium">
									<Code size={15} class="text-primary" />
									直接scriptで設置
								</p>
								<ol class="mt-2 list-decimal space-y-1 pl-5 text-sm text-muted-foreground">
									<li>計測対象サイトの共通テンプレートを開きます。</li>
									<li>
										上のscriptタグを`&lt;/head&gt;`直前、または`&lt;/body&gt;`直前に貼り付けます。
									</li>
									<li>
										公開後、Project SettingsのDiagnosticsでtest
										eventを送信して受信状態を確認します。
									</li>
								</ol>
							</div>
							<div class="rounded-lg border border-border/70 bg-background/40 p-3">
								<p class="flex items-center gap-2 text-sm font-medium">
									<Tag size={15} class="text-primary" />
									Google Tag Managerで設置
								</p>
								<ol class="mt-2 list-decimal space-y-1 pl-5 text-sm text-muted-foreground">
									<li>GTMでTagsを開き、Newから新規タグを作成します。</li>
									<li>Tag ConfigurationでCustom HTMLを選びます。</li>
									<li>HTML欄に上のscriptタグをそのまま貼り付けます。</li>
									<li>TriggeringはAll Pagesを選びます。</li>
									<li>Previewで対象サイトを開き、タグの発火を確認します。</li>
									<li>Submitしてコンテナを公開します。</li>
								</ol>
								<div class="mt-3 border-t border-border/70 pt-3">
									<p class="text-sm font-medium">GTMでCVも送る場合</p>
									<p class="mt-1 text-sm text-muted-foreground">
										CV完了ページやCVボタン用に別のCustom
										HTMLタグを作り、GrowthOSベースタグより後に発火させます。
									</p>
									<div class="mt-2 space-y-2">
										<div class="flex justify-end">
											<CopyButton value={gtmConversionSnippet} label="Copy CV tag" />
										</div>
										<pre
											class="max-h-28 overflow-auto border border-border bg-background p-3 text-xs text-foreground">{gtmConversionSnippet}</pre>
									</div>
									<p class="mt-2 text-xs text-muted-foreground">
										フォーム入力値、メールアドレス、電話番号、氏名、ページ本文、cookie、localStorage、sessionStorageは渡さないでください。
									</p>
								</div>
							</div>
							<div class="rounded-lg border border-border/70 bg-background/40 p-3">
								<p class="flex items-center gap-2 text-sm font-medium">
									<Globe size={15} class="text-primary" />
									WordPress
								</p>
								<p class="mt-1 text-sm text-muted-foreground">
									テーマのheader、またはHeader
									scriptsを管理できるプラグインで全ページ共通headへ貼り付けます。
								</p>
							</div>
						</div>
						<div class="mt-4 flex flex-wrap gap-2">
							<Button
								href={resolve('/dashboard/[projectId]/summary', { projectId: form.projectId })}
							>
								Open dashboard
								<ArrowRight size={16} class="ml-2" />
							</Button>
							<Button
								variant="outline"
								href={resolve('/dashboard/[projectId]/settings', { projectId: form.projectId })}
							>
								<Gear size={16} class="mr-2" />
								Project settings
							</Button>
							<Button
								variant="outline"
								href={resolve('/dashboard/[projectId]/settings', { projectId: form.projectId }) +
									'?tab=diagnostics'}
							>
								<PaperPlaneTilt size={16} class="mr-2" />
								Send test event
							</Button>
						</div>
					{:else}
						<div class="border border-dashed border-border p-4">
							<div class="flex items-center gap-2 text-sm font-medium">
								<Tag size={16} class="text-primary" />
								Waiting for project
							</div>
							<p class="mt-2 text-sm text-pretty text-muted-foreground">
								作成後、ここに設置用scriptタグが表示されます。
							</p>
						</div>
					{/if}
				</Card.Content>
			</Card.Root>
		</div>
	</div>
</div>
