export function parseServerDate(value: string | Date | null | undefined) {
	if (!value) return null;
	if (value instanceof Date) return value;
	const normalized = /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}/.test(value)
		? `${value.replace(' ', 'T')}Z`
		: value;
	const date = new Date(normalized);
	return Number.isNaN(date.getTime()) ? null : date;
}

export function formatLocalDateTime(value: string | Date | null | undefined) {
	const date = parseServerDate(value);
	return date ? date.toLocaleString() : 'No events yet';
}
