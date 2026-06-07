const encoder = new TextEncoder();

export function generateTrackingKey() {
	const bytes = new Uint8Array(32);
	crypto.getRandomValues(bytes);
	const token = Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
	return `gos_${token}`;
}

export async function sha256Hex(value: string) {
	const digest = await crypto.subtle.digest('SHA-256', encoder.encode(value));
	return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, '0')).join('');
}

export function timingSafeEqualHex(left: string, right: string) {
	if (left.length !== right.length) return false;
	let diff = 0;
	for (let index = 0; index < left.length; index += 1) {
		diff |= left.charCodeAt(index) ^ right.charCodeAt(index);
	}
	return diff === 0;
}

export function shortKeyPrefix(key: string) {
	return key.slice(0, 12);
}
