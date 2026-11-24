/** raccourci getElementById typé (les éléments existent dans index.html) */
export const $ = <E extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as E;
