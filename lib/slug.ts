/**
 * Canonical brand slug — the SINGLE source of truth.
 *
 * Mirrors the admin server-side "trust boundary" normalizer that produced the
 * brand slugs stored in the DB: lowercase → every run of non-alphanumerics
 * collapses to one hyphen → trim leading/trailing hyphens.
 *
 *   "ZZ_TEST_BRAND_DELETE_ME" → "zz-test-brand-delete-me"
 *   "Dot & Key"               → "dot-key"
 *
 * EVERY place that creates OR looks up a brand by slug MUST import this. A
 * divergent slug function (e.g. one that keeps underscores via `\w`) caused a
 * lookup miss → duplicate-insert failure → review submission 400. Keeping one
 * implementation guarantees brand create and brand lookup always agree.
 */
export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
}
