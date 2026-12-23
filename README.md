<p align="center">
  <img src="assets/readme-banner.jpg" alt="Cinemora — sua próxima sessão começa aqui" width="100%" />
</p>

<h1 align="center">Cinemora</h1>

<p align="center">
  Cinema com curadoria editorial para descobrir, guardar e compartilhar as histórias que ficam.
</p>

<p align="center">
  <a href="#sobre">Sobre</a> ·
  <a href="#stack">Stack</a> ·
  <a href="#arquitetura">Arquitetura</a> ·
  <a href="#atomic-design">Atomic Design</a> ·
  <a href="#tanstack-start-e-o-processo-de-ssr">SSR</a> ·
  <a href="#como-rodar">Como rodar</a>
</p>

<p align="center">
  <img src="https://skillicons.dev/icons?i=react,ts,tailwind,vite,bun,threejs,nodejs,git" alt="React, TypeScript, Tailwind, Vite, Bun, Three.js, Node.js e Git" />
</p>

<p align="center">
  <img alt="TanStack Start" src="https://img.shields.io/badge/TanStack_Start-0b0b0d?style=flat-square" />
  <img alt="TanStack Query" src="https://img.shields.io/badge/TanStack_Query-0b0b0d?style=flat-square" />
  <img alt="TMDB API v4" src="https://img.shields.io/badge/TMDB_API_v4-0b0b0d?style=flat-square&logo=themoviedatabase&logoColor=f6e3a4" />
  <img alt="Motion" src="https://img.shields.io/badge/Motion-0b0b0d?style=flat-square" />
  <img alt="Biome" src="https://img.shields.io/badge/Biome-0b0b0d?style=flat-square" />
</p>

## Sobre

O **Cinemora** é uma aplicação web de descoberta de filmes em português. A home reúne os filmes em circulação no Brasil, um destaque rotativo, vitrines de populares e bem avaliados, um ticker de ingressos animado e uma seção de gêneros com pipoca 3D. Dali dá para buscar, filtrar por gênero, abrir a página de um filme, ver elenco, trailer, recomendações e resenhas, e guardar títulos para rever na Minha lista.

Todos os dados de filmes vêm da **TMDB API v4**. O Cinemora não inventa catálogo: ele organiza, tipa e apresenta o que a TMDB devolve.

- **Home** (`/`): destaque rotativo, vitrines, ticker de ingressos e gêneros.
- **Busca** (`/search`): por texto, por gênero ou catálogo popular como fallback.
- **Filme** (`/movie/$movieId`): detalhes, elenco expansível, trailer, recomendações, similares e resenhas.
- **Minha lista** (`/minha-lista`): os filmes guardados em três modos — caderno com ingressos colados sobre papel (6 por página, com virada de página), grade e lista — com remoção local.
- **Watchlist local**: salva no `localStorage`, sem cadastro nem backend.
- **Acessível e responsivo**: foco visível, diálogos adaptados ao celular e respeito a `prefers-reduced-motion`.

## Stack

| Camada | Ferramentas |
| --- | --- |
| Interface | React 19, Tailwind CSS v4, shadcn/ui, Radix UI, Motion, Three.js, lucide-react |
| Framework | TanStack Start, TanStack Router, TanStack Query, Nitro |
| Dados | TMDB API v4, cliente e tipos gerados com Hey API (`openapi-ts`) |
| Runtime e build | Bun, Vite 8, TypeScript 6 |
| Qualidade | Biome |

As fontes do projeto são Clash Display (títulos), Sora (editorial), Inter (texto), JetBrains Mono (metadados técnicos) e Caveat (anotações manuscritas do caderno).

## Arquitetura

O Cinemora é um projeto **full-stack único**: as rotas React, as server functions e o proxy da TMDB vivem no mesmo repositório e no mesmo build. A regra principal é simples — **o token da TMDB nunca chega ao navegador**.

O código é dividido em camadas com papéis claros:

| Camada | Onde fica | Responsabilidade |
| --- | --- | --- |
| Rotas | `src/routes/` | Definem URL, loader, parâmetros de busca e composição da página |
| Features | `src/features/` | Queries e hooks de domínio, como home, busca e watchlist |
| Serviços | `src/services/` | Fábricas de query da TMDB por domínio, já com idioma `pt-BR` |
| API gerada | `src/api/generated/` | SDK, tipos e query options gerados do OpenAPI da TMDB |
| Servidor | `src/server/` | Acesso server-only à TMDB, server functions e proxy |
| Componentes | `src/components/` | UI em camadas: `ui`, `atoms`, `molecules`, `organisms` e `templates` |

### Três caminhos até a TMDB

