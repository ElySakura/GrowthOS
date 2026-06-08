<script lang="ts">
	import { page } from '$app/state';
	import { resolve } from '$app/paths';
	import { deLocalizeHref, getLocale, locales, localizeHref } from '$lib/paraglide/runtime';
	import * as m from '$lib/paraglide/messages';

	const labels = {
		'ja-jp': m.locale_ja_jp,
		'en-us': m.locale_en_us,
		'es-es': m.locale_es_es
	} as const;

	const currentLocale = $derived(getLocale());
	const baseHref = $derived(
		deLocalizeHref(`${page.url.pathname}${page.url.search}${page.url.hash}`)
	);
</script>

<nav aria-label="Language" class="flex flex-wrap items-center gap-2">
	{#each locales as locale (locale)}
		<a
			href={resolve(localizeHref(baseHref, { locale }) as '/')}
			aria-current={currentLocale === locale ? 'page' : undefined}
			class={[
				'inline-flex min-h-9 items-center rounded-md border px-3 text-xs font-medium transition-colors',
				currentLocale === locale
					? 'border-primary/40 bg-primary/10 text-primary'
					: 'border-border/60 bg-background/40 text-muted-foreground hover:border-primary/30 hover:text-foreground'
			]}
		>
			{labels[locale]?.() ?? locale}
		</a>
	{/each}
</nav>
