// How site search ranks a page: by its title, then its description, then its
// words, so a page about a thing comes before one that says its name often.
// PageTitle.astro writes all three for the index; `keywords` are the extra words
// in site/sections.mjs, for pages people search for by another name. Shared by
// the docs search (astro.config.mjs), HomeSearch.astro and LostPage.astro.
export const SEARCH_RANKING = { metaWeights: { title: 6, description: 8, keywords: 40 } };
