const STORAGE_KEY = "bb_traffic_source";
const TTL_MS = 30 * 24 * 60 * 60 * 1000;
const MAX_LENGTH = 200;
const UTM_PARAMS = {
	utm_source:   "utmSource",
	utm_medium:   "utmMedium",
	utm_campaign: "utmCampaign",
	utm_content:  "utmContent",
	utm_term:     "utmTerm",
};
const GOOGLE_CLICK_PARAMS = ["gclid", "gbraid", "wbraid"];
const OWN_HOST = "beautyblossom.com.ua";

const detectApp = (userAgent) => {
	if (/Instagram/i.test(userAgent)) {
		return "instagram";
	}
	if (/FBAN|FBAV|FB_IAB|FBIOS/i.test(userAgent)) {
		return "facebook";
	}
	return undefined;
};

const getExternalReferrer = () => {
	try {
		const host = new URL(document.referrer).hostname;
		if (!host || host === window.location.hostname || host.endsWith(OWN_HOST)) {
			return undefined;
		}
		return host;
	} catch {
		return undefined;
	}
};

const readSource = () => {
	const params = new URLSearchParams(window.location.search);
	const source = {};

	Object.entries(UTM_PARAMS).forEach(([param, key]) => {
		const value = params.get(param)?.trim();
		if (value) {
			source[key] = value.slice(0, MAX_LENGTH);
		}
	});

	if (GOOGLE_CLICK_PARAMS.some((param) => params.has(param))) {
		source.clickId = "google";
	} else if (params.has("fbclid")) {
		source.clickId = "meta";
	}

	const app = detectApp(navigator.userAgent);
	if (app) {
		source.app = app;
	}

	const referrer = getExternalReferrer();
	if (referrer) {
		source.referrer = referrer.slice(0, MAX_LENGTH);
	}

	return source;
};

export const captureTrafficSource = () => {
	try {
		const source = readSource();
		if (Object.keys(source).length) {
			localStorage.setItem(STORAGE_KEY, JSON.stringify({...source, landedAt: new Date().toISOString()}));
		}
	} catch {
	}
};

export const getTrafficSource = () => {
	try {
		const source = JSON.parse(localStorage.getItem(STORAGE_KEY));
		if (source && Date.now() - Date.parse(source.landedAt) < TTL_MS) {
			return source;
		}
	} catch {
	}
	return {};
};
