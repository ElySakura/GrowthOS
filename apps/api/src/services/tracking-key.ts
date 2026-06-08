export function sanitizeDomain(value: unknown) {
	if (typeof value !== 'string') return null;

	try {
		const url =
			value.startsWith('http://') || value.startsWith('https://')
				? new URL(value)
				: new URL(`https://${value}`);
		return url.hostname.toLowerCase();
	} catch {
		return null;
	}
}

export function originMatchesDomain(origin: string, domain: string) {
	try {
		return new URL(origin).hostname.toLowerCase() === domain.toLowerCase();
	} catch {
		return false;
	}
}
