import { createFileRoute } from "@tanstack/react-router";

import { proxyTmdbRequest } from "#/server/tmdb-proxy.server";

export const Route = createFileRoute("/api/tmdb/$")({
	server: {
		handlers: {
			GET: ({ request }) => proxyTmdbRequest(request),
			POST: ({ request }) => proxyTmdbRequest(request),
			PUT: ({ request }) => proxyTmdbRequest(request),
			PATCH: ({ request }) => proxyTmdbRequest(request),
			DELETE: ({ request }) => proxyTmdbRequest(request),
		},
	},
});
