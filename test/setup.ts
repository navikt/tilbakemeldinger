import '@testing-library/jest-dom/vitest';
import { setConfig } from '#client/appConfig.ts';

// The app is handed its config before it renders (client/main-client.tsx), so the tests that render it hand it
// one too. The values are pinned in vite.config.ts (test.env)
setConfig({
	origin: process.env.APP_ORIGIN as string,
	authUrl: process.env.AUTH_URL as string,
	loginUrl: process.env.LOGIN_URL as string,
	telemetryUrl: process.env.TELEMETRY_URL,
});

if (typeof window !== 'undefined') {
	// jsdom doesn't implement matchMedia. Keep responsive components in desktop mode.
	window.matchMedia ??= (media) =>
		Object.assign(new EventTarget(), {
			media,
			matches: false,
			onchange: null,
			addListener: () => {},
			removeListener: () => {},
		});

	// The decorator client re-posts "ready" every 50 ms until the decorator answers.
	// No decorator runs in tests, so the timer would outlive the jsdom environment
	// and crash with "window is not defined". Answer it like the decorator does.
	// jsdom's postMessage only delivers to its own origin but leaves event.origin empty.
	window.addEventListener('message', (msg) => {
		if (msg.origin !== '' && msg.origin !== window.location.origin) return;
		if (msg.data?.source !== 'decoratorClient' || msg.data?.event !== 'ready') return;
		window.dispatchEvent(
			new MessageEvent('message', {
				data: { source: 'decorator', event: 'ready' },
				origin: window.location.origin,
				source: window,
			})
		);
	});
}
