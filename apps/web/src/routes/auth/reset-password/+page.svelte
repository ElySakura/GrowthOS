<script lang="ts">
	import { resolve } from '$app/paths';
	import AuthShell from '$lib/components/auth/auth-shell.svelte';
	import * as Alert from '$lib/components/ui/alert';
	import { Button } from '$lib/components/ui/button';
	import { Input } from '$lib/components/ui/input';
	import { Label } from '$lib/components/ui/label';

	let { data, form } = $props();
</script>

<svelte:head><title>Reset password - YYBC GrowthOS Lite</title></svelte:head>

<AuthShell title="Set new password" description="新しいパスワードを設定します。">
	{#snippet children()}
		{#if !data.token}
			<Alert.Root variant="destructive">
				<Alert.Title>Invalid reset link</Alert.Title>
				<Alert.Description>再設定リンクが無効、または期限切れです。</Alert.Description>
			</Alert.Root>
		{:else}
			{#if form?.message}
				<Alert.Root variant="destructive" class="mb-4">
					<Alert.Title>Reset failed</Alert.Title>
					<Alert.Description>{form.message}</Alert.Description>
				</Alert.Root>
			{/if}
			<form class="space-y-4" method="POST">
				<input type="hidden" name="token" value={data.token} />
				<div class="space-y-2">
					<Label for="newPassword">New password</Label>
					<Input
						id="newPassword"
						name="newPassword"
						type="password"
						required
						minlength={8}
						autocomplete="new-password"
					/>
				</div>
				<Button class="w-full" type="submit">Update password</Button>
			</form>
		{/if}
	{/snippet}

	{#snippet footer()}
		<p class="text-sm text-muted-foreground">
			<a class="text-primary hover:underline" href={resolve('/auth/forgot-password')}
				>Request a new link</a
			>
		</p>
	{/snippet}
</AuthShell>
