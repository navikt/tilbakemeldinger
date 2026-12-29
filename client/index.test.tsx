// @vitest-environment jsdom
import { screen } from '@testing-library/dom';
import { expect, test } from 'vitest';
import { renderApp } from '#test/render.tsx';
import nb from '#shared/language/nb.ts';
import en from '#shared/language/en.ts';

// What the decorator sends when the user picks a language. jsdom's own
// postMessage leaves out source/origin, which the decorator client checks.
const selectLanguage = (locale: string) =>
	window.dispatchEvent(
		new MessageEvent('message', {
			data: { source: 'decorator', event: 'languageSelect', payload: { locale, handleInApp: true } },
			origin: window.location.origin,
			source: window,
		})
	);

test('a language switch keeps what the user typed, and back switches back', async () => {
	const { user } = renderApp('/nb/tilbakemeldinger/feil-og-mangler');
	await user.type(await screen.findByRole('textbox', { name: nb['felter.melding.tittel'] }), 'Knappen virker ikke');

	selectLanguage('en');

	expect(await screen.findByRole('textbox', { name: en['felter.melding.tittel'] })).toHaveValue('Knappen virker ikke');
	expect(window.location.pathname).toBe('/person/kontakt-oss/en/tilbakemeldinger/feil-og-mangler');

	window.history.back();

	expect(await screen.findByRole('textbox', { name: nb['felter.melding.tittel'] })).toHaveValue('Knappen virker ikke');
	expect(window.location.pathname).toBe('/person/kontakt-oss/nb/tilbakemeldinger/feil-og-mangler');
});

test('a language switch translates validation errors only after the form has been submitted', async () => {
	const { user } = renderApp('/nb/tilbakemeldinger/feil-og-mangler');

	selectLanguage('en');

	const send = await screen.findByRole('button', { name: en['felter.send'] });
	expect(screen.queryByText(en['validering.feiltype.pakrevd'])).not.toBeInTheDocument();
	await user.click(send);
	expect(await screen.findByText(en['validering.feiltype.pakrevd'])).toBeInTheDocument();

	selectLanguage('nb');

	expect(await screen.findByText(nb['validering.feiltype.pakrevd'])).toBeInTheDocument();
	expect(screen.queryByText(en['validering.feiltype.pakrevd'])).not.toBeInTheDocument();
});
