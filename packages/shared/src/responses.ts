export type SummaryResponse = {
	totals: {
		pageViews: number;
		ctaClicks: number;
		formStarts: number;
		formSubmitAttempts: number;
		conversions: number;
		conversionRate: number;
	};
	dailyTrend: Array<{
		date: string;
		pageViews: number;
		ctaClicks: number;
		formStarts: number;
		formSubmitAttempts: number;
		conversions: number;
	}>;
};

export type CtaResponse = {
	rows: Array<{
		ctaId: string;
		hrefPath?: string;
		clicks: number;
	}>;
};

export type FormsResponse = {
	rows: Array<{
		formId: string;
		actionPath?: string;
		starts: number;
		submitAttempts: number;
		submitAttemptRate: number;
	}>;
};
