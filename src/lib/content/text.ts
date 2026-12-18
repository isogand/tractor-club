/** Arabic ي/ك typed on some keyboards must find the Persian ی/ک stored in the data (and the other way round). */
export const normalizeFa = (s: string) => s.replace(/ي/g, "ی").replace(/ك/g, "ک").replace(/\u200c/g, " ").trim();

/** SQL: the same normalisation applied to a column, so LIKE compares like with like. */
export const sqlNorm = (col: string) => `replace(replace(replace(${col}, 'ي', 'ی'), 'ك', 'ک'), char(8204), ' ')`;

export const likeEscape = (q: string) => `%${normalizeFa(q).replace(/[\\%_]/g, (c) => `\\${c}`)}%`;
