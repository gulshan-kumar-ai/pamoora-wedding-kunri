/**
 * Which edition of the card is being built. The main card has none of its own wording here.
 * `vite build --mode it` swaps this file for edition.it.js: the Italian card, published at /it/.
 *
 *   languages  the only languages offered (one = the card is fixed to it, without a switcher)
 *   strings    interface text by language, as in strings.js
 *   wedding    wedding details by language, as in wedding.i18n.js
 */
export const edition = { languages: null, strings: {}, wedding: {} };
