const encoder = new TextEncoder();

function toHex(bytes: Uint8Array) {
	return Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
}

export function keyPrefix(key: string) {
	return key.slice(0, 16);
}

export async function sha256Hex(value: string) {
	const digest = await crypto.subtle.digest('SHA-256', encoder.encode(value));
	return toHex(new Uint8Array(digest));
}

export async function hashTrackingKey(key: string, pepper = '') {
	return sha256Hex(`${pepper}:${key}`);
}

export function generateTrackingKey() {
	const bytes = new Uint8Array(32);
	crypto.getRandomValues(bytes);
	return `trk_live_${toHex(bytes)}`;
}

export function timingSafeEqual(a: string, b: string) {
	if (a.length !== b.length) return false;
	let result = 0;
	for (let index = 0; index < a.length; index += 1) {
		result |= a.charCodeAt(index) ^ b.charCodeAt(index);
	}
	return result === 0;
}
