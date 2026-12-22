import {
	configurationCountriesOptions,
	configurationDetailsOptions,
	configurationJobsOptions,
	configurationLanguagesOptions,
	configurationPrimaryTranslationsOptions,
	configurationTimezonesOptions,
} from "#/api/generated/@tanstack/react-query.gen";
import type { ConfigurationCountriesData } from "#/api/generated/types.gen";
import { TMDB_DEFAULT_LANGUAGE } from "#/config/app";

export const configurationQueries = {
	details: () => configurationDetailsOptions(),

	languages: () => configurationLanguagesOptions(),

	countries: (query?: ConfigurationCountriesData["query"]) =>
		configurationCountriesOptions({
			query: { language: TMDB_DEFAULT_LANGUAGE, ...query },
		}),

	primaryTranslations: () => configurationPrimaryTranslationsOptions(),

	timezones: () => configurationTimezonesOptions(),

	jobs: () => configurationJobsOptions(),
};
