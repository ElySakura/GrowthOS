import { Resend } from 'resend';
import { env } from '$env/dynamic/private';

function escapeHtml(value: string) {
	return value
		.replaceAll('&', '&amp;')
		.replaceAll('<', '&lt;')
		.replaceAll('>', '&gt;')
		.replaceAll('"', '&quot;')
		.replaceAll("'", '&#039;');
}

export function sendVerificationEmail(input: { to: string; verificationUrl: string }) {
	return sendAuthEmail({
		to: input.to,
		subject: 'Verify your YYBC GrowthOS Lite email',
		text: `Verify your YYBC GrowthOS Lite email: ${input.verificationUrl}`,
		title: 'Verify your email',
		body: 'Click the link below to finish signing in to YYBC GrowthOS Lite.',
		linkText: 'Verify email',
		linkUrl: input.verificationUrl
	});
}

export function sendPasswordResetEmail(input: { to: string; resetUrl: string }) {
	return sendAuthEmail({
		to: input.to,
		subject: 'Reset your YYBC GrowthOS Lite password',
		text: `Reset your YYBC GrowthOS Lite password: ${input.resetUrl}`,
		title: 'Reset your password',
		body: 'Click the link below to set a new password. The link expires automatically.',
		linkText: 'Reset password',
		linkUrl: input.resetUrl
	});
}

export function sendNotificationEmail(input: {
	to: string;
	subject: string;
	title: string;
	body: string;
	actionUrl?: string;
	actionText?: string;
}) {
	return sendAuthEmail({
		to: input.to,
		subject: input.subject,
		text: `${input.title}\n\n${input.body}${input.actionUrl ? `\n\n${input.actionUrl}` : ''}`,
		title: input.title,
		body: input.body,
		linkText: input.actionText || 'Open dashboard',
		linkUrl: input.actionUrl || env.ORIGIN || 'http://localhost:5173'
	});
}

function sendAuthEmail(input: {
	to: string;
	subject: string;
	text: string;
	title: string;
	body: string;
	linkText: string;
	linkUrl: string;
}) {
	if (!env.RESEND_API_KEY || !env.RESEND_FROM_EMAIL) {
		throw new Error('Resend email is not configured');
	}

	const resend = new Resend(env.RESEND_API_KEY);
	const safeUrl = escapeHtml(input.linkUrl);
	const safeTitle = escapeHtml(input.title);
	const safeBody = escapeHtml(input.body);
	const safeLinkText = escapeHtml(input.linkText);
	return resend.emails.send({
		from: env.RESEND_FROM_EMAIL,
		to: input.to,
		subject: input.subject,
		text: input.text,
		html: `
			<div style="font-family: system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; line-height: 1.6; color: #0f172a;">
				<h1 style="font-size: 20px;">${safeTitle}</h1>
				<p>${safeBody}</p>
				<p><a href="${safeUrl}" style="color: #ea580c;">${safeLinkText}</a></p>
				<p style="font-size: 12px; color: #64748b;">If you did not request this email, you can ignore it.</p>
			</div>
		`
	});
}
