import { useEffect, useRef } from 'react';
import { useIntl } from 'react-intl';
import type { UseFormReturn, FieldValues } from 'react-hook-form';

// react-hook-form keeps the validation messages it produced, so after a language switch the
// errors already showing would stay in the old language. Validating again rebuilds them.
export const useRevalidateOnLocaleChange = <T extends FieldValues>({
	trigger,
	formState: { isSubmitted },
}: UseFormReturn<T>) => {
	const { locale } = useIntl();
	const previousLocale = useRef(locale);

	useEffect(() => {
		if (previousLocale.current === locale) return;
		previousLocale.current = locale;

		if (isSubmitted) void trigger();
	}, [locale, isSubmitted, trigger]);
};
