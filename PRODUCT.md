# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

People looking for popular films, reviews, and films to discover through genres and related titles.

## Product Purpose

Cinemora helps visitors explore films and decide what to watch, using movie information and discovery data supplied by TMDB.

## Capabilities and Constraints

- The home page presents popular films.
- Visitors can search for films and open an individual film page.
- Film pages show TMDB descriptions and related genre-based discoveries.
- Where available, film pages show community reviews returned by TMDB.
- Film data is obtained from the TMDB API mapped by Hey API.
- Do not invent film facts, reviews, ratings, or other catalog information; use TMDB data.

## Evidence on Hand

- TMDB API integration and generated client: `src/api/` and `src/api/generated/`.
- Domain services: `src/services/`.
- Visual reference: `/home/lucasgomes/Documentos/cinemora.figcraft` (`cinemora_final`), with desktop/mobile home and film-detail frames.

## Brand Commitments

- Follow the supplied FigCraft design: near-black cinematic surfaces, warm ivory typography, amber-gold accents, large cinematic imagery, editorial serif section headings, and compact metadata.
- Use the supplied display, serif, sans-serif, and mono type roles; do not reinterpret the design as ticket ephemera.

## Product Principles

- Make film discovery the central task.
- Keep film information grounded in TMDB responses.
- Let a film lead naturally to genre-related discoveries.
