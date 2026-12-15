import { withSentryConfig } from "@sentry/nextjs";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      {
        // This guide was never published with complete editorial metadata. A
        // close, substantive ledger guide is a better destination than a 404.
        source: "/blog/deck-ledger-flashing-guide",
        destination: "/blog/deck-ledger-board-attachment",
        permanent: true,
      },
      // Retired draft guides that were once crawled and now 404. Each goes to
      // the closest live guide on the same topic.
      {
        source: "/blog/deck-design-load-requirements",
        destination: "/blog/how-much-weight-can-a-deck-hold",
        permanent: true,
      },
      {
        source: "/blog/deck-board-spacing-guide",
        destination: "/blog/deck-joist-spacing-12-vs-16-vs-24",
        permanent: true,
      },
      {
        source: "/blog/deck-blocks-vs-concrete-footings",
        destination: "/blog/deck-footing-size-and-depth",
        permanent: true,
      },
      // Duplicate of the composite-vs-wood cost guide. Search Console still
      // lists this path and it returns 404; the cost guide carries the keyword.
      {
        source: "/blog/wood-vs-composite-decking",
        destination: "/blog/composite-decking-vs-wood-cost",
        permanent: true,
      },
      // Archived legacy drafts (see LEGACY_DRAFT_POSTS) that Search Console still lists as 404.
      {
        source: "/blog/deck-cantilever-rules-irc",
        destination: "/blog/how-far-can-a-deck-joist-span",
        permanent: true,
      },
      {
        source: "/blog/how-to-waterproof-a-deck",
        destination: "/blog/deck-repair-cost-guide",
        permanent: true,
      },
      {
        source: "/blog/pressure-treated-lumber-grades-for-decks",
        destination: "/blog/pressure-treated-lumber-prices-2026",
        permanent: true,
      },
      {
        source: "/blog/decking-screws-and-fasteners",
        destination: "/blog/deck-screws-galvanized-vs-stainless",
        permanent: true,
      },
      {
        source: "/blog/common-deck-repairs",
        destination: "/blog/deck-repair-cost-guide",
        permanent: true,
      },
      {
        source: "/blog/deck-maintenance-checklist",
        destination: "/blog/deck-repair-cost-guide",
        permanent: true,
      },
    ];
  },
  images: {
    // Self-hosted /public photography, optimised to AVIF/WebP on demand and
    // cached for a year (static brand imagery never changes under a given path).
    formats: ["image/avif", "image/webp"],
    minimumCacheTTL: 31536000,
  },
};

/**
 * Sentry wraps the build to upload source maps (skipped without an auth token,
 * so `npm run build` still works unconfigured) and routes browser requests via
 * our own domain. `tunnelRoute: true` picks a random path per build, because a
 * fixed "/monitoring" is on ad-blocker lists.
 */
export default withSentryConfig(nextConfig, {
  org: process.env.SENTRY_ORG || "maxed-labs",
  project: process.env.SENTRY_PROJECT || "deckhelm_web",
  silent: !process.env.CI,
  widenClientFileUpload: true,
  tunnelRoute: true,
  sourcemaps: { deleteSourcemapsAfterUpload: true },
});
