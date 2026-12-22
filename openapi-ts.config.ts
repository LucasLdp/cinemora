import { defineConfig } from '@hey-api/openapi-ts'

/**
 * The TMDB OpenAPI document does not declare tags, so we derive a tag from
 * the resource segment of each path (e.g. `/3/movie/...` -> `movie`).
 * Tags are embedded in the generated TanStack Query keys, which makes cache
 * invalidation by domain straightforward.
 */
function getTagFromPath(path: string) {
  const resource = path.split('/').filter(Boolean)[1] ?? 'tmdb'

  const tagByResource: Record<string, string> = {
    certification: 'certifications',
    collection: 'collections',
    configuration: 'configuration',
    credit: 'credits',
    discover: 'discover',
    find: 'find',
    genre: 'genres',
    guest_session: 'guest-sessions',
    keyword: 'keywords',
    list: 'lists',
    movie: 'movies',
    network: 'networks',
    person: 'people',
    review: 'reviews',
    search: 'search',
    trending: 'trending',
    tv: 'tv',
    watch: 'watch-providers',
  }

  return tagByResource[resource] ?? resource
}

export default defineConfig({
  input: 'https://developer.themoviedb.org/openapi/tmdb-api.json',
  output: {
    path: './src/api/generated',
  },
  parser: {
    patch: {
      operations: (_method, path, operation) => {
        if (!operation.tags?.length) {
          operation.tags = [getTagFromPath(path)]
        }
      },
    },
  },
  plugins: [
    '@hey-api/typescript',
    {
      name: '@hey-api/client-fetch',
      // Generated client.gen.ts imports createClientConfig() from this file.
      runtimeConfigPath: './src/api/client.ts',
    },
    '@hey-api/sdk',
    {
      name: '@tanstack/react-query',
      queryOptions: true,
      queryKeys: {
        tags: true,
      },
      infiniteQueryOptions: true,
      infiniteQueryKeys: {
        tags: true,
      },
      mutationOptions: true,
      mutationKeys: {
        tags: true,
      },
    },
  ],
})
