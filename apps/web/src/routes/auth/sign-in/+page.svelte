<script lang="ts">
	import { resolve } from '$app/paths';
	import AuthShell from '$lib/components/auth/auth-shell.svelte';
	import * as Alert from '$lib/components/ui/alert';
	import { Button } from '$lib/components/ui/button';
	import { Input } from '$lib/components/ui/input';
	import { Label } from '$lib/components/ui/label';

	let { data, form } = $props();
</script>

<svelte:head><title>Sign in - YYBC GrowthOS Lite</title></svelte:head>

<AuthShell title="Sign in" description="CV改善ダッシュボードへ入ります。">
	{#snippet children()}
		{#if data.resetSuccess}
			<Alert.Root class="mb-4 border-green-500/30 bg-green-500/10">
				<Alert.Title>Password updated</Alert.Title>
				<Alert.Description>新しいパスワードでサインインできます。</Alert.Description>
			</Alert.Root>
		{/if}
		{#if form?.message}
			<Alert.Root variant="destructive" class="mb-4">
				<Alert.Title>Sign in failed</Alert.Title>
				<Alert.Description>{form.message}</Alert.Description>
			</Alert.Root>
		{/if}
		<form class="space-y-4" method="POST">
			<div class="space-y-2">
				<Label for="email">Email</Label>
				<Input id="email" name="email" type="email" required autocomplete="email" />
			</div>
			<div class="space-y-2">
				<Label for="password">Password</Label>
				<Input
					id="password"
					name="password"
					type="password"
					required
					autocomplete="current-password"
				/>
			</div>
			<div class="text-right">
				<a class="text-sm text-primary hover:underline" href={resolve('/auth/forgot-password')}
					>Forgot password?</a
				>
			</div>
			<Button variant="premium" class="w-full" type="submit">Sign in</Button>
		</form>
	{/snippet}

	{#snippet footer()}
		<p class="text-sm text-muted-foreground">
			アカウント未作成の場合は <a
				class="text-primary hover:underline"
				href={resolve('/auth/sign-up')}>Sign up</a
			>
		</p>
	{/snippet}
</AuthShell>
