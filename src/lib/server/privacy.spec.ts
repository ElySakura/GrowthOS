import { describe, expect, it } from 'vitest';
import { hasPiiRisk, sanitizeIncomingEvent, sanitizeUrl } from './privacy';

const baseEvent = {
	event_type: 'page_view',
	timestamp: '2026-06-07T00:00:00.000Z',
	visitor_id: 'visitor-1',
	session_id: 'session-1',
	page_origin: 'https://example.test',
	page_path: '/landing'
};

describe('privacy sanitizer', () => {
	it('keeps only UTM query fields and drops hash fragments', () => {
		const url = sanitizeUrl('https://example.test/path?utm_source=ad&email=a@example.test&debug=1#section');

		expect(url).toEqual({
			origin: 'https://example.test',
			path: '/path',
			utm: { utm_source: 'ad' }
		});
	});

	it('normalizes page_path query fields before ingest', () => {
		const event = sanitizeIncomingEvent({
			...baseEvent,
			page_path: '/pricing?utm_campaign=spring&debug=1#team'
		});

		expect(event).toMatchObject({
			page_path: '/pricing',
			utm_campaign: 'spring'
		});
		expect(event).not.toHaveProperty('debug');
	});

	it('rejects suspicious free-text and sensitive keys', () => {
		expect(hasPiiRisk([{ ...baseEvent, value: 'secret form value' }])).toBe(true);
		expect(hasPiiRisk([{ ...baseEvent, field_name_hash: '8d969eef6ecad3c29a3a629280e686cf' }])).toBe(false);
	});
});
