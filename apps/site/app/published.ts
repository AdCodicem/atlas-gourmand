/*
 * The recipes the site serves, by id — the maintainer's choice, newest first. Only these are
 * prerendered, linked and given an address: the site's slug table holds them alone, so an
 * unpublished recipe's address gets the host's 404 page. Production changes only with a release.
 *
 * A recipe is listed only once it has a page in every language, and a declination only with its
 * mother: `published.test.ts` refuses the list otherwise. Kept free of any import, the content's
 * least of all: `routes.ts` and `react-router.config.ts` read it in Node.
 */
export const PUBLISHED: readonly string[] = [
  "flamiche-au-maroilles",
  "laab-ngua",
  "laab-tao-hu",
  "laab-pa",
  "laab-ped",
  "laab-kai",
  "laab-moo",
  "pao-de-queijo-recheado",
  "pao-de-queijo",
];

/** Whether the site serves a recipe. */
export const isPublished = (id: string) => PUBLISHED.includes(id);