1. **Server functions** (`src/server/tmdb.functions.ts`): `getHomeFeed` e `getSearchResults` rodam no servidor. Os loaders de `/` e `/search` usam essas funções, então a primeira renderização já sai com os dados resolvidos.
2. **Cliente isomórfico** (`src/api/client.ts`): o cliente gerado usa a mesma `baseUrl` (`/api/tmdb`) nos dois ambientes. No servidor, o `createIsomorphicFn` intercepta o `fetch`, injeta o token e chama a TMDB diretamente; no navegador, a chamada vai para a rota de mesmo domínio `/api/tmdb/*`.
3. **Proxy server-side** (`src/routes/api/tmdb/$.ts` + `src/server/tmdb-proxy.server.ts`): recebe as chamadas do navegador, aceita apenas caminhos `/3/*`, anexa o token e repassa à TMDB. É o que alimenta as queries client-side, como a página de um filme e seus relacionados.

A montagem da home fica em `src/server/tmdb.server.ts`: populares no Brasil via `/discover/movie`, top rated, lista de gêneros e, para os cinco primeiros filmes, detalhes e vídeos em paralelo. Gêneros canônicos em português ficam em `src/config/genres.ts`, e as URLs de imagem em `src/lib/tmdb-image.ts`.

### Estado e cache

O `QueryClient` fica em `src/integrations/tanstack-query/root-provider.tsx`, com `staleTime` de 5 minutos, `gcTime` de 30 minutos, um retry e sem refetch ao focar a janela. Cada estado de busca tem uma chave própria (`genre:…`, `query:…` ou `popular`) compartilhada entre loader e componente. O módulo `src/api/cache.ts` centraliza tags de domínio para invalidação. A watchlist é deliberadamente local: `src/features/movies/hooks/use-watchlist.ts` lê e grava os ids em `localStorage` sob a chave `cinemora:watchlist`, sincroniza abas e componentes por evento próprio e alimenta a Minha lista, que busca os detalhes de cada filme no cache do TanStack Query.

## Atomic Design

A pasta `src/components/` segue a composição do menor para o maior. Os primitivos visuais ficam em `ui/`; as peças de cinema ficam nas quatro camadas do Atomic Design:

| Camada | Pasta | Papel | Exemplos |
| --- | --- | --- | --- |
| Primitivos | `ui/` | Blocos genéricos do design system (shadcn/ui sobre Radix) | `Button`, `Badge`, `Input`, `Skeleton` |
| Átomos | `atoms/` | Peças pequenas e reutilizáveis, com uma responsabilidade visual | `FilmPoster`, `Rating`, `TicketMask`, `TicketTear` |
| Moléculas | `molecules/` | Combinação de átomos com um propósito próprio | `FilmTicket`, `MovieSearchForm`, `PopcornBucket`, `GenreBackdrop` |
| Organismos | `organisms/` | Seções completas e autônomas da interface | `SiteHeader`, `FilmShelf`, `FloatingSearch` |
| Templates | `templates/` | Esqueleto de página que posiciona organismos | `AppShell` (header, conteúdo, busca flutuante e footer) |

As páginas não ficam em uma pasta `pages/`: elas são as **rotas** em `src/routes/`, que montam o template e distribuem os organismos e moléculas com os dados vindos das features. Um exemplo de composição: a home envolve tudo em `AppShell`; `FilmShelf` recebe uma lista de filmes e renderiza vários `FilmTicket`, que por sua vez combinam `FilmPoster`, `Rating` e a máscara de ingresso; `FloatingSearch` reaproveita o `MovieSearchForm` e os primitivos `Button`/`Input`.

Essa separação deixa regras de dados fora dos componentes visuais: `FilmTicket` e `FilmShelf` só recebem props; quem sabe buscar e transformar dados são as queries em `src/features/`. Os estilos de gênero, que alimentam a pipoca 3D e os fundos procedurais, vivem em `src/features/movies/genre-styles.ts`.

## TanStack Start e o processo de SSR

O Cinemora usa **TanStack Start** sobre Vite 8, com Nitro no build. Na prática, o Start fornece o roteamento file-based, as server functions, o middleware de request e a ponte entre o roteador e o cache do TanStack Query. A integração com o cache é feita em `src/router.tsx` com `setupRouterSsrQueryIntegration`, o que hidrata no navegador exatamente o mesmo estado produzido no servidor.

### O que acontece quando alguém abre `/`

1. A requisição chega ao servidor Nitro gerado pelo build.
2. O TanStack Router casa a URL com `src/routes/index.tsx` e executa o `loader` da rota.
3. O loader chama `context.queryClient.ensureQueryData(homeFeedQueryOptions())`. Se não houver cache, a query chama a server function `getHomeFeed`.
4. A server function roda apenas no servidor, importa `tmdb.server.ts` e busca populares, top rated, gêneros e extras na TMDB usando `TMDB_ACCESS_TOKEN`.
5. O componente `Home` usa `useHomeFeed()` (`useSuspenseQuery`). Como o loader já populou o cache, ele nem sequer suspende: os dados já estão resolvidos durante o SSR.
6. O TanStack Start serializa o HTML e o estado do `QueryClient` e envia a resposta. O middleware de `src/start.ts` marca documentos HTML com `cache-control: no-store`, para um build novo nunca ficar preso a um shell antigo.
7. No navegador, o React hidrata a página e o `setupRouterSsrQueryIntegration` restaura o cache. Como a chave é a mesma, não há refetch imediato.
8. Navegações seguintes podem rodar no cliente usando as mesmas query options. As queries client-side chamam o cliente isomórfico gerado, que no navegador bate em `/api/tmdb/*`; o proxy server-side injeta o token e repassa à TMDB.

