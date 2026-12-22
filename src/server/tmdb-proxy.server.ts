import { getTmdbServerEnv } from "./env";

const RESPONSE_HEADERS = [
	"cache-control",
	"content-type",
	"etag",
	"last-modified",
];

function jsonError(status: number, statusMessage: string) {
	return Response.json(
		{ success: false, status_message: statusMessage },
		{ status },
	);
}

/**
 * Same-origin proxy used by the browser-side Hey API client. Keeps the TMDB
 * access token on the server and only forwards `/3/*` API requests.
 */
export async function proxyTmdbRequest(request: Request) {
	const requestUrl = new URL(request.url);
	const apiPath = requestUrl.pathname.replace(/^\/api\/tmdb/, "");

	if (!apiPath.startsWith("/3/")) {
		return jsonError(404, "Not found");
	}

	let env: ReturnType<typeof getTmdbServerEnv>;

	try {
		env = getTmdbServerEnv();
	} catch (error) {
		return jsonError(
			500,
			error instanceof Error ? error.message : "TMDB is not configured",
		);
	}

	const targetUrl = new URL(apiPath, env.baseUrl);
	targetUrl.search = requestUrl.search;

	const headers = new Headers({
		Accept: "application/json",
		Authorization: `Bearer ${env.accessToken}`,
	});

	const contentType = request.headers.get("content-type");
	if (contentType) {
		headers.set("Content-Type", contentType);
	}

	const method = request.method.toUpperCase();
	const hasBody = method !== "GET" && method !== "HEAD";

	try {
		const upstreamResponse = await fetch(targetUrl, {
			method,
			headers,
			body: hasBody ? await request.arrayBuffer() : undefined,
		});

		const responseHeaders = new Headers();
		for (const header of RESPONSE_HEADERS) {
			const value = upstreamResponse.headers.get(header);
			if (value) {
				responseHeaders.set(header, value);
			}
		}

		return new Response(upstreamResponse.body, {
			status: upstreamResponse.status,
			headers: responseHeaders,
		});
	} catch {
		return jsonError(502, "Unable to reach TMDB");
	}
}
