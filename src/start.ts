import { createMiddleware, createStart } from "@tanstack/react-start";

/**
 * Browsers (and Brave in particular) happily keep serving a cached HTML shell
 * from a previous build, which is how a retired "Welcome to TanStack Start"
 * page can outlive the code that produced it. Documents are never stored;
 * hashed assets keep their own long-lived caching.
 */
const noStoreDocuments = createMiddleware({ type: "request" }).server(
	async ({ request, handlerType, next }) => {
		const result = await next();

		if (handlerType !== "router" || request.method !== "GET") {
			return result;
		}

		const contentType = result.response.headers.get("content-type") ?? "";
		if (!contentType.includes("text/html")) {
			return result;
		}

		const headers = new Headers(result.response.headers);
		headers.set("cache-control", "no-store, max-age=0, must-revalidate");
		headers.set("pragma", "no-cache");
		headers.set("expires", "0");

		return {
			...result,
			response: new Response(result.response.body, {
				status: result.response.status,
				statusText: result.response.statusText,
				headers,
			}),
		};
	},
);

export const startInstance = createStart(() => ({
	requestMiddleware: [noStoreDocuments],
}));
