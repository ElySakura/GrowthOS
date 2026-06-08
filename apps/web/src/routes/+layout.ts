import { getLocale, getTextDirection } from '$lib/paraglide/runtime';

export const load = () => ({
	locale: getLocale(),
	textDirection: getTextDirection()
});
