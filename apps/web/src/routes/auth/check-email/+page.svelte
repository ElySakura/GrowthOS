<script lang="ts">
	import { resolve } from '$app/paths';
	import AuthShell from '$lib/components/auth/auth-shell.svelte';
	import * as Alert from '$lib/components/ui/alert';
	import { Button } from '$lib/components/ui/button';
	import { EnvelopeSimple } from 'phosphor-svelte';

	let { data, form } = $props();
</script>

<svelte:head><title>Check email - YYBC GrowthOS Lite</title></svelte:head>

<AuthShell
	title="Check your email"
	description="確認メールを送信しました。メール内のリンクを開くと、YYBC GrowthOS Liteにログインできます。"
>
	{#snippet children()}
		<Alert.Root class="border-primary/20 bg-primary/5">
			<EnvelopeSimple size={16} />
			<Alert.Title>Verification pending</Alert.Title>
			<Alert.Description>
				{#if data.email}
					<span
						class="mt-2 block rounded-lg border border-border/50 bg-background/40 px-3 py-2 font-medium text-foreground"
					>
						{data.email}
					</span>
				{/if}
			</Alert.Description>
		</Alert.Root>
		{#if form?.resent}
			<Alert.Root class="mt-4 border-green-500/30 bg-green-500/10">
				<Alert.Title>Email sent</Alert.Title>
				<Alert.Description>確認メールを再送しました。</Alert.Description>
			</Alert.Root>
		{:else if form?.message}
			<Alert.Root variant="destructive" class="mt-4">
				<Alert.Title>Resend failed</Alert.Title>
				<Alert.Description>{form.message}</Alert.Description>
			</Alert.Root>
		{/if}
		<form class="mt-4" method="POST" action="?/resend">
			<input type="hidden" name="email" value={data.email} />
			<Button class="w-full" type="submit">Resend verification email</Button>
		</form>
	{/snippet}

	{#snippet footer()}
		<p class="text-sm text-muted-foreground">
			認証後に <a class="text-primary hover:underline" href={resolve('/auth/sign-in')}>Sign in</a>
			してください。未認証のまま sign in すると確認メールを再送します。
		</p>
	{/snippet}
</AuthShell>
