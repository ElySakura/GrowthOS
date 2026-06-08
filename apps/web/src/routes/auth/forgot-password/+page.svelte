<script lang="ts">
	import { resolve } from '$app/paths';
	import AuthShell from '$lib/components/auth/auth-shell.svelte';
	import * as Alert from '$lib/components/ui/alert';
	import { Button } from '$lib/components/ui/button';
	import { Input } from '$lib/components/ui/input';
	import { Label } from '$lib/components/ui/label';
	import { EnvelopeSimple } from 'phosphor-svelte';

	let { form } = $props();
</script>

<svelte:head><title>Forgot password - YYBC GrowthOS Lite</title></svelte:head>

<AuthShell title="Reset password" description="登録メールアドレスに再設定リンクを送信します。">
	{#snippet children()}
		{#if form?.sent}
			<Alert.Root class="border-green-500/30 bg-green-500/10">
				<EnvelopeSimple size={16} />
				<Alert.Title>Email sent</Alert.Title>
				<Alert.Description
					>アカウントが存在する場合、パスワード再設定メールを送信しました。</Alert.Description
				>
			</Alert.Root>
		{:else}
			{#if form?.message}
				<Alert.Root variant="destructive" class="mb-4">
					<Alert.Title>Reset failed</Alert.Title>
					<Alert.Description>{form.message}</Alert.Description>
				</Alert.Root>
			{/if}
			<form class="space-y-4" method="POST">
				<div class="space-y-2">
					<Label for="email">Email</Label>
					<Input id="email" name="email" type="email" required autocomplete="email" />
				</div>
				<Button variant="premium" class="w-full" type="submit">Send reset email</Button>
			</form>
		{/if}
	{/snippet}

	{#snippet footer()}
		<p class="text-sm text-muted-foreground">
			<a class="text-primary hover:underline" href={resolve('/auth/sign-in')}>Sign in</a>
			に戻る
		</p>
	{/snippet}
</AuthShell>
