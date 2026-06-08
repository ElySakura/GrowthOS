<script lang="ts">
	import { enhance } from '$app/forms';
	import type { SubmitFunction } from '@sveltejs/kit';
	import type { Snippet } from 'svelte';

	let {
		action,
		method = 'POST',
		class: className,
		children
	}: {
		action?: string;
		method?: 'POST' | 'GET';
		class?: string;
		children: Snippet<[boolean]>;
	} = $props();

	let pending = $state(false);

	const submit: SubmitFunction = () => {
		pending = true;
		return async ({ update }) => {
			try {
				await update();
			} finally {
				pending = false;
			}
		};
	};
</script>

<form {method} {action} class={className} use:enhance={submit}>
	{@render children(pending)}
</form>
