// @vitest-environment jsdom
import { screen, within } from '@testing-library/dom';
import { expect, test } from 'vitest';
import { ENHETER, renderApp, t } from '#test/render.tsx';

test('sends ros to a Nav-kontor picked in the combobox, by name', async () => {
	const { user, posts } = renderApp('/nb/tilbakemeldinger/ros-til-nav', {
		enheter: {
			body: [
				...ENHETER,
				{ enhetNr: '0300', navn: 'Nav fylkeskontor', type: 'FYLKE', status: 'AKTIV' },
				{ enhetNr: '4100', navn: 'Nav Styringsenhet kontaktsenter', type: 'KO', status: 'AKTIV' },
				{ enhetNr: '0000', navn: 'Nav ukjent', type: 'LOKAL', status: 'AKTIV' },
				{ enhetNr: '4150', navn: 'Annet kontaktsenter', type: 'KONTAKT', status: 'AKTIV' },
			],
		},
	});

	await user.click(await screen.findByRole('radio', { name: t('felter.hvemroses.navkontor') }));
	await user.click(await screen.findByRole('combobox'));
	const list = within(await screen.findByRole('listbox'));
	const localOffices = within(list.getByRole('group', { name: t('felter.navkontor.gruppe.LOKAL') }));
	expect(localOffices.getAllByRole('option').map((option) => option.textContent)).toEqual(['Nav Bergen', 'Nav Oslo']);
	expect(
		within(list.getByRole('group', { name: t('felter.navkontor.gruppe.FYLKE') })).getByRole('option', {
			name: 'Nav fylkeskontor',
		})
	).toBeInTheDocument();
	expect(
		within(list.getByRole('group', { name: t('felter.navkontor.gruppe.KONTAKT') })).getByRole('option', {
			name: 'Nav kontaktsenter',
		})
	).toBeInTheDocument();
	expect(list.queryByRole('option', { name: 'Annet kontaktsenter' })).not.toBeInTheDocument();

	await user.type(screen.getByRole('combobox', { name: 'Filtrer' }), 'osl');
	expect(list.queryByRole('option', { name: 'Nav Bergen' })).not.toBeInTheDocument();
	await user.click(await screen.findByRole('option', { name: 'Nav Oslo' }));
	await user.type(screen.getByRole('textbox', { name: t('felter.melding.tittel') }), 'Veldig god hjelp');
	await user.click(screen.getByRole('button', { name: t('felter.send') }));

	expect(await screen.findByText(t('takk.melding'))).toBeInTheDocument();
	expect(posts).toEqual([
		{
			path: '/person/kontakt-oss/tilbakemeldinger/api/mottak/ros',
			body: { melding: 'Veldig god hjelp', hvemRoses: 'NAV_KONTOR', navKontor: 'Nav Oslo' },
		},
	]);
});

test('offers to try again when the list of Nav-kontorer fails to load', async () => {
	const { user } = renderApp('/nb/tilbakemeldinger/ros-til-nav', {
		enheter: [{ status: 500, body: 'Lasting av enheter feilet' }, { body: ENHETER }],
	});

	await user.click(await screen.findByRole('radio', { name: t('felter.hvemroses.navkontor') }));
	expect(await screen.findByText(t('felter.navkontor.lastefeil'))).toBeInTheDocument();
	expect(screen.queryByRole('combobox')).not.toBeInTheDocument();

	await user.click(screen.getByRole('button', { name: t('felter.navkontor.provigjen') }));
	await user.click(await screen.findByRole('combobox'));
	await user.type(screen.getByRole('combobox', { name: 'Filtrer' }), 'osl');

	expect(await screen.findByRole('option', { name: 'Nav Oslo' })).toBeInTheDocument();
});