O mesmo desenho vale para `/search`: o loader usa `loaderDeps` para observar `q` e `genre`, chama `ensureSearchResults` e deixa o cache com a chave daquele estado. A rota ainda define `pendingComponent` e `errorComponent`, embora o primeiro paint já chegue resolvido pelo loader.

### E as páginas que carregam no cliente?

A rota `/movie/$movieId` é montada imediatamente e dispara queries no navegador via `useMovieDiscovery`: detalhes, créditos, recomendações, similares, resenhas e vídeos. Todas usam as mesmas opções geradas em `src/services/movieQueries` e passam pelo proxy `/api/tmdb/*`. Separar a ficha do filme ajuda a não atrasar a home e permite que cada bloco apareça conforme chega. Recomendações e similares usam respectivamente `/movie/{id}/recommendations` e `/movie/{id}/similar`.

### Por que existe `createIsomorphicFn` no cliente?

O SDK gerado precisa da mesma URL base nos dois lados para que as **query keys** sejam idênticas no servidor e no cliente. O `createIsomorphicFn` mantém `baseUrl: "/api/tmdb"` sempre, mas muda só a implementação do `fetch`: no servidor ele chama a TMDB com o token; no navegador usa o `fetch` padrão contra o proxy same-origin. Assim não vaza credencial e não quebra a hidratação.

## Estrutura de pastas

```text
cinemora/
├── assets/readme-banner.jpg      # capa do README
├── public/                       # favicon, arte do ingresso e scrim dos tickets
├── src/
│   ├── api/                      # cliente isomórfico, cache e código gerado da TMDB
│   ├── components/
│   │   ├── ui/                   # primitivos shadcn/ui
│   │   ├── atoms/                # pôster, rating, máscara e picote do ingresso
│   │   ├── molecules/            # film-ticket, busca, pipoca 3D, backdrop de gênero
│   │   ├── organisms/            # header, film-shelf e busca flutuante
│   │   └── templates/            # app-shell
│   ├── config/                   # constantes do app e gêneros em português
│   ├── features/                 # queries e hooks de domínio
│   ├── integrations/             # provider do TanStack Query
│   ├── lib/                      # utilitários de imagem da TMDB e classes
│   ├── routes/                   # páginas file-based + proxy /api/tmdb/*
│   ├── server/                   # TMDB server-only, server functions e proxy
│   ├── services/                 # query factories por domínio
│   ├── router.tsx                # roteador + integração SSR do Query
│   ├── start.ts                  # middleware de cache de documentos
│   └── styles.css                # Tailwind v4, tokens, fontes e animações
├── openapi-ts.config.ts          # geração do cliente a partir do OpenAPI
└── vite.config.ts                # plugins Vite, Start, Nitro e Tailwind
```

## Como rodar

Pré-requisitos: [Bun](https://bun.sh/) e um **Read Access Token** da TMDB v4, gerado em [themoviedb.org/settings/api](https://www.themoviedb.org/settings/api).

```bash
bun install
cp .env.example .env
```

Edite `.env`:

```env
TMDB_ACCESS_TOKEN="seu_read_access_token_aqui"
```

```bash
bun --bun run dev      # desenvolvimento em http://localhost:3000
bun --bun run build    # gera o build de produção em .output/
node .output/server/index.mjs
```

### Variáveis de ambiente

| Variável | Obrigatória | Padrão | Descrição |
| --- | --- | --- | --- |
| `TMDB_ACCESS_TOKEN` | Sim | — | Read Access Token v4 da TMDB; lido só no servidor |
| `TMDB_API_BASE_URL` | Não | `https://api.themoviedb.org` | URL base da API |
| `VITE_TMDB_LANGUAGE` | Não | `pt-BR` | Idioma padrão das consultas |

### Scripts

| Comando | O que faz |
| --- | --- |
| `bun --bun run typecheck` | Checagem de tipos com `tsc --noEmit` |
| `bun --bun run lint` / `format` / `check` | Lint, formatação e verificação com Biome |
| `bun --bun run openapi-ts` | Regera `src/api/generated/` a partir do OpenAPI da TMDB |

## Créditos

- Dados de filmes, gêneros, elenco, imagens, notas, vídeos e resenhas fornecidos pela [TMDB](https://www.themoviedb.org/). Este produto usa a API da TMDB, mas não é endossado nem certificado pela TMDB.
- Tipografia: [Clash Display](https://www.fontshare.com/fonts/clash-display), [Sora](https://fonts.google.com/specimen/Sora), [Inter](https://fonts.google.com/specimen/Inter) e [JetBrains Mono](https://fonts.google.com/specimen/JetBrains+Mono).
- Ícones: [lucide-react](https://lucide.dev/) e [Skill Icons](https://skillicons.dev/).
- Capa do projeto: composição própria sobre a cena de gêneros do Cinemora, com a marca e o ícone do projeto.

<p align="center">
  Feito para quem ama cinema.
</p>
